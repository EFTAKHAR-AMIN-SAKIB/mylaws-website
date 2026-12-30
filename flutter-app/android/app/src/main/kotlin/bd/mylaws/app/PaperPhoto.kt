package bd.mylaws.app

import android.app.Activity
import android.content.ActivityNotFoundException
import android.content.ClipData
import android.content.Intent
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.ImageDecoder
import android.graphics.Matrix
import android.media.ExifInterface
import android.net.Uri
import android.os.Build
import android.os.Handler
import android.os.Looper
import android.provider.MediaStore
import androidx.core.content.FileProvider
import io.flutter.plugin.common.BinaryMessenger
import io.flutter.plugin.common.MethodCall
import io.flutter.plugin.common.MethodChannel
import java.io.ByteArrayOutputStream
import java.io.File
import java.io.FileNotFoundException
import kotlin.concurrent.thread
import kotlin.math.max
import kotlin.math.min
import kotlin.math.roundToInt
import kotlin.math.sqrt

/** Lets the phone's camera app write one photo into our cache, and nothing else. Its own class, so it cannot clash with a plugin's. */
class PaperFiles : FileProvider()

/**
 * One photo of a paper for the agent (lib/core/services/paper_camera.dart), through the phone's own camera app or
 * photo picker: neither needs a permission. What comes back is a new, smaller JPEG, so the location and camera
 * details in the original are left behind. Nothing is kept: the camera's file is deleted as soon as it is read.
 */
class PaperPhoto(private val activity: Activity, messenger: BinaryMessenger) : MethodChannel.MethodCallHandler {
    private val main = Handler(Looper.getMainLooper())
    private var waiting: MethodChannel.Result? = null
    private val folder = File(activity.cacheDir, "paper")
    private val file = File(folder, "paper.jpg")

    init {
        // Left over when the phone closed the app while its camera was open.
        file.delete()
        MethodChannel(messenger, "bd.mylaws.app/paper_photo").setMethodCallHandler(this)
    }

    override fun onMethodCall(call: MethodCall, result: MethodChannel.Result) {
        val intent = when (call.method) {
            "camera" -> camera()
            "gallery" -> gallery()
            else -> return result.notImplemented()
        }
        waiting?.success(null)
        waiting = result
        try {
            activity.startActivityForResult(intent, if (call.method == "camera") CAMERA else GALLERY)
        } catch (e: ActivityNotFoundException) {
            fail("no_app")
        } catch (e: SecurityException) {
            fail("no_app")
        }
    }

    private fun camera(): Intent {
        folder.mkdirs()
        file.delete()
        val uri = FileProvider.getUriForFile(activity, "${activity.packageName}.paper", file)
        return Intent(MediaStore.ACTION_IMAGE_CAPTURE).apply {
            putExtra(MediaStore.EXTRA_OUTPUT, uri)
            clipData = ClipData.newRawUri("", uri)
            addFlags(Intent.FLAG_GRANT_WRITE_URI_PERMISSION or Intent.FLAG_GRANT_READ_URI_PERMISSION)
        }
    }

