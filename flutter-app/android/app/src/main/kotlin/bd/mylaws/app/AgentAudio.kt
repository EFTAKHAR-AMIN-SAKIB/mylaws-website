package bd.mylaws.app

import android.Manifest
import android.annotation.SuppressLint
import android.app.Activity
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.media.AudioAttributes
import android.media.AudioDeviceInfo
import android.media.AudioFocusRequest
import android.media.AudioFormat
import android.media.AudioManager
import android.media.AudioRecord
import android.media.AudioTrack
import android.media.MediaRecorder
import android.media.audiofx.AcousticEchoCanceler
import android.media.audiofx.NoiseSuppressor
import android.net.Uri
import android.os.Build
import android.os.Handler
import android.os.Looper
import android.os.SystemClock
import android.provider.Settings
import android.view.WindowManager
import io.flutter.plugin.common.BinaryMessenger
import io.flutter.plugin.common.EventChannel
import io.flutter.plugin.common.MethodCall
import io.flutter.plugin.common.MethodChannel
import java.util.concurrent.LinkedBlockingQueue
import java.util.concurrent.TimeUnit
import java.util.concurrent.atomic.AtomicInteger
import kotlin.concurrent.thread
import kotlin.math.sqrt

/**
 * Microphone in and voice out for a spoken talk with the agent (lib/core/services/agent_audio.dart).
 * Sound is passed on in small pieces and never written to the phone. The voice-call path is used for both
 * directions, so the phone removes the agent's own voice from the microphone and the person can speak over it.
 */
