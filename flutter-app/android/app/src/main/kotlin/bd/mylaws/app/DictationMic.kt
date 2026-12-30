package bd.mylaws.app

import android.Manifest
import android.annotation.SuppressLint
import android.app.Activity
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.media.AudioFocusRequest
import android.media.AudioFormat
import android.media.AudioManager
import android.media.AudioRecord
import android.media.MediaRecorder
import android.net.Uri
import android.os.Handler
import android.os.Looper
import android.provider.Settings
import android.view.WindowManager
import io.flutter.plugin.common.BinaryMessenger
import io.flutter.plugin.common.EventChannel
import io.flutter.plugin.common.MethodCall
import io.flutter.plugin.common.MethodChannel
import kotlin.concurrent.thread
import kotlin.math.sqrt

/**
 * The microphone for voice typing in Chat (lib/core/services/voice_typing/dictation_mic.dart). The sound goes to the
 * speech library inside the app in small pieces and is never written to the phone. Music rests meanwhile.
 */
class DictationMic(private val activity: Activity, messenger: BinaryMessenger) :
    MethodChannel.MethodCallHandler, EventChannel.StreamHandler {
    private val main = Handler(Looper.getMainLooper())
    private val manager = activity.getSystemService(Context.AUDIO_SERVICE) as AudioManager
    private var events: EventChannel.EventSink? = null
    private var waiting: MethodChannel.Result? = null
    private var recording: Recording? = null
    private var focus: AudioFocusRequest? = null

    init {
        MethodChannel(messenger, "bd.mylaws.app/dictation").setMethodCallHandler(this)
        EventChannel(messenger, "bd.mylaws.app/dictation/events").setStreamHandler(this)
    }

    override fun onListen(arguments: Any?, sink: EventChannel.EventSink?) {
        events = sink
    }

    override fun onCancel(arguments: Any?) {
        events = null
    }

    override fun onMethodCall(call: MethodCall, result: MethodChannel.Result) {
        when (call.method) {
            "start" -> {
                if (activity.checkSelfPermission(Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED) {
                    open(result)
                } else {
                    waiting?.success("failed")
                    waiting = result
                    activity.requestPermissions(arrayOf(Manifest.permission.RECORD_AUDIO), PERMISSION)
                }
            }
            "stop" -> {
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

    fun onPermission(code: Int, granted: Boolean): Boolean {
        if (code != PERMISSION) return false
        val result = waiting ?: return true
        waiting = null
        if (granted) {
            open(result)
        } else {
            // After "do not ask again" Android shows no question any more: only the settings page can help.
            val askable = activity.shouldShowRequestPermissionRationale(Manifest.permission.RECORD_AUDIO)
            result.success(if (askable) "blocked" else "blocked_forever")
        }
        return true
    }

    private fun lost() {
        main.post { events?.success(mapOf("type" to "lost")) }
    }

    private fun open(result: MethodChannel.Result) {
        close()
        try {
            val request = AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN_TRANSIENT_EXCLUSIVE)
                .setOnAudioFocusChangeListener({ change ->
                    if (change == AudioManager.AUDIOFOCUS_LOSS || change == AudioManager.AUDIOFOCUS_LOSS_TRANSIENT) lost()
                }, main)
                .build()
            if (manager.requestAudioFocus(request) != AudioManager.AUDIOFOCUS_REQUEST_GRANTED) throw IllegalStateException("focus")
            focus = request
            recording = Recording().also { it.start() }
            activity.window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
            result.success("ok")
        } catch (e: Exception) {
            close()
            result.success("failed")
        }
    }

    fun close() {
        waiting?.success("failed")
        waiting = null
        recording?.let {
            it.stop()
            activity.window.clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
        }
        recording = null
        focus?.let { manager.abandonAudioFocusRequest(it) }
        focus = null
    }

    private inner class Recording {
        @Volatile private var on = true
        private var worker: Thread? = null

        @SuppressLint("MissingPermission") // asked for before
        fun start() {
            val smallest = AudioRecord.getMinBufferSize(RATE, AudioFormat.CHANNEL_IN_MONO, AudioFormat.ENCODING_PCM_16BIT)
            if (smallest <= 0) throw IllegalStateException("rate")
            val record = AudioRecord(
                MediaRecorder.AudioSource.VOICE_RECOGNITION, RATE, AudioFormat.CHANNEL_IN_MONO,
                AudioFormat.ENCODING_PCM_16BIT, maxOf(smallest * 2, PIECE * 8)
            )
            if (record.state != AudioRecord.STATE_INITIALIZED) {
                record.release()
                throw IllegalStateException("record")
            }
            record.startRecording()
            if (record.recordingState != AudioRecord.RECORDSTATE_RECORDING) {
                record.release()
                throw IllegalStateException("busy")
            }
            worker = thread(name = "dictation-mic") {
                val piece = ByteArray(PIECE)
                while (on) {
                    var got = 0
                    while (on && got < piece.size) {
                        val n = record.read(piece, got, piece.size - got)
                        if (n < 0) {
                            if (on) lost()
                            on = false
                        } else {
                            got += n
                        }
                    }
                    if (on) {
                        val event = mapOf("pcm" to piece.copyOf(), "level" to loudness(piece))
                        main.post { events?.success(event) }
                    }
                }
                runCatching { record.stop() }
                record.release()
            }
        }

        fun stop() {
            on = false
            runCatching { worker?.join(300) }
        }
    }

    private companion object {
        const val PERMISSION = 7412
        const val RATE = 16_000
        /** 40 ms of sound. */
        const val PIECE = RATE * 2 / 25

        fun loudness(sound: ByteArray): Double {
            var sum = 0.0
            for (i in 0 until sound.size - 1 step 2) {
                val v = ((sound[i + 1].toInt() shl 8) or (sound[i].toInt() and 0xff)) / 32768.0
                sum += v * v
            }
            return sqrt(sum / (sound.size / 2))
        }
    }
}
