package com.aru.mathworkout

import android.app.Application

/** Release build: no debugging hooks. */
object DebugHooks {
    @Suppress("UNUSED_PARAMETER")
    fun install(app: Application) = Unit
}
