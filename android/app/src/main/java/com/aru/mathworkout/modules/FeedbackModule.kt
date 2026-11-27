package com.aru.mathworkout.modules

import android.content.Context
import android.media.AudioAttributes
import android.media.AudioFormat
import android.media.AudioTrack
import android.os.Build
import android.os.Handler
import android.os.Looper
import android.os.VibrationEffect
import android.os.Vibrator
import android.os.VibratorManager
import com.lynx.jsbridge.LynxMethod
import com.lynx.jsbridge.LynxModule
import kotlin.math.sin

/**
 * Subtle, generated-in-code sound effects plus Android haptic feedback.
 *
 * No audio assets are shipped with the APK: every cue is synthesised as a
 * short sine tone with a soft attack/decay envelope, which keeps the package
 * tiny while still feeling tactile.
 */
class FeedbackModule(context: Context) : LynxModule(context) {

    private fun appContext(): Context = (mContext as com.lynx.tasm.behavior.LynxContext).context

    @LynxMethod
    fun playSound(name: String) {
        TonePlayer.play(name)
    }

    @LynxMethod
    fun haptic(style: String) {
        val ctx = appContext()
        runOnMain {
            val vibrator = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                val manager = ctx.getSystemService(VibratorManager::class.java)
                manager?.defaultVibrator
            } else {
                @Suppress("DEPRECATION")
                ctx.getSystemService(Context.VIBRATOR_SERVICE) as? Vibrator
            } ?: return@runOnMain
            if (!vibrator.hasVibrator()) return@runOnMain

            val (duration, amplitude) = when (style) {
                "success" -> 60L to 160
                "error" -> 180L to 200
                "medium" -> 25L to 110
                "heavy" -> 45L to 200
                else -> 12L to 70
            }

            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                vibrator.vibrate(VibrationEffect.createOneShot(duration, amplitude))
            } else {
                @Suppress("DEPRECATION")
                vibrator.vibrate(duration)
            }
        }
    }

    private fun runOnMain(block: () -> Unit) {
        Handler(Looper.getMainLooper()).post(block)
    }

    companion object {
        const val NAME = "MathFeedback"
    }
}

/**
 * Minimal additive synth. One shared static AudioTrack is reused for every
 * cue so starting a sound costs a single buffer write.
 */
object TonePlayer {
    private const val SAMPLE_RATE = 22050
    private const val MAX_SECONDS = 2
    private const val VOLUME = 0.30f

    private val lock = Any()
    private var track: AudioTrack? = null

    fun play(name: String) {
        val notes = when (name) {
            "tap" -> listOf(Note(660.0, 45))
            "key" -> listOf(Note(880.0, 30))
            "correct" -> listOf(Note(880.0, 70), Note(1318.5, 120))
            "wrong" -> listOf(Note(392.0, 70), Note(294.0, 150))
            "achievement" -> listOf(
                Note(523.3, 90), Note(659.3, 90), Note(784.0, 90), Note(1046.5, 170),
            )
            "complete" -> listOf(
                Note(523.3, 110), Note(659.3, 110), Note(784.0, 110), Note(1046.5, 260),
            )
            else -> return
        }
        val pcm = render(notes)
        synchronized(lock) { writeAndPlay(pcm) }
    }

    private fun writeAndPlay(pcm: ShortArray) {
        val audioTrack = track ?: createTrack().also { track = it }
        try {
            audioTrack.stop()
        } catch (_: IllegalStateException) {
            // Not yet initialised - nothing to stop.
        }
        audioTrack.reloadStaticData()
        audioTrack.write(pcm, 0, pcm.size)
        audioTrack.play()
    }

    private fun createTrack(): AudioTrack {
        val minBuffer = AudioTrack.getMinBufferSize(
            SAMPLE_RATE,
            AudioFormat.CHANNEL_OUT_MONO,
            AudioFormat.ENCODING_PCM_16BIT,
        )
        val size = maxOf(minBuffer, SAMPLE_RATE * MAX_SECONDS * 2)
        val attributes = AudioAttributes.Builder()
            .setUsage(AudioAttributes.USAGE_ASSISTANCE_SONIFICATION)
            .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
            .build()
        val format = AudioFormat.Builder()
            .setSampleRate(SAMPLE_RATE)
            .setEncoding(AudioFormat.ENCODING_PCM_16BIT)
            .setChannelMask(AudioFormat.CHANNEL_OUT_MONO)
            .build()
        return AudioTrack.Builder()
            .setAudioAttributes(attributes)
            .setAudioFormat(format)
            .setTransferMode(AudioTrack.MODE_STATIC)
            .setBufferSizeInBytes(size)
            .build()
    }

    private data class Note(val frequency: Double, val millis: Int)

    private fun render(notes: List<Note>): ShortArray {
        val totalSamples = notes.sumOf { it.millis } * SAMPLE_RATE / 1000
        val buffer = ShortArray(totalSamples)
        var offset = 0
        for (note in notes) {
            val count = note.millis * SAMPLE_RATE / 1000
            val attack = (SAMPLE_RATE * 0.006).toInt().coerceAtLeast(1)
            val release = (SAMPLE_RATE * 0.030).toInt().coerceAtLeast(1)
            for (i in 0 until count) {
                if (offset + i >= buffer.size) break
                val t = i.toDouble() / SAMPLE_RATE
                val sine = sin(2 * Math.PI * note.frequency * t)
                val second = 0.25 * sin(2 * Math.PI * note.frequency * 2 * t)
                var envelope = 1.0
                if (i < attack) envelope = i.toDouble() / attack
                val remaining = count - i
                if (remaining < release) envelope *= remaining.toDouble() / release
                val sample = (sine + second) * envelope * VOLUME
                buffer[offset + i] = (sample * Short.MAX_VALUE).toInt()
                    .coerceIn(Short.MIN_VALUE.toInt(), Short.MAX_VALUE.toInt())
                    .toShort()
            }
            offset += count
        }
        return buffer
    }
}
