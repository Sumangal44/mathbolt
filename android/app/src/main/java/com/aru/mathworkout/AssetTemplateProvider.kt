package com.aru.mathworkout

import android.content.Context
import com.lynx.tasm.provider.AbsTemplateProvider
import java.io.ByteArrayOutputStream

/**
 * Loads the ReactLynx bundle that Rspeedy produced from the APK's assets.
 * The file name must match `dist/main.lynx.bundle`.
 */
class AssetTemplateProvider(context: Context) : AbsTemplateProvider() {

    private val appContext = context.applicationContext

    override fun loadTemplate(uri: String, callback: Callback) {
        Thread {
            try {
                appContext.assets.open(uri).use { input ->
                    ByteArrayOutputStream().use { out ->
                        val buffer = ByteArray(8 * 1024)
                        while (true) {
                            val read = input.read(buffer)
                            if (read == -1) break
                            out.write(buffer, 0, read)
                        }
                        callback.onSuccess(out.toByteArray())
                    }
                }
            } catch (e: Exception) {
                callback.onFailed(e.message ?: "Unable to load bundle: $uri")
            }
        }.start()
    }
}
