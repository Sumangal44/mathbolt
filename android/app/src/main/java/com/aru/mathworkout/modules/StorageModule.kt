package com.aru.mathworkout.modules

import android.content.Context
import com.lynx.jsbridge.LynxMethod
import com.lynx.jsbridge.LynxModule
import com.lynx.react.bridge.Callback

/**
 * Offline persistence for ARU Math Workout.
 *
 * Everything the app remembers (settings, workout history, XP, streaks,
 * achievements, lesson progress) lives in a private SharedPreferences file, so
 * the whole application keeps working with no network access at all.
 *
 * Values are stored as strings; the ReactLynx layer owns (de)serialisation and
 * the data migration versioning.
 */
class StorageModule(context: Context) : LynxModule(context) {

    private fun prefs() =
        (mContext as com.lynx.tasm.behavior.LynxContext).context
            .getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE)

    @LynxMethod
    fun setItem(key: String, value: String) {
        prefs().edit().putString(key, value).apply()
    }

    @LynxMethod
    fun getItem(key: String, callback: Callback) {
        callback.invoke(prefs().getString(key, null))
    }

    @LynxMethod
    fun removeItem(key: String) {
        prefs().edit().remove(key).apply()
    }

    @LynxMethod
    fun clear() {
        prefs().edit().clear().apply()
    }

    /** Reads every stored key/value pair in one shot - used at app start-up. */
    @LynxMethod
    fun getAll(callback: Callback) {
        val all = prefs().all
        val json = StringBuilder("{")
        var first = true
        for ((k, v) in all) {
            if (v !is String) continue
            if (!first) json.append(',')
            first = false
            json.append(escape(k)).append(':').append(escape(v))
        }
        json.append('}')
        callback.invoke(json.toString())
    }

    private fun escape(s: String): String {
        val sb = StringBuilder(s.length + 2)
        sb.append('"')
        for (ch in s) {
            when (ch) {
                '"' -> sb.append("\\\"")
                '\\' -> sb.append("\\\\")
                '\n' -> sb.append("\\n")
                '\r' -> sb.append("\\r")
                '\t' -> sb.append("\\t")
                else -> if (ch < ' ') sb.append("\\u%04x".format(ch.code)) else sb.append(ch)
            }
        }
        sb.append('"')
        return sb.toString()
    }

    companion object {
        const val NAME = "MathStorage"
        private const val PREF_NAME = "aru_math_workout"
    }
}
