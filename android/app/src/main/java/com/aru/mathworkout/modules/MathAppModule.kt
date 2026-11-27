package com.aru.mathworkout.modules

import android.app.Activity
import android.content.Context
import android.content.Intent
import android.os.Build
import android.os.Handler
import android.os.Looper
import android.view.View
import android.view.WindowInsetsController
import android.view.WindowManager
import com.aru.mathworkout.MainActivity
import com.lynx.jsbridge.LynxMethod
import com.lynx.jsbridge.LynxModule
import com.lynx.react.bridge.Callback

/**
 * Small bridge for the handful of host capabilities the UI needs:
 * Android back-button ownership, keep-screen-on during workouts,
 * system bar theming, and the native share sheet.
 */
class MathAppModule(context: Context) : LynxModule(context) {

    private fun activity(): Activity? =
        (mContext as? com.lynx.tasm.behavior.LynxContext)?.context as? Activity

    private fun runOnMain(block: () -> Unit) {
        Handler(Looper.getMainLooper()).post(block)
    }

    /** Called by JS: `true` while a workout/modal should swallow the back button. */
    @LynxMethod
    fun setBackHandlerEnabled(enabled: Boolean) {
        BackPressState.enabled = enabled
    }

    @LynxMethod
    fun setKeepScreenOn(enabled: Boolean) {
        val target = activity() ?: return
        runOnMain {
            if (enabled) {
                target.window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
            } else {
                target.window.clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
            }
        }
    }

    @LynxMethod
    fun setSystemUiTheme(isDark: Boolean) {
        val target = activity() ?: return
        runOnMain {
            val bgColor = if (isDark) 0xFF10121C.toInt() else 0xFFF3F5FA.toInt()
            (target as? MainActivity)?.applyThemeColors(bgColor)
            target.window.statusBarColor = bgColor
            target.window.navigationBarColor = bgColor
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
                val controller = target.window.insetsController ?: return@runOnMain
                val flags = WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS or
                    WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS
                controller.setSystemBarsAppearance(if (isDark) 0 else flags, flags)
            } else {
                @Suppress("DEPRECATION")
                val decor = target.window.decorView
                @Suppress("DEPRECATION")
                var vis = decor.systemUiVisibility
                @Suppress("DEPRECATION")
                vis = if (isDark) {
                    vis and View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR.inv()
                } else {
                    vis or View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR
                }
                @Suppress("DEPRECATION")
                decor.systemUiVisibility = vis
            }
        }
    }

    @LynxMethod
    fun shareText(text: String) {
        val target = activity() ?: return
        runOnMain {
            val intent = Intent(Intent.ACTION_SEND).apply {
                type = "text/plain"
                putExtra(Intent.EXTRA_TEXT, text)
            }
            val chooser = Intent.createChooser(intent, null).apply {
                addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            }
            try {
                target.startActivity(chooser)
            } catch (_: Exception) {
                // No share target available on this device - fail silently.
            }
        }
    }

    @LynxMethod
    fun getAppInfo(callback: Callback) {
        val ctx = appContext()
        val info = ctx.packageManager.getPackageInfo(ctx.packageName, 0)
        val version = info.versionName ?: "1.0.0"
        callback.invoke("{\"version\":\"$version\",\"packageName\":\"${ctx.packageName}\"}")
    }

    private fun appContext(): Context =
        (mContext as com.lynx.tasm.behavior.LynxContext).context.applicationContext

    companion object {
        const val NAME = "MathApp"
    }
}

/** Cross-module flag consulted by [com.aru.mathworkout.MainActivity]. */
object BackPressState {
    @Volatile
    var enabled: Boolean = false
}
