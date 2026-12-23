package ru.botayu.study

import android.content.Intent
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.provider.Settings
import android.webkit.WebView
import androidx.activity.addCallback
import androidx.activity.enableEdgeToEdge
import androidx.activity.result.contract.ActivityResultContracts
import androidx.core.content.FileProvider
import androidx.webkit.JavaScriptReplyProxy
import androidx.webkit.WebViewCompat
import androidx.webkit.WebViewFeature
import java.io.File

class MainActivity : TauriActivity() {
  private val dictation = Dictation(this)

  private var installReply: JavaScriptReplyProxy? = null
  private val permission = registerForActivityResult(ActivityResultContracts.StartActivityForResult()) {
    openInstaller(false)
  }

  private fun openInstaller(ask: Boolean) {
    val reply = installReply ?: return
    try {
      if (Build.VERSION.SDK_INT >= 26 && !packageManager.canRequestPackageInstalls()) {
        if (ask) {
          permission.launch(Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:$packageName")))
          return
        }
        reply.postMessage("Установка не разрешена")
      } else {
        val apk = File(cacheDir, "updates/Android-arm64.apk")
        check(apk.isFile)
        val uri = FileProvider.getUriForFile(this, "$packageName.fileprovider", apk)
        startActivity(Intent(Intent.ACTION_VIEW).apply {
          setDataAndType(uri, "application/vnd.android.package-archive")
          addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
        })
        reply.postMessage("ok")
      }
    } catch (e: Exception) {
      reply.postMessage("Не удалось открыть установщик")
    }
    installReply = null
  }

  override fun onWebViewCreate(webView: WebView) {
    super.onWebViewCreate(webView)
    if (WebViewFeature.isFeatureSupported(WebViewFeature.WEB_MESSAGE_LISTENER)) {
      val origins = setOf("http://tauri.localhost", "https://tauri.localhost")
      WebViewCompat.addWebMessageListener(webView, "BotayuInstall", origins) { _, message, _, mainFrame, reply ->
        if (mainFrame && message.data == "open") {
          installReply = reply
          openInstaller(true)
        }
      }
      WebViewCompat.addWebMessageListener(
        webView, "BotayuMic", origins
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
