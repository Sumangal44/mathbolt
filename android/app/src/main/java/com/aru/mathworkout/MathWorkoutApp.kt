package com.aru.mathworkout

import android.app.Application
import com.aru.mathworkout.modules.FeedbackModule
import com.aru.mathworkout.modules.MathAppModule
import com.aru.mathworkout.modules.StorageModule
import com.lynx.service.log.LynxLogService
import com.lynx.tasm.LynxEnv
import com.lynx.tasm.service.LynxServiceCenter

/**
 * Application entry point. Performs the one-off Lynx engine initialisation that
 * must happen before any LynxView is created, and registers the ARU Math
 * Workout native modules (offline persistence + haptics/sound).
 */
class MathWorkoutApp : Application() {

    override fun onCreate() {
        super.onCreate()
        registerLynxServices()
        initLynxEnv()
        registerNativeModules()
        DebugHooks.install(this)
    }

    private fun registerLynxServices() {
        // console.* output is forwarded to logcat through the log service.
        LynxServiceCenter.inst().registerService(LynxLogService)
    }

    private fun initLynxEnv() {
        LynxEnv.inst().init(this, null, null, null)
        LynxEnv.inst().enableLogBox(false)
    }

    private fun registerNativeModules() {
        LynxEnv.inst().registerModule(StorageModule.NAME, StorageModule::class.java)
        LynxEnv.inst().registerModule(FeedbackModule.NAME, FeedbackModule::class.java)
        LynxEnv.inst().registerModule(MathAppModule.NAME, MathAppModule::class.java)
    }
}
