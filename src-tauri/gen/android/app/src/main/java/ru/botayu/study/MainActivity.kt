package ru.botayu.study

import android.os.Bundle
import android.webkit.WebView
import androidx.activity.addCallback
import androidx.activity.enableEdgeToEdge
import androidx.webkit.WebViewCompat
import androidx.webkit.WebViewFeature

class MainActivity : TauriActivity() {
  private val dictation = Dictation(this)

  override fun onWebViewCreate(webView: WebView) {
    super.onWebViewCreate(webView)
    if (WebViewFeature.isFeatureSupported(WebViewFeature.WEB_MESSAGE_LISTENER)) {
      WebViewCompat.addWebMessageListener(
        webView, "BotayuMic", setOf("http://tauri.localhost", "https://tauri.localhost")
      ) { _, message, _, mainFrame, reply ->
        if (mainFrame) dictation.handle(message.data, reply)
      }
    }
    onBackPressedDispatcher.addCallback(this) {
      webView.evaluateJavascript("window.androidBack?.()") { handled ->
        if (handled != "true") moveTaskToBack(true)
      }
    }
  }

  override fun onStop() {
    dictation.cancel()
    super.onStop()
  }

  override fun onCreate(savedInstanceState: Bundle?) {
    enableEdgeToEdge()
    super.onCreate(savedInstanceState)
  }
}
