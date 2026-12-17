package es.circe07.rutadatos

import android.annotation.SuppressLint
import android.app.Activity
import android.app.AlertDialog
import android.content.ActivityNotFoundException
import android.content.ContentValues
import android.content.Intent
import android.graphics.Color
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.os.Environment
import android.provider.MediaStore
import android.view.View
import android.view.ViewGroup
import android.webkit.RenderProcessGoneDetail
import android.webkit.ValueCallback
import android.webkit.WebChromeClient
import android.webkit.WebResourceError
import android.webkit.WebResourceRequest
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.LinearLayout
import android.widget.Toast
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat
import androidx.swiperefreshlayout.widget.SwipeRefreshLayout

/**
 * La app es una ventana a la web de la ruta: todo el contenido viene de
 * https://alejandroperezabreu.github.io/data-portfolio/, así que cada cambio publicado en la web
 * aparece en la app sin reinstalar nada. La app añade lo que un navegador no da:
 * caché para usarla sin conexión, descargas de archivos y del progreso, importar
 * progreso, botón atrás, deslizar para recargar y enlaces externos en el navegador.
 */
class MainActivity : Activity() {

    companion object {
        const val WEB = "https://alejandroperezabreu.github.io/data-portfolio/"
        private const val INICIO = WEB + "#/hoy"
        private const val PIDE_ARCHIVO = 1
        private const val GUARDA_ARCHIVO = 2
    }

    private lateinit var web: WebView
    private lateinit var refresco: SwipeRefreshLayout
    private var callbackArchivo: ValueCallback<Array<Uri>>? = null
    private var pendienteGuardar: Pair<String, ByteArray>? = null
    private var enPaginaSinConexion = false

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        val verde = getColor(R.color.verde)
        val fondo = getColor(R.color.fondo)

