package ru.botayu.study

import android.Manifest
import android.content.Intent
import android.content.pm.PackageManager
import android.os.Bundle
import android.speech.RecognitionListener
import android.speech.RecognizerIntent
import android.speech.SpeechRecognizer
import androidx.webkit.JavaScriptReplyProxy
import org.json.JSONObject

class Dictation(private val activity: MainActivity) {
  private var recognizer: SpeechRecognizer? = null
  private var currentId: String? = null
  private var asking = false

  fun cancel() {
    currentId = null
    recognizer?.destroy()
    recognizer = null
  }

  fun handle(message: String?, reply: JavaScriptReplyProxy) {
    val (command, id) = message?.split(':', limit = 2)?.takeIf { it.size == 2 } ?: return
    if (command != "start") {
      if (currentId != id) return
      when (command) {
        "stop" -> recognizer?.stopListening()
        "cancel" -> cancel()
      }
      return
    }
    fun emit(type: String, value: Any = "") {
      reply.postMessage(JSONObject().put("id", id).put("type", type).put("value", value).toString())
    }
    val permission = Manifest.permission.RECORD_AUDIO
    if (activity.checkSelfPermission(permission) != PackageManager.PERMISSION_GRANTED) {
      emit("permission")
      if (!asking) {
        asking = true
        activity.requestPermissions(arrayOf(permission)) {
          asking = false
          if (!activity.isDestroyed) {
            val granted = activity.checkSelfPermission(permission) == PackageManager.PERMISSION_GRANTED
            // A system dialog interrupts the original press. Never start listening on its own.
            emit(if (granted) "granted" else "denied")
          }
        }
      }
      return
    }
    if (!SpeechRecognizer.isRecognitionAvailable(activity)) {
      emit("error", "На устройстве нет службы распознавания речи.")
      return
    }
    cancel()
    currentId = id
    fun finish(type: String, value: String) {
      if (currentId != id) return
      cancel()
      emit(type, value)
    }
    try {
      val speech = SpeechRecognizer.createSpeechRecognizer(activity)
      recognizer = speech
      speech.setRecognitionListener(object : RecognitionListener {
        override fun onReadyForSpeech(params: Bundle?) {
          if (currentId == id) emit("ready")
        }
        override fun onRmsChanged(rmsdB: Float) {
          if (currentId == id && rmsdB.isFinite()) emit("level", rmsdB)
        }
        override fun onResults(results: Bundle?) {
          val text = results?.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION)?.firstOrNull()
          finish("result", text.orEmpty())
        }
        override fun onError(error: Int) {
          val reason = when (error) {
            SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS -> "Разрешите доступ к микрофону в настройках Ботаю."
            SpeechRecognizer.ERROR_NETWORK, SpeechRecognizer.ERROR_NETWORK_TIMEOUT -> "Проверьте подключение к интернету."
            SpeechRecognizer.ERROR_NO_MATCH, SpeechRecognizer.ERROR_SPEECH_TIMEOUT -> "Не расслышал. Попробуйте ещё раз."
            SpeechRecognizer.ERROR_AUDIO, SpeechRecognizer.ERROR_RECOGNIZER_BUSY -> "Микрофон недоступен. Попробуйте ещё раз."
            else -> "Не удалось распознать речь. Попробуйте ещё раз."
          }
          finish("error", reason)
        }
        override fun onBeginningOfSpeech() {}
        override fun onEndOfSpeech() {}
        override fun onBufferReceived(buffer: ByteArray?) {}
        override fun onPartialResults(partialResults: Bundle?) {}
        override fun onEvent(eventType: Int, params: Bundle?) {}
      })
      speech.startListening(Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH).apply {
        putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
        putExtra(RecognizerIntent.EXTRA_LANGUAGE, "ru-RU")
        putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 1)
      })
    } catch (_: RuntimeException) {
      finish("error", "Не удалось запустить распознавание речи.")
    }
  }
}