    private fun gallery(): Intent =
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            Intent(MediaStore.ACTION_PICK_IMAGES).setType("image/*")
        } else {
            Intent(Intent.ACTION_GET_CONTENT).setType("image/*").addCategory(Intent.CATEGORY_OPENABLE)
        }

    /** True when the answer was for us. */
    fun onResult(requestCode: Int, resultCode: Int, data: Intent?): Boolean {
        if (requestCode != CAMERA && requestCode != GALLERY) return false
        val uri = if (requestCode == CAMERA) Uri.fromFile(file) else data?.data
        if (resultCode != Activity.RESULT_OK || uri == null) {
            file.delete()
            finish { it.success(null) }
            return true
        }
        thread(name = "paper-photo") {
            try {
                val jpeg = smaller(uri)
                finish { it.success(jpeg) }
            } catch (e: OutOfMemoryError) {
                fail("size")
            } catch (e: Exception) {
                // Never the message: it can hold the file's name.
                fail(if (e is FileNotFoundException || e is SecurityException) "open" else "type")
            } finally {
                if (requestCode == CAMERA) file.delete()
            }
        }
        return true
    }

    private fun fail(code: String) = finish { it.error(code, null, null) }

    private fun finish(answer: (MethodChannel.Result) -> Unit) {
        main.post {
            waiting?.let(answer)
            waiting = null
        }
    }

    /** The same size and quality as the website's preparePhoto (src/lib/evidence.ts), drawn upright on white. */
    private fun smaller(uri: Uri): ByteArray {
        val picture = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) decode(uri) else decodeOld(uri)
        val page = Bitmap.createBitmap(picture.width, picture.height, Bitmap.Config.ARGB_8888)
        Canvas(page).apply {
            drawColor(Color.WHITE)
            drawBitmap(picture, 0f, 0f, null)
        }
        picture.recycle()
        try {
            for (quality in intArrayOf(86, 70, 50)) {
                val out = ByteArrayOutputStream()
                page.compress(Bitmap.CompressFormat.JPEG, quality, out)
                if (out.size() <= MAX_BYTES) return out.toByteArray()
            }
        } finally {
            page.recycle()
        }
        throw OutOfMemoryError()
    }

    private fun scale(width: Int, height: Int): Double =
        min(1.0, min(sqrt(MAX_PIXELS / (width.toDouble() * height)), MAX_EDGE / max(width, height).toDouble()))

    /** Turns the picture upright by itself, and refuses one that is cut off. */
    @androidx.annotation.RequiresApi(Build.VERSION_CODES.P)
    private fun decode(uri: Uri): Bitmap {
        val source = if (uri.scheme == "file") ImageDecoder.createSource(file)
        else ImageDecoder.createSource(activity.contentResolver, uri)
        return ImageDecoder.decodeBitmap(source) { decoder, info, _ ->
            val by = scale(info.size.width, info.size.height)
            decoder.allocator = ImageDecoder.ALLOCATOR_SOFTWARE
            decoder.setTargetSize(
                max(1, (info.size.width * by).roundToInt()), max(1, (info.size.height * by).roundToInt())
            )
        }
    }

    /** Android 8, which has no ImageDecoder. */
    private fun decodeOld(uri: Uri): Bitmap {
        fun <T> read(use: (java.io.InputStream) -> T): T =
            (activity.contentResolver.openInputStream(uri) ?: throw FileNotFoundException()).use(use)

        val size = BitmapFactory.Options().apply { inJustDecodeBounds = true }
        read { BitmapFactory.decodeStream(it, null, size) }
        require(size.outWidth > 0 && size.outHeight > 0)
        val by = scale(size.outWidth, size.outHeight)
        var step = 1
        while (1.0 / (step * 2) >= by) step *= 2
        val raw = requireNotNull(read {
            BitmapFactory.decodeStream(it, null, BitmapFactory.Options().apply { inSampleSize = step })
        })
        val turn = when (read { ExifInterface(it).getAttributeInt(ExifInterface.TAG_ORIENTATION, 1) }) {
            ExifInterface.ORIENTATION_ROTATE_90 -> 90f
            ExifInterface.ORIENTATION_ROTATE_180 -> 180f
            ExifInterface.ORIENTATION_ROTATE_270 -> 270f
            else -> 0f
        }
        val rest = min(1.0, by * step).toFloat()
        val upright = Matrix().apply {
            postScale(rest, rest)
            postRotate(turn)
        }
        val made = Bitmap.createBitmap(raw, 0, 0, raw.width, raw.height, upright, true)
        if (made !== raw) raw.recycle()
        return made
    }

    private companion object {
        const val CAMERA = 7301
        const val GALLERY = 7302
        const val MAX_PIXELS = 3_200_000.0
        const val MAX_EDGE = 4096.0

        /** The server's limit (src/app/api/agent/photo/route.ts). */
        const val MAX_BYTES = 4_000_000
    }
}