class AgentAudio(private val activity: Activity, messenger: BinaryMessenger) :
    MethodChannel.MethodCallHandler, EventChannel.StreamHandler {
    private val main = Handler(Looper.getMainLooper())
    private val manager = activity.getSystemService(Context.AUDIO_SERVICE) as AudioManager
    private var events: EventChannel.EventSink? = null
    private var waiting: MethodChannel.Result? = null
    private var mic: Mic? = null
    private var voice: Voice? = null
    private var focus: AudioFocusRequest? = null
    private var inCall = false

    init {
        MethodChannel(messenger, "bd.mylaws.app/agent_audio").setMethodCallHandler(this)
        EventChannel(messenger, "bd.mylaws.app/agent_audio/events").setStreamHandler(this)
    }

    override fun onListen(arguments: Any?, sink: EventChannel.EventSink?) {
        events = sink
    }

    override fun onCancel(arguments: Any?) {
        events = null
    }

    private fun emit(event: Map<String, Any>) {
        main.post { events?.success(event) }
    }

    override fun onMethodCall(call: MethodCall, result: MethodChannel.Result) {
        when (call.method) {
            "startMic" -> startMic(result)
            "stopMic" -> {
                stopMic()
                result.success(null)
            }
            "play" -> {
                val sound = call.arguments as? ByteArray
                if (sound != null && inCall) {
                    val out = voice ?: Voice().also { voice = it }
                    out.play(sound)
                }
                result.success(null)
            }
            "hush" -> {
                voice?.hush()
                result.success(null)
            }
            "close" -> {
                close()
                result.success(null)
            }
            "openSettings" -> {
                activity.startActivity(
                    Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.fromParts("package", activity.packageName, null))
                )
                result.success(null)
            }
            else -> result.notImplemented()
        }
    }

    private fun allowed() =
        activity.checkSelfPermission(Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED

    private fun startMic(result: MethodChannel.Result) {
        if (allowed()) return openMic(result)
        waiting?.success("failed")
        waiting = result
        activity.requestPermissions(arrayOf(Manifest.permission.RECORD_AUDIO), PERMISSION)
    }

    fun onPermission(code: Int, granted: Boolean): Boolean {
        if (code != PERMISSION) return false
        val result = waiting ?: return true
        waiting = null
        if (granted) {
            openMic(result)
        } else {
            // After "do not ask again" Android shows no question any more: only the settings page can help.
            val askable = activity.shouldShowRequestPermissionRationale(Manifest.permission.RECORD_AUDIO)
            result.success(if (askable) "blocked" else "blocked_forever")
        }
        return true
    }

    private fun openMic(result: MethodChannel.Result) {
        stopMic()
        try {
            enterCall()
            mic = Mic().also { it.start() }
            activity.window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
            result.success("ok")
        } catch (e: Exception) {
            stopMic()
            if (voice == null) leaveCall()
            result.success("failed")
        }
    }

    private fun stopMic() {
        mic?.stop()
        mic = null
        activity.window.clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
    }

    fun close() {
        waiting?.success("failed")
        waiting = null
        stopMic()
        voice?.close()
        voice = null
        leaveCall()
    }

    private fun enterCall() {
        if (inCall) return
        val request = AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN_TRANSIENT)
            .setAudioAttributes(SPEECH)
            .setOnAudioFocusChangeListener({ change ->
                // A phone call, or another app that takes the sound: the talk rests.
                if (change == AudioManager.AUDIOFOCUS_LOSS || change == AudioManager.AUDIOFOCUS_LOSS_TRANSIENT) {
                    emit(mapOf("type" to "lost"))
                }
            }, main)
            .build()
        if (manager.requestAudioFocus(request) != AudioManager.AUDIOFOCUS_REQUEST_GRANTED) throw IllegalStateException("focus")
        focus = request
        inCall = true
        manager.mode = AudioManager.MODE_IN_COMMUNICATION
        activity.volumeControlStream = AudioManager.STREAM_VOICE_CALL
        route()
    }

    /** Headphones when there are any; otherwise the loudspeaker, not the small earpiece. */
    private fun route() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            val devices = manager.availableCommunicationDevices
            val best = HEADSETS.firstNotNullOfOrNull { type -> devices.firstOrNull { it.type == type } }
                ?: devices.firstOrNull { it.type == AudioDeviceInfo.TYPE_BUILTIN_SPEAKER }
            if (best != null) manager.setCommunicationDevice(best)
        } else {
            val outputs = manager.getDevices(AudioManager.GET_DEVICES_OUTPUTS)
            @Suppress("DEPRECATION")
            manager.isSpeakerphoneOn = outputs.none { it.type in HEADSETS }
        }
    }

    private fun leaveCall() {
        if (!inCall) return
        inCall = false
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            manager.clearCommunicationDevice()
        } else {
            @Suppress("DEPRECATION")
            manager.isSpeakerphoneOn = false
        }
        manager.mode = AudioManager.MODE_NORMAL
        activity.volumeControlStream = AudioManager.USE_DEFAULT_STREAM_TYPE
        focus?.let { manager.abandonAudioFocusRequest(it) }
        focus = null
    }

    private inner class Mic {
        @Volatile private var on = true
        private var worker: Thread? = null

        @SuppressLint("MissingPermission") // asked for in startMic
        fun start() {
            val smallest = AudioRecord.getMinBufferSize(MIC_RATE, AudioFormat.CHANNEL_IN_MONO, AudioFormat.ENCODING_PCM_16BIT)
            if (smallest <= 0) throw IllegalStateException("rate")
            val record = AudioRecord(
                MediaRecorder.AudioSource.VOICE_COMMUNICATION, MIC_RATE, AudioFormat.CHANNEL_IN_MONO,
                AudioFormat.ENCODING_PCM_16BIT, maxOf(smallest * 2, MIC_PIECE * 4)
            )
            if (record.state != AudioRecord.STATE_INITIALIZED) {
                record.release()
                throw IllegalStateException("record")
            }
            val echo = if (AcousticEchoCanceler.isAvailable()) AcousticEchoCanceler.create(record.audioSessionId) else null
            val noise = if (NoiseSuppressor.isAvailable()) NoiseSuppressor.create(record.audioSessionId) else null
            runCatching { echo?.enabled = true }
            runCatching { noise?.enabled = true }
            record.startRecording()
            if (record.recordingState != AudioRecord.RECORDSTATE_RECORDING) {
                record.release()
                throw IllegalStateException("busy")
            }
            worker = thread(name = "agent-mic") {
                val piece = ByteArray(MIC_PIECE)
                while (on) {
                    var got = 0
                    while (on && got < piece.size) {
                        val n = record.read(piece, got, piece.size - got)
                        if (n < 0) {
                            if (on) emit(mapOf("type" to "lost"))
                            on = false
                        } else {
                            got += n
                        }
                    }
                    if (on) emit(mapOf("type" to "mic", "pcm" to piece.copyOf(), "level" to loudness(piece, piece.size)))
                }
                runCatching { record.stop() }
                echo?.release()
                noise?.release()
                record.release()
            }
        }

        fun stop() {
            on = false
            runCatching { worker?.join(300) }
        }
    }

    private inner class Voice {
        /** Each piece with the turn it was said in. */
        private val queue = LinkedBlockingQueue<Pair<Int, ByteArray>>()
        @Volatile private var on = true
        /** Pieces handed over so far, and how many of them are played or thrown away. */
        private val handled = AtomicInteger()
        /** Goes up when the agent must be silent at once. */
        @Volatile private var turn = 0
        private val track = AudioTrack.Builder()
            .setAudioAttributes(SPEECH)
            .setAudioFormat(
                AudioFormat.Builder().setEncoding(AudioFormat.ENCODING_PCM_16BIT).setSampleRate(VOICE_RATE)
                    .setChannelMask(AudioFormat.CHANNEL_OUT_MONO).build()
            )
            .setBufferSizeInBytes(
                maxOf(
                    AudioTrack.getMinBufferSize(VOICE_RATE, AudioFormat.CHANNEL_OUT_MONO, AudioFormat.ENCODING_PCM_16BIT),
                    VOICE_PIECE * 4
                )
            )
            .setTransferMode(AudioTrack.MODE_STREAM)
            .build()

        init {
            track.play()
            thread(name = "agent-voice") {
                var endsAt = 0L
                var talking = false
                while (on) {
                    val next = queue.poll(20, TimeUnit.MILLISECONDS)
                    if (next == null) {
                        if (talking && SystemClock.elapsedRealtime() >= endsAt) {
                            talking = false
                            emit(mapOf("type" to "quiet", "handled" to handled.get()))
                        }
                        continue
                    }
                    val (mine, sound) = next
                    // A little lead at the start of each answer, so uneven network pieces do not crackle.
                    if (!talking && mine == turn) Thread.sleep(80)
                    talking = true
                    var at = 0
                    while (on && mine == turn && at < sound.size) {
                        val size = minOf(VOICE_PIECE, sound.size - at)
                        emit(mapOf("type" to "voice", "level" to loudness(sound, size, at)))
                        val wrote = track.write(sound, at, size)
                        if (wrote <= 0) break
                        at += wrote
                        endsAt = maxOf(SystemClock.elapsedRealtime(), endsAt) + wrote * 1000L / (VOICE_RATE * 2)
                    }
                    if (mine != turn) endsAt = 0
                    handled.incrementAndGet()
                }
                runCatching { track.stop() }
                track.release()
            }
        }

        fun play(sound: ByteArray) {
            queue.put(turn to sound)
        }

        fun hush() {
            turn++
            val dropped = ArrayList<Pair<Int, ByteArray>>()
            queue.drainTo(dropped)
            handled.addAndGet(dropped.size)
            runCatching {
                track.pause()
                track.flush()
                track.play()
            }
        }

        fun close() {
            on = false
            turn++
            queue.clear()
            runCatching { track.pause() }
        }
    }

    private companion object {
        const val PERMISSION = 7411
        const val MIC_RATE = 16_000
        const val VOICE_RATE = 24_000
        /** 40 ms of sound. */
        const val MIC_PIECE = MIC_RATE * 2 / 25
        const val VOICE_PIECE = VOICE_RATE * 2 / 25
        val SPEECH: AudioAttributes = AudioAttributes.Builder()
            .setUsage(AudioAttributes.USAGE_VOICE_COMMUNICATION)
            .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH)
            .build()
        val HEADSETS = listOf(
            AudioDeviceInfo.TYPE_WIRED_HEADSET, AudioDeviceInfo.TYPE_WIRED_HEADPHONES, AudioDeviceInfo.TYPE_USB_HEADSET,
            AudioDeviceInfo.TYPE_BLUETOOTH_SCO, 26 /* TYPE_BLE_HEADSET, Android 12 */
        )

        fun loudness(sound: ByteArray, size: Int, from: Int = 0): Double {
            var sum = 0.0
            var i = from
            while (i + 1 < from + size) {
                val v = ((sound[i + 1].toInt() shl 8) or (sound[i].toInt() and 0xff)) / 32768.0
                sum += v * v
                i += 2
            }
            return sqrt(sum / maxOf(1, size / 2))
        }
    }
}
