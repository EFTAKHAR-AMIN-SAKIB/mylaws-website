package bd.mylaws.app

import android.app.ActivityManager
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.net.ConnectivityManager
import android.os.Build
import android.os.StatFs
import io.flutter.embedding.android.FlutterActivity
import io.flutter.embedding.engine.FlutterEngine
import io.flutter.plugin.common.MethodChannel

class MainActivity : FlutterActivity() {
    private var agentAudio: AgentAudio? = null
    private var dictationMic: DictationMic? = null
    private var paperPhoto: PaperPhoto? = null

    override fun onActivityResult(requestCode: Int, resultCode: Int, data: Intent?) {
        if (paperPhoto?.onResult(requestCode, resultCode, data) == true) return
        super.onActivityResult(requestCode, resultCode, data)
    }

    override fun onRequestPermissionsResult(requestCode: Int, permissions: Array<out String>, grantResults: IntArray) {
        val granted = grantResults.firstOrNull() == PackageManager.PERMISSION_GRANTED
        if (agentAudio?.onPermission(requestCode, granted) == true) return
        if (dictationMic?.onPermission(requestCode, granted) == true) return
        super.onRequestPermissionsResult(requestCode, permissions, grantResults)
    }

    override fun onDestroy() {
        agentAudio?.close()
        dictationMic?.close()
        super.onDestroy()
    }

    override fun configureFlutterEngine(flutterEngine: FlutterEngine) {
        super.configureFlutterEngine(flutterEngine)
        agentAudio = AgentAudio(this, flutterEngine.dartExecutor.binaryMessenger)
        dictationMic = DictationMic(this, flutterEngine.dartExecutor.binaryMessenger)
        paperPhoto = PaperPhoto(this, flutterEngine.dartExecutor.binaryMessenger)
        // Read-only device facts for the on-device model gate (lib/core/services/device_capability.dart).
        MethodChannel(flutterEngine.dartExecutor.binaryMessenger, "bd.mylaws.app/device")
            .setMethodCallHandler { call, result ->
                if (call.method != "capabilities") {
                    result.notImplemented()
                    return@setMethodCallHandler
                }
                try {
                    val am = getSystemService(Context.ACTIVITY_SERVICE) as ActivityManager
                    val mem = ActivityManager.MemoryInfo().also { am.getMemoryInfo(it) }
                    val cm = getSystemService(Context.CONNECTIVITY_SERVICE) as ConnectivityManager
                    val stat = StatFs(filesDir.absolutePath)
                    result.success(
                        mapOf(
                            "sdkInt" to Build.VERSION.SDK_INT,
                            "abis" to Build.SUPPORTED_ABIS.toList(),
                            // The architecture this app process runs as. An x86_64 emulator also lists
                            // arm64-v8a (ARM translation), but the app then runs as x86_64.
                            "processArch" to (System.getProperty("os.arch") ?: ""),
                            "totalRamBytes" to mem.totalMem,
                            "freeStorageBytes" to stat.availableBytes,
                            "unmetered" to (cm.activeNetwork != null && !cm.isActiveNetworkMetered),
                        )
                    )
                } catch (e: Exception) {
                    result.error("unavailable", e.javaClass.simpleName, null)
                }
            }
    }
}