        // Barra de estado verde y contenido que no queda debajo de las barras del sistema
        // (Android 15 dibuja la app de borde a borde siempre).
        val franjaSuperior = View(this).apply { setBackgroundColor(verde) }
        web = WebView(this)
        refresco = SwipeRefreshLayout(this).apply {
            setColorSchemeColors(verde)
            addView(web, ViewGroup.LayoutParams(-1, -1))
            setOnRefreshListener { recargar() }
            // Solo se recarga al tirar hacia abajo estando arriba del todo.
            setOnChildScrollUpCallback { _, _ -> web.scrollY > 0 }
        }
        val raiz = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setBackgroundColor(fondo)
            addView(franjaSuperior, LinearLayout.LayoutParams(-1, 0))
            addView(refresco, LinearLayout.LayoutParams(-1, 0, 1f))
        }
        ViewCompat.setOnApplyWindowInsetsListener(raiz) { v, insets ->
            val barras = insets.getInsets(WindowInsetsCompat.Type.systemBars() or WindowInsetsCompat.Type.displayCutout())
            val teclado = insets.getInsets(WindowInsetsCompat.Type.ime())
            franjaSuperior.layoutParams = franjaSuperior.layoutParams.apply { height = barras.top }
            v.setPadding(barras.left, 0, barras.right, maxOf(barras.bottom, teclado.bottom))
            insets
        }
        setContentView(raiz)
        window.statusBarColor = verde
        window.navigationBarColor = if (Build.VERSION.SDK_INT >= 26) fondo else Color.BLACK

        configurarWeb()

        if (savedInstanceState == null || web.restoreState(savedInstanceState) == null) {
            web.loadUrl(urlDesdeIntent(intent) ?: INICIO)
        }
    }

    @SuppressLint("SetJavaScriptEnabled")
    private fun configurarWeb() {
        web.settings.apply {
            javaScriptEnabled = true
            domStorageEnabled = true            // localStorage: aquí vive el progreso
            databaseEnabled = true
            cacheMode = WebSettings.LOAD_DEFAULT  // red si hay; si no, la caché del service worker
            mediaPlaybackRequiresUserGesture = true
            allowFileAccess = false
            setSupportZoom(false)
            userAgentString = "$userAgentString RutaDatosApp/${BuildConfigLite.version(this@MainActivity)}"
        }
        web.addJavascriptInterface(PuenteWeb(this), "PuenteRuta")

        web.webViewClient = object : WebViewClient() {
            override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean {
                val url = request.url
                if (esDeLaRuta(url) || url.scheme == "file") return false
                abrirFuera(url)
                return true
            }

            override fun onPageFinished(view: WebView, url: String) {
                refresco.isRefreshing = false
                if (url.startsWith(WEB)) {
                    enPaginaSinConexion = false
                    view.evaluateJavascript(Scripts.ADAPTAR_WEB, null)
                    view.evaluateJavascript(Scripts.GUARDAR_PARA_OFFLINE, null)
                }
            }

            override fun onReceivedError(view: WebView, request: WebResourceRequest, error: WebResourceError) {
                // Sin internet y sin copia guardada de la página: pantalla propia de «sin conexión».
                if (request.isForMainFrame) {
                    refresco.isRefreshing = false
                    enPaginaSinConexion = true
                    view.loadUrl("file:///android_asset/sin-conexion.html")
                }
            }

            override fun onRenderProcessGone(view: WebView, detail: RenderProcessGoneDetail): Boolean {
                // Si el motor web se cae (poca memoria), reinicia la pantalla en vez de cerrar la app.
                recreate()
                return true
            }
        }

        web.webChromeClient = object : WebChromeClient() {
            // «Importar progreso» de Ajustes abre el selector de archivos del móvil.
            override fun onShowFileChooser(
                view: WebView, callback: ValueCallback<Array<Uri>>, params: FileChooserParams
            ): Boolean {
                callbackArchivo?.onReceiveValue(null)
                callbackArchivo = callback
                val intent = Intent(Intent.ACTION_GET_CONTENT).apply {
                    addCategory(Intent.CATEGORY_OPENABLE)
                    type = "*/*"
                }
                return try {
                    startActivityForResult(Intent.createChooser(intent, "Elige el archivo"), PIDE_ARCHIVO)
                    true
                } catch (e: ActivityNotFoundException) {
                    callbackArchivo = null
                    false
                }
            }
        }
    }

    fun recargar() {
        runOnUiThread {
            if (enPaginaSinConexion) web.loadUrl(INICIO) else web.reload()
        }
    }

    private fun esDeLaRuta(url: Uri) =
        url.scheme == "https" && url.host == "alejandroperezabreu.github.io" &&
            (url.path ?: "").startsWith("/data-portfolio")

    private fun abrirFuera(url: Uri) {
        try {
            startActivity(Intent(Intent.ACTION_VIEW, url).addCategory(Intent.CATEGORY_BROWSABLE))
        } catch (e: ActivityNotFoundException) {
            Toast.makeText(this, "No hay ninguna app para abrir este enlace", Toast.LENGTH_SHORT).show()
        }
    }

    private fun urlDesdeIntent(intent: Intent?): String? {
        val datos = intent?.data ?: return null
        return if (esDeLaRuta(datos)) datos.toString() else null
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        urlDesdeIntent(intent)?.let { web.loadUrl(it) }
    }

    @Deprecated("Botón atrás clásico; funciona en todas las versiones de Android")
    override fun onBackPressed() {
        if (web.canGoBack() && !enPaginaSinConexion) web.goBack() else super.onBackPressed()
    }

    override fun onSaveInstanceState(outState: Bundle) {
        super.onSaveInstanceState(outState)
        web.saveState(outState)
    }

    override fun onResume() { super.onResume(); web.onResume() }
    override fun onPause() { web.onPause(); super.onPause() }

    @Deprecated("startActivityForResult funciona igual en todas las versiones")
    override fun onActivityResult(requestCode: Int, resultCode: Int, data: Intent?) {
        super.onActivityResult(requestCode, resultCode, data)
        when (requestCode) {
            PIDE_ARCHIVO -> {
                val uri = if (resultCode == RESULT_OK) data?.data else null
                callbackArchivo?.onReceiveValue(uri?.let { arrayOf(it) })
                callbackArchivo = null
            }
            GUARDA_ARCHIVO -> {
                val pendiente = pendienteGuardar
                pendienteGuardar = null
                val uri = data?.data
                if (resultCode == RESULT_OK && uri != null && pendiente != null) {
                    try {
                        contentResolver.openOutputStream(uri)?.use { it.write(pendiente.second) }
                        ofrecerAbrir(uri, pendiente.first, mimeDe(pendiente.first))
                    } catch (e: Exception) {
                        Toast.makeText(this, "No se pudo guardar el archivo", Toast.LENGTH_LONG).show()
                    }
                }
            }
        }
    }

    /** Guarda un archivo que manda la web (datos de la semana o copia del progreso). */
    fun guardarArchivo(nombre: String, bytes: ByteArray) {
        runOnUiThread {
            val mime = mimeDe(nombre)
            if (Build.VERSION.SDK_INT >= 29) {
                try {
                    val valores = ContentValues().apply {
                        put(MediaStore.Downloads.DISPLAY_NAME, nombre)
                        put(MediaStore.Downloads.MIME_TYPE, mime)
                        put(MediaStore.Downloads.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS + "/Ruta datos")
                    }
                    val uri = contentResolver.insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, valores)
                        ?: throw IllegalStateException("sin uri")
                    contentResolver.openOutputStream(uri)?.use { it.write(bytes) }
                    ofrecerAbrir(uri, nombre, mime)
                } catch (e: Exception) {
                    Toast.makeText(this, "No se pudo guardar $nombre", Toast.LENGTH_LONG).show()
                }
            } else {
                // Android 9 o anterior: el propio móvil pregunta dónde guardarlo (sin pedir permisos).
                pendienteGuardar = nombre to bytes
                val intent = Intent(Intent.ACTION_CREATE_DOCUMENT).apply {
                    addCategory(Intent.CATEGORY_OPENABLE)
                    type = mime
                    putExtra(Intent.EXTRA_TITLE, nombre)
                }
                startActivityForResult(intent, GUARDA_ARCHIVO)
            }
        }
    }

    private fun ofrecerAbrir(uri: Uri, nombre: String, mime: String) {
        AlertDialog.Builder(this)
            .setTitle("Guardado")
            .setMessage("$nombre está en Descargas › Ruta datos.")
            .setPositiveButton("Abrir") { _, _ ->
                try {
                    startActivity(
                        Intent(Intent.ACTION_VIEW).setDataAndType(uri, mime)
                            .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
                    )
                } catch (e: ActivityNotFoundException) {
                    Toast.makeText(this, "Instala Excel u otra app que abra este archivo", Toast.LENGTH_LONG).show()
                }
            }
            .setNegativeButton("Cerrar", null)
            .show()
    }

    private fun mimeDe(nombre: String): String = when (nombre.substringAfterLast('.', "").lowercase()) {
        "xlsx" -> "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
        "csv" -> "text/csv"
        "json" -> "application/json"
        "txt" -> "text/plain"
        "pdf" -> "application/pdf"
        "zip" -> "application/zip"
        "apkg" -> "application/octet-stream"
        else -> "application/octet-stream"
    }

    override fun onDestroy() {
        (web.parent as? ViewGroup)?.removeView(web)
        web.destroy()
        super.onDestroy()
    }
}

/** Número de versión sin depender de BuildConfig (desactivado por defecto en AGP 8). */
object BuildConfigLite {
    fun version(a: Activity): String = try {
        a.packageManager.getPackageInfo(a.packageName, 0).versionName ?: "1"
    } catch (e: Exception) { "1" }
}
