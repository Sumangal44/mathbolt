package com.aru.mathworkout

import android.app.Application
import com.lynx.devtoolwrapper.LynxDevtoolGlobalHelper
import com.lynx.service.devtool.LynxDevToolService
import com.lynx.tasm.LynxEnv
import com.lynx.tasm.service.LynxServiceCenter

/**
 * Debug-only wiring (Lynx DevTool). The release source set ships a no-op
 * implementation so that DevTool never bloats the production APK.
 */
object DebugHooks {
    fun install(@Suppress("UNUSED_PARAMETER") app: Application) {
        LynxServiceCenter.inst().registerService(LynxDevToolService.INSTANCE)
        LynxEnv.inst().enableDevtool(true)
        LynxDevtoolGlobalHelper.getInstance().registerCardListener { }
    }
}
