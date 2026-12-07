package es.circe07.rutadatos

import android.util.Base64
import android.webkit.JavascriptInterface

/** Lo que la web puede pedir a la app (se llama desde JavaScript como `PuenteRuta.…`). */
class PuenteWeb(private val actividad: MainActivity) {

    /** Guarda en Descargas un archivo que la web ya tiene en memoria (en base64). */
    @JavascriptInterface
    fun guardar(nombre: String, base64: String) {
        val limpio = nombre.replace(Regex("[\\\\/:*?\"<>|]"), "_").ifBlank { "archivo" }
        val bytes = try { Base64.decode(base64, Base64.DEFAULT) } catch (e: IllegalArgumentException) { return }
        actividad.guardarArchivo(limpio, bytes)
    }

    /** Botón «Reintentar» de la pantalla sin conexión. */
    @JavascriptInterface
    fun reintentar() = actividad.recargar()

    /** Para que la web sepa que está dentro de la app (por ejemplo, para ocultar «Instalar»). */
    @JavascriptInterface
    fun esApp(): Boolean = true
}
