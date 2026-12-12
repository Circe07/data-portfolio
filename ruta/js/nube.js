// Cuenta y progreso en la nube (Supabase), sin librerías: solo fetch.
// La clave de abajo es la «publishable» de Supabase: está pensada para ir en la web.
// Cada persona solo puede leer y escribir su propia fila (Row Level Security en la tabla «progreso»).
// localStorage sigue siendo la copia de trabajo y la caché sin conexión.
const URL_API = 'https://gdqvdbehqhgrbmisguft.supabase.co';
const CLAVE_PUBLICA = 'sb_publishable_gOzr9uGPpZb7lB3Qrp8D5w_Puvx2zSp';
const KEY_SESION = 'ruta-analista:sesion';

/** Lee el payload de un JWT (para sacar id y correo sin otra petición). */
function payload(jwt) {
  try { return JSON.parse(atob(jwt.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))); } catch (e) { return {}; }
}
function guardarSesion(t) {
  const p = payload(t.access_token);
  const s = { access_token: t.access_token, refresh_token: t.refresh_token, expires_at: +t.expires_at || p.exp || 0, id: p.sub, email: p.email || (t.user && t.user.email) || '' };
  localStorage.setItem(KEY_SESION, JSON.stringify(s));
  return s;
}
export function sesion() {
  try { return JSON.parse(localStorage.getItem(KEY_SESION) || 'null'); } catch (e) { return null; }
}
export function salir() {
  const s = sesion();
  localStorage.removeItem(KEY_SESION);
  if (s) fetch(URL_API + '/auth/v1/logout', { method: 'POST', headers: { apikey: CLAVE_PUBLICA, Authorization: 'Bearer ' + s.access_token } }).catch(() => {});
}

/** Traduce los errores de Supabase a algo que se entienda. */
function mensaje(d, status) {
  const m = String((d && (d.msg || d.error_description || d.message || d.error_code || d.error)) || '');
  if (/invalid login|invalid_credentials/i.test(m)) return 'Correo o contraseña incorrectos.';
  if (/not confirmed/i.test(m)) return 'Aún no has confirmado tu correo. Abre el enlace que te enviamos y vuelve a pulsar «Entrar».';
  if (/already registered|already exists/i.test(m)) return 'Ya hay una cuenta con ese correo: pulsa «Entrar».';
  if (/password.*(6|characters|weak)/i.test(m)) return 'La contraseña es demasiado corta o débil (mínimo 6 caracteres).';
  if (/rate limit|too many/i.test(m) || status === 429) return 'Demasiados intentos seguidos. Espera unos minutos.';
  if (/email.*invalid|invalid.*email/i.test(m)) return 'Ese correo no parece válido.';
  if (/for security purposes|after \d+ seconds/i.test(m)) return 'Acabamos de enviarte un correo. Espera un minuto antes de pedir otro.';
  return m || 'No se ha podido conectar (' + status + ').';
}
async function auth(ruta, cuerpo) {
  let r;
  try {
    r = await fetch(URL_API + '/auth/v1/' + ruta, { method: 'POST', headers: { apikey: CLAVE_PUBLICA, 'Content-Type': 'application/json' }, body: JSON.stringify(cuerpo) });
  } catch (e) { throw new Error('Sin conexión. Inténtalo cuando tengas internet.'); }
  const d = await r.json().catch(() => ({}));
  if (!r.ok) { const e = new Error(mensaje(d, r.status)); e.status = r.status; throw e; }
  return d;
}

export async function entrar(email, password) {
  return guardarSesion(await auth('token?grant_type=password', { email, password }));
}
/** Devuelve la sesión, o null si hay que confirmar el correo antes de entrar. */
export async function registrar(email, password) {
  const vuelta = location.origin + location.pathname;
  const d = await auth('signup?redirect_to=' + encodeURIComponent(vuelta), { email, password });
  return d.access_token ? guardarSesion(d) : null;
}

