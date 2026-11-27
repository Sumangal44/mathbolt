package com.aru.mathworkout

import android.content.res.Configuration
import android.os.Build
import android.os.Bundle
import android.view.ViewGroup
import android.view.WindowManager
import android.widget.FrameLayout
import android.window.OnBackInvokedCallback
import android.window.OnBackInvokedDispatcher
import androidx.appcompat.app.AppCompatActivity
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat
import com.aru.mathworkout.modules.BackPressState
import com.lynx.react.bridge.JavaOnlyArray
import com.lynx.tasm.LynxView
import com.lynx.tasm.LynxViewBuilder
import com.lynx.tasm.behavior.Behavior
import com.lynx.tasm.behavior.LynxContext
import com.lynx.tasm.behavior.ui.LynxUI
import com.lynx.xelement.XElementBehaviors
import com.lynx.xelement.svg.LynxUISVG

/**
 * Single-activity host. ReactLynx owns all in-app navigation; this class only
 * provides the LynxView, system bar insets, the bundle, system theme props and
 * the Android back-button bridge.
 */
class MainActivity : AppCompatActivity() {

    private lateinit var rootContainer: FrameLayout
    private lateinit var lynxView: LynxView
    private var backCallback: OnBackInvokedCallback? = null

    override fun onCreate(savedInstanceState: Bundle?) {
        setTheme(R.style.Theme_MathWorkout)
        super.onCreate(savedInstanceState)
        val isDark = isSystemDarkMode(resources.configuration)
        val initialBg = if (isDark) 0xFF10121C.toInt() else 0xFFF3F5FA.toInt()

        rootContainer = FrameLayout(this).apply {
            setBackgroundColor(initialBg)
            layoutParams = ViewGroup.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.MATCH_PARENT,
            )
        }

        ViewCompat.setOnApplyWindowInsetsListener(rootContainer) { view, insets ->
            val bars = insets.getInsets(WindowInsetsCompat.Type.systemBars())
            view.setPadding(bars.left, bars.top, bars.right, bars.bottom)
            insets
        }

        lynxView = buildLynxView()
        rootContainer.addView(
            lynxView,
            FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.MATCH_PARENT,
            ),
        )
        setContentView(rootContainer)
        ViewCompat.requestApplyInsets(rootContainer)

        lynxView.updateGlobalProps(mapOf("appTheme" to if (isDark) "dark" else "light"))
        lynxView.renderTemplateUrl(BUNDLE_NAME, "")
        installBackDispatcher()
    }

    fun applyThemeColors(bgColor: Int) {
        if (::rootContainer.isInitialized) {
            rootContainer.setBackgroundColor(bgColor)
        }
    }

    private fun buildLynxView(): LynxView {
        val builder = LynxViewBuilder()
        builder.setTemplateProvider(AssetTemplateProvider(this))
        builder.addBehaviors(XElementBehaviors().create())
        builder.addBehavior(
            object : Behavior("svg", false) {
                override fun createUI(context: LynxContext): LynxUI<*> {
                    return PatchedLynxUISVG(context)
                }
            },
        )
        return builder.build(this)
    }

    private class PatchedLynxUISVG(context: LynxContext) : LynxUISVG(context) {
        private var lastRenderedWidth = 0
        private var lastRenderedHeight = 0

        override fun onLayoutUpdated() {
            super.onLayoutUpdated()
            if (width > 0 && height > 0 && (width != lastRenderedWidth || height != lastRenderedHeight)) {
                lastRenderedWidth = width
                lastRenderedHeight = height
                invalidateSVG()
            }
        }
    }

    private fun isSystemDarkMode(config: Configuration): Boolean {
        val nightMask = config.uiMode and Configuration.UI_MODE_NIGHT_MASK
        return nightMask == Configuration.UI_MODE_NIGHT_YES
    }

    override fun onConfigurationChanged(newConfig: Configuration) {
        super.onConfigurationChanged(newConfig)
        if (::lynxView.isInitialized) {
            val themeName = if (isSystemDarkMode(newConfig)) "dark" else "light"
            lynxView.updateGlobalProps(mapOf("appTheme" to themeName))
        }
    }

    private fun installBackDispatcher() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            val cb = OnBackInvokedCallback {
                if (BackPressState.enabled) {
                    lynxView.sendGlobalEvent("android-back", JavaOnlyArray())
                } else {
                    finish()
                }
            }
            backCallback = cb
            onBackInvokedDispatcher.registerOnBackInvokedCallback(
                OnBackInvokedDispatcher.PRIORITY_DEFAULT,
                cb,
            )
        }
    }

    @Deprecated("Deprecated in Java")
    override fun onBackPressed() {
        if (BackPressState.enabled) {
            // Let ReactLynx decide (close a modal, leave a workout, ...).
            lynxView.sendGlobalEvent("android-back", JavaOnlyArray())
        } else {
            super.onBackPressed()
        }
    }

    override fun onDestroy() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            backCallback?.let { onBackInvokedDispatcher.unregisterOnBackInvokedCallback(it) }
        }
        super.onDestroy()
    }

    override fun onPause() {
        super.onPause()
        // Never keep the screen lit once the app is not in the foreground.
        window.clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
    }

    companion object {
        private const val BUNDLE_NAME = "main.lynx.bundle"
    }
}
