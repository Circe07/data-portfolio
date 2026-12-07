package es.circe07.rutadatos

/** JavaScript que la app inyecta en la web cuando termina de cargar. */
object Scripts {

    /**
     * Descargas: en una WebView, los enlaces «download» y los archivos creados en memoria
     * (exportar progreso) no se descargan solos. Este código los intercepta, lee el archivo
     * (desde la caché si no hay internet) y se lo pasa a la app para guardarlo en Descargas.
     */
    const val ADAPTAR_WEB = """
(function () {
  if (window.__rutaApp) return; window.__rutaApp = true;
  document.documentElement.classList.add('en-app');
  function aBase64(blob) {
    return new Promise(function (ok, mal) {
      var r = new FileReader();
      r.onload = function () { ok(String(r.result).split(',')[1] || ''); };
      r.onerror = mal; r.readAsDataURL(blob);
    });
  }
  function nombreDe(a) {
    if (a.download) return a.download;
    try { return decodeURIComponent(new URL(a.href).pathname.split('/').pop()) || 'archivo'; } catch (e) { return 'archivo'; }
  }
  function descargar(a) {
    var nombre = nombreDe(a);
    fetch(a.href).then(function (r) { if (!r.ok) throw new Error(r.status); return r.blob(); })
      .then(aBase64).then(function (b64) { PuenteRuta.guardar(nombre, b64); })
      .catch(function () { alert('No se pudo descargar ' + nombre + '. Conéctate a internet y vuelve a intentarlo.'); });
  }
  var clicOriginal = HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click = function () {
    if (this.hasAttribute('download')) { descargar(this); return; }
    return clicOriginal.apply(this, arguments);
  };
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[download]');
    if (!a) return;
    e.preventDefault(); descargar(a);
  }, true);
})();
"""

    /**
     * Sin conexión: descarga en segundo plano todas las semanas publicadas y sus archivos,
     * para que el service worker de la web los guarde y la app funcione sin internet
     * (por ejemplo, en el metro). Solo se hace con internet y como mucho una vez cada 6 h.
     */
    const val GUARDAR_PARA_OFFLINE = """
(function () {
  if (!navigator.onLine || !('serviceWorker' in navigator)) return;
  var CLAVE = 'ruta-app:offline';
  var ultima = +localStorage.getItem(CLAVE) || 0;
  if (Date.now() - ultima < 6 * 3600 * 1000) return;
  // Espera a que el service worker controle la página (o 5 s como mucho) para que lo guarde.
  Promise.race([navigator.serviceWorker.ready, new Promise(function (ok) { setTimeout(ok, 5000); })]).then(function () {
    return import('./contenido/ruta.js');
  }).then(function (m) {
    var pad = function (n) { return String(n).padStart(2, '0'); };
    return Promise.all((m.SEMANAS_DETALLADAS || []).map(function (n) {
      return import('./contenido/semanas/semana-' + pad(n) + '.js').then(function (s) {
        var sem = s.default || {};
        return Promise.all((sem.archivos || []).map(function (a) {
          return fetch(a[1]).catch(function () {});
        }));
      }).catch(function () {});
    }));
  }).then(function () { localStorage.setItem(CLAVE, String(Date.now())); })
    .catch(function () {});
})();
"""
}