/** Envía el correo de «He olvidado mi contraseña». El enlace vuelve a esta web con una sesión temporal. */
export async function recuperar(email) {
  const vuelta = location.origin + location.pathname;
  await auth('recover?redirect_to=' + encodeURIComponent(vuelta), { email });
}
/** Cambia la contraseña de la sesión actual (tras el enlace de recuperación o desde Ajustes). */
export async function cambiarPassword(password) {
  const s = await sesionValida(); if (!s) throw new Error('Tu sesión ha caducado. Pide otro correo de recuperación.');
  let r;
  try {
    r = await fetch(URL_API + '/auth/v1/user', { method: 'PUT', headers: { apikey: CLAVE_PUBLICA, Authorization: 'Bearer ' + s.access_token, 'Content-Type': 'application/json' }, body: JSON.stringify({ password }) });
  } catch (e) { throw new Error('Sin conexión. Inténtalo cuando tengas internet.'); }
  const d = await r.json().catch(() => ({}));
  if (!r.ok) {
    if (/same_password|different from the old/i.test(JSON.stringify(d))) throw new Error('Esa es tu contraseña actual: elige otra distinta.');
    throw new Error(mensaje(d, r.status));
  }
}

/** Al volver del enlace de un correo (confirmación o recuperación), Supabase deja la sesión en el hash.
 *  Devuelve false si no viene de un correo, 'recuperar' si es para poner contraseña nueva,
 *  'error' si el enlace ha caducado o ya se usó, y true si es la confirmación de la cuenta. */
export function sesionDesdeURL() {
  const h = location.hash.replace(/^#\/?/, '');
  if (!/(^|&)(access_token|error_code|error)=/.test(h)) return false;
  const q = new URLSearchParams(h);
  let vuelta = true;
  if (q.get('error') || q.get('error_code')) vuelta = 'error';
  else if (q.get('access_token') && q.get('refresh_token')) {
    guardarSesion({ access_token: q.get('access_token'), refresh_token: q.get('refresh_token'), expires_at: q.get('expires_at') });
    if (q.get('type') === 'recovery') vuelta = 'recuperar';
  }
  history.replaceState(null, '', location.pathname + location.search + '#/ajustes');
  return vuelta;
}

/** Sesión con el token vigente (lo renueva si caduca en menos de un minuto). */
async function sesionValida() {
  let s = sesion(); if (!s) return null;
  if (s.expires_at * 1000 - Date.now() > 60e3) return s;
  try {
    s = guardarSesion(await auth('token?grant_type=refresh_token', { refresh_token: s.refresh_token }));
    return s;
  } catch (e) {
    if (e.status && e.status < 500) { localStorage.removeItem(KEY_SESION); e.caducada = true; }
    throw e;
  }
}
async function rest(metodo, ruta, cuerpo, extra = {}) {
  const s = await sesionValida(); if (!s) throw new Error('Sin sesión');
  const r = await fetch(URL_API + '/rest/v1/' + ruta, {
    method: metodo, cache: 'no-store',
    headers: { apikey: CLAVE_PUBLICA, Authorization: 'Bearer ' + s.access_token, 'Content-Type': 'application/json', ...extra },
    body: cuerpo ? JSON.stringify(cuerpo) : undefined,
  });
  const texto = await r.text();
  const d = texto ? JSON.parse(texto) : null;
  if (!r.ok) throw new Error(mensaje(d, r.status));
  return d;
}
/** Progreso guardado en la nube, o null si aún no hay. */
export async function leer() {
  const filas = await rest('GET', 'progreso?select=datos');
  return filas.length ? filas[0].datos : null;
}
export async function escribir(datos) {
  const s = sesion();
  await rest('POST', 'progreso?on_conflict=user_id', { user_id: s.id, datos, actualizado: new Date().toISOString() }, { Prefer: 'resolution=merge-duplicates,return=minimal' });
}
