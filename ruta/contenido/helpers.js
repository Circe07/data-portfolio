// Ayudas para escribir el contenido de las semanas con poco HTML a mano.

/**
 * Desplegable «Cómo hacerlo, paso a paso».
 *   p:   lista de pasos (clics, menús, fórmulas)
 *   ver: «Deberías ver» (un valor concreto para comprobar)
 *   err: «Si algo falla» (lista de errores típicos)
 *   xl:  nota breve del equivalente en Excel
 */
export const H = o =>
  '<ol class="p">' + o.p.map(x => '<li>' + x + '</li>').join('') + '</ol>' +
  (o.ver ? '<div class="ver"><b class="lbl">Deberías ver</b>' + o.ver + '</div>' : '') +
  (o.err ? '<div class="err"><b class="lbl">Si algo falla</b><ul>' + o.err.map(x => '<li>' + x + '</li>').join('') + '</ul></div>' : '') +
  (o.xl ? '<p class="xl"><b>En Excel:</b> ' + o.xl + '</p>' : '');

/** Ruta de menú resaltada, p. ej. M('Archivo › Importar'). */
export const M = s => '<span class="menu">' + s + '</span>';

/** Crea la función a(clave) que devuelve el enlace de un diccionario {clave: [texto, url]}. */
export const enlazador = R => k => '<a href="' + R[k][1] + '" target="_blank" rel="noopener">' + R[k][0] + '</a>';
