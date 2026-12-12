// Ruta de analista de datos · aplicación sin backend ni build.
// Rutas (hash): #/  ·  #/hoy  ·  #/semana/N  ·  #/semana/N/dia  ·  #/guia/pestaña  ·  #/ajustes
// El progreso se guarda en localStorage y, si inicias sesión en Ajustes, también en la nube (js/nube.js)
// para verlo igual en el PC, el móvil y la app. En Ajustes también se exporta/importa.
// Diseño: portada, guía y ajustes usan el del plan general (.pg-plan); semanas y días, el del cuaderno (.pg-cuaderno).
import * as RUTA from '../contenido/ruta.js';
import * as PORTADA from '../contenido/portada.js';
import * as NUBE from './nube.js';

const app = document.getElementById('app');
const KEY = 'ruta-analista:v1';
const MES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const N = RUTA.SEMANAS.length;
/** Color de cada línea, como valor que puede ir en --g del cuaderno. */
const HEX = { g: '#00a05a', b: '#0a5cff', a: '#e09a00', r: '#e6261f', k: 'var(--k)' };
const C = { g: 'var(--g)', b: 'var(--b)', a: 'var(--a)', r: 'var(--r)', k: 'var(--k)' };

/* ---------------- utilidades ---------------- */
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const txt = html => { const d = document.createElement('div'); d.innerHTML = html; return d.textContent; };
const pad = n => String(n).padStart(2, '0');
const parseISO = iso => { const [y, m, d] = iso.split('-').map(Number); return new Date(y, m - 1, d); };
const toISO = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const fmt = d => d.getDate() + ' ' + MES[d.getMonth()];
const linea = id => RUTA.LINEAS.find(l => l.id === id);
const lk = k => { const r = RUTA.RECURSOS[k]; return r ? '<a href="' + esc(r[1]) + '" target="_blank" rel="noopener">' + esc(r[0]) + '</a>' : ''; };
const pbar = p => '<div class="pbar"><s style="width:' + Math.round(p * 100) + '%"></s></div>';
const crumbs = items => '<nav class="crumbs" aria-label="Estás en">' + items.map(([t, h]) => h ? '<a href="' + h + '">' + esc(t) + '</a>' : '<span>' + esc(t) + '</span>').join('<span aria-hidden="true">›</span>') + '</nav>';
function toast(msg) {
  const t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); t.textContent = msg;
  document.body.appendChild(t); setTimeout(() => t.remove(), 2600);
}
// confirm() es la forma más simple y accesible de evitar borrados por error.
const confirmar = m => window.confirm(m);
/** Redibuja un SVG cuando cambia el tamaño de su caja. Se desconecta al cambiar de página. */
let observadores = [];
function alRedimensionar(box, draw) { const ro = new ResizeObserver(draw); ro.observe(box); observadores.push(ro); draw(); }

/* ---------------- progreso ---------------- */
function cargar() {
  let p = {};
  try { p = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { p = {}; }
  return normalizar(p);
}
/** Estado completo con valores por defecto (también para importar). actividad: {fecha: nº de pasos}, logros: {id: fecha}. */
function normalizar(p, base = {}) {
  return { inicio: p.inicio || base.inicio || RUTA.INICIO_POR_DEFECTO, pasos: p.pasos || {}, semanas: p.semanas || {}, tema: p.tema || base.tema || 'auto',
    actividad: p.actividad || {}, logros: p.logros || {}, mejorRacha: p.mejorRacha || 0, editado: p.editado || 0 };
}
let P = cargar();
/** Guarda en este dispositivo y, con sesión iniciada, sube el cambio a la nube unos segundos después. */
const guardar = () => { P.editado = Date.now(); guardarLocal(); programarSubida(); };
const guardarLocal = () => { try { localStorage.setItem(KEY, JSON.stringify(P)); } catch (e) { toast('No se ha podido guardar el progreso en este navegador'); } };

/* ---------------- sincronización con la cuenta ---------------- */
const nube = { estado: '', ultima: 0 }; // estado: '', 'sincronizando', 'ok', 'error'
let tSubida = 0;
function programarSubida() { if (!NUBE.sesion()) return; clearTimeout(tSubida); tSubida = setTimeout(sincronizar, 1500); }
/** Junta dos progresos sin perder nada: casillas, actividad y logros de ambos; ajustes del más reciente. */
function fusionar(a, b) {
  const [viejo, nuevo] = (a.editado || 0) > (b.editado || 0) ? [b, a] : [a, b];
  const r = normalizar({ ...viejo, ...nuevo });
  r.pasos = { ...a.pasos, ...b.pasos }; r.semanas = { ...a.semanas, ...b.semanas };
  r.actividad = { ...a.actividad }; for (const [k, v] of Object.entries(b.actividad || {})) r.actividad[k] = Math.max(v, r.actividad[k] || 0);
  r.logros = { ...a.logros }; for (const [k, v] of Object.entries(b.logros || {})) if (!r.logros[k] || v < r.logros[k]) r.logros[k] = v;
  r.mejorRacha = Math.max(a.mejorRacha || 0, b.mejorRacha || 0);
  r.editado = Date.now();
  return r;
}
/** Compara con la nube: si allí hay algo más nuevo lo trae; si lo nuevo está aquí, lo sube.
    fusion=true (al iniciar sesión en este dispositivo) junta los dos en vez de elegir uno. */
async function sincronizar(fusion = false) {
  if (!NUBE.sesion()) return;
  if (nube.estado === 'sincronizando') { nube.otraVez = true; return; }
  nube.estado = 'sincronizando'; pintarNube();
  try {
    const remoto = await NUBE.leer();
    let cambiado = false;
    if (remoto && fusion) { P = fusionar(P, normalizar(remoto)); guardarLocal(); cambiado = true; await NUBE.escribir(P); }
    else if (remoto && (remoto.editado || 0) > (P.editado || 0)) { P = normalizar(remoto); guardarLocal(); cambiado = true; }
    else if (!remoto || (P.editado || 0) > (remoto.editado || 0)) await NUBE.escribir(P);
    nube.estado = 'ok'; nube.ultima = Date.now();
    if (cambiado) {
      if (P.tema === 'auto') delete document.documentElement.dataset.theme; else document.documentElement.dataset.theme = P.tema;
      render(true);
    }
  } catch (e) {
    nube.estado = 'error'; nube.error = e.message;
    if (e.caducada) toast('Tu sesión ha caducado. Vuelve a entrar en Ajustes.');
  }
  pintarNube();
  if (nube.otraVez) { nube.otraVez = false; sincronizar(); }
}
/** Actualiza la línea de estado de la cuenta en Ajustes (si está abierta). */
function pintarNube() {
  const s = NUBE.sesion();
  document.documentElement.classList.toggle('con-cuenta', !!s);
  const el = document.getElementById('nube-estado'); if (!el || !s) return;
  el.textContent = nube.estado === 'sincronizando' ? 'Sincronizando…'
    : nube.estado === 'error' ? 'No se ha podido sincronizar: ' + nube.error + ' Se guarda aquí y se subirá cuando vuelva la conexión.'
    : nube.ultima ? 'Sincronizado a las ' + new Date(nube.ultima).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' }) + '.' : '';
}
const inicio = () => parseISO(P.inicio);
const lunesDe = i => addDays(inicio(), 7 * i); // i: índice 0
const hoy = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
/** Índice (0..) de la semana en curso. Negativo si aún no ha empezado. */
const idxActual = () => Math.floor((hoy() - inicio()) / 864e5 / 7);
/** «7–13 dic» o, si cambia de mes, «28 dic – 3 ene». */
const rango = i => { const a = lunesDe(i), b = addDays(a, 6); return a.getMonth() === b.getMonth() ? a.getDate() + '–' + fmt(b) : fmt(a) + ' – ' + fmt(b); };

/* ---------------- contenido detallado ---------------- */
const cache = {};
const detallada = n => RUTA.SEMANAS_DETALLADAS.includes(n);
async function semanaDet(n) {
  if (!detallada(n)) return null;
  if (!cache[n]) cache[n] = (await import('../contenido/semanas/semana-' + pad(n) + '.js')).default;
  return cache[n];
}
function tareas(sem) {
  const out = [];
  sem.dias.forEach(d => {
    d.steps.forEach((s, i) => out.push({ id: 's' + sem.num + ':' + d.id + '-s' + i, dia: d.id, m: s[0], t: s[1] }));
    d.mob.forEach((s, i) => out.push({ id: 's' + sem.num + ':' + d.id + '-m' + i, dia: d.id, m: 5, t: s }));
  });
  return out;
}
const minutos = its => its.reduce((x, i) => x + i.m, 0);
const hechos = its => its.filter(i => P.pasos[i.id]);
function pctDia(sem, diaId) { const its = tareas(sem).filter(i => i.dia === diaId); const t = minutos(its); return t ? minutos(hechos(its)) / t : 0; }
/** Avance de una semana de 0 a 1. La casilla «Semana completada» cuenta como 100%. */
function pctSemana(n) {
  if (P.semanas[n]) return 1;
  const sem = cache[n]; if (!sem) return 0;
  const its = tareas(sem); const t = minutos(its);
  return t ? minutos(hechos(its)) / t : 0;
}
const pctRuta = () => { let s = 0; for (let i = 1; i <= 20; i++) s += pctSemana(i); return s / 20; };
const fill = (html, R) => R ? String(html).replace(/\{\{(\w+)\}\}/g, (m, k) => R[k] ? '<a href="' + R[k][1] + '" target="_blank" rel="noopener">' + R[k][0] + '</a>' : m) : html;
function siguientePaso(sem) {
  const nx = tareas(sem).find(i => !P.pasos[i.id]);
  return nx ? { ...nx, diaObj: sem.dias.find(d => d.id === nx.dia) } : null;
}
const pie = () => '<footer class="app-foot"><p>Ruta creada por Alejandro mientras la recorre, para que sirva de guía a quien venga detrás. Tu progreso se guarda solo en este navegador: puedes exportarlo o pasarlo al móvil en <a href="#/ajustes">Ajustes</a>.</p></footer>';

/* ---------------- rachas y logros ---------------- */
/** Apunta que hoy has avanzado (se llama al marcar un paso). */
function registrarActividad() {
  const k = toISO(hoy()); P.actividad[k] = (P.actividad[k] || 0) + 1;
  P.mejorRacha = Math.max(P.mejorRacha || 0, racha());
}
/** Días seguidos con al menos un paso marcado. El domingo es descanso: no suma, pero tampoco rompe la racha.
    Si hoy aún no has marcado nada, la racha sigue viva desde ayer. */
function racha() {
  let d = hoy(), n = 0;
  if (!P.actividad[toISO(d)]) d = addDays(d, -1);
  for (let i = 0; i < 400; i++, d = addDays(d, -1)) {
    if (P.actividad[toISO(d)]) n++;
    else if (d.getDay() !== 0) break;
  }
  return n;
}
const semanasHechas = () => { let n = 0; for (let i = 1; i <= N; i++) if (pctSemana(i) >= 1) n++; return n; };
const diasCompletos = () => Object.values(cache).reduce((t, sem) => t + sem.dias.filter(d => (d.steps.length || d.mob.length) && pctDia(sem, d.id) >= 1).length, 0);
/** Lista de logros. ok() dice si ya está conseguido con el progreso actual. */
function listaLogros() {
  const L = [
    { id: 'paso1', ico: '👣', t: 'Primer paso', d: 'Marca tu primer paso', ok: () => Object.keys(P.pasos).length > 0 },
    { id: 'dia1', ico: '✅', t: 'Primer día', d: 'Completa un día entero', ok: () => diasCompletos() >= 1 },
    { id: 'racha3', ico: '🔥', t: 'Racha de 3', d: '3 días seguidos', ok: () => P.mejorRacha >= 3 },
    { id: 'racha7', ico: '🔥', t: 'Racha de 7', d: '7 días seguidos', ok: () => P.mejorRacha >= 7 },
    { id: 'racha14', ico: '🏅', t: 'Racha de 14', d: '14 días seguidos', ok: () => P.mejorRacha >= 14 },
    { id: 'racha30', ico: '🏆', t: 'Racha de 30', d: '30 días seguidos', ok: () => P.mejorRacha >= 30 },
    { id: 'sem1', ico: '📗', t: 'Primera semana', d: 'Termina una semana', ok: () => semanasHechas() >= 1 },
    { id: 'sem5', ico: '📘', t: '5 semanas', d: 'Termina 5 semanas', ok: () => semanasHechas() >= 5 },
    { id: 'sem10', ico: '🎯', t: 'Mitad de la ruta', d: 'Termina 10 semanas', ok: () => semanasHechas() >= 10 },
    { id: 'sem20', ico: '🎓', t: 'Ruta completa', d: 'Termina las 20 semanas', ok: () => semanasHechas() >= 20 },
  ];
  let k = 0;
  RUTA.SEMANAS.forEach((w, i) => { if (w.h) { k++; const n = i + 1; L.push({ id: 'hito' + n, ico: '⭐', t: hitoCorto(w.h), d: 'Hito ' + k + ' · semana ' + n, ok: () => pctSemana(n) >= 1 }); } });
  return L;
}
/** Tras marcar un paso: celebra los días terminados y los logros nuevos (una sola vez cada uno). */
function premiar() {
  const nuevos = [];
  Object.values(cache).forEach(sem => sem.dias.forEach(d => {
    const id = 'dia:' + sem.num + ':' + d.id;
    if ((d.steps.length || d.mob.length) && !P.logros[id] && pctDia(sem, d.id) >= 1) nuevos.push({ id, dia: true, ico: '✅', t: d.n + ' completado', d: 'Hito del día: ' + d.hito });
  }));
  listaLogros().forEach(l => { if (!P.logros[l.id] && l.ok()) nuevos.push(l); });
  if (!nuevos.length) return;
  nuevos.forEach(l => { P.logros[l.id] = toISO(hoy()); });
  guardar();
  celebrar(nuevos);
}
function confeti() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const c = document.createElement('div'); c.className = 'confeti'; c.setAttribute('aria-hidden', 'true');
  const col = ['#00a05a', '#0a5cff', '#ffb400', '#e6261f', '#7c4dff'];
  for (let i = 0; i < 70; i++) {
    const s = document.createElement('i');
    s.style.cssText = 'left:' + Math.random() * 100 + '%;background:' + col[i % col.length] + ';animation-delay:' + (Math.random() * .4).toFixed(2) + 's;animation-duration:' + (1.4 + Math.random() * 1.2).toFixed(2) + 's;transform:rotate(' + Math.round(Math.random() * 360) + 'deg)';
    c.appendChild(s);
  }
  document.body.appendChild(c); setTimeout(() => c.remove(), 3200);
}
/** Días terminados → confeti y aviso corto. Logros → confeti y tarjeta con el premio. */
function celebrar(nuevos) {
  confeti();
  const logros = nuevos.filter(l => !l.dia);
  if (!logros.length) { toast(nuevos.map(l => l.ico + ' ' + l.t).join(' · ') + ' · 🔥 ' + racha()); return; }
  const m = document.createElement('div'); m.className = 'premio'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); m.setAttribute('aria-label', 'Logro conseguido');
  m.innerHTML = '<div class="caja"><div class="ico">' + logros[0].ico + '</div><p class="k">Logro conseguido</p><h2>' + esc(logros[0].t) + '</h2><p>' + esc(logros[0].d) + '</p>' +
    (nuevos.length > 1 ? '<ul>' + nuevos.slice(logros[0] === nuevos[0] ? 1 : 0).filter(l => l !== logros[0]).map(l => '<li>' + l.ico + ' ' + esc(l.t) + '</li>').join('') + '</ul>' : '') +
    '<p class="rk">🔥 Racha: ' + racha() + (racha() === 1 ? ' día' : ' días') + '</p><button class="btn" type="button">¡A por el siguiente!</button></div>';
  const cerrar = () => { m.remove(); document.removeEventListener('keydown', esc_); };
  const esc_ = e => { if (e.key === 'Escape') cerrar(); };
  m.addEventListener('click', e => { if (e.target === m || e.target.closest('button')) cerrar(); });
  document.addEventListener('keydown', esc_);
  document.body.appendChild(m); m.querySelector('button').focus();
}

/* =====================================================================
   PORTADA · corta: progreso, siguiente paso, plano y semanas en tarjetas
   ===================================================================== */
async function paginaInicio() {
  await Promise.all(RUTA.SEMANAS_DETALLADAS.map(semanaDet));
  const cur = idxActual(), curN = Math.max(1, Math.min(N, cur + 1)), wk = RUTA.SEMANAS[curN - 1], sem = cache[curN];
  let estado;
  if (cur < 0) { const d = Math.round((inicio() - hoy()) / 864e5); estado = 'Empiezas ' + (d === 1 ? 'mañana' : 'en ' + d + ' días') + ', el lunes ' + fmt(inicio()) + '.'; }
  else if (cur < N) estado = 'Semana ' + curN + ' de ' + N + ' · ' + linea(wk.l).name.split(' · ')[1];
  else estado = 'Ruta terminada';

  let nx;
  if (sem) { const s = siguientePaso(sem); nx = s ? '<b>Siguiente paso</b><a href="#/semana/' + curN + '/' + s.dia + '">' + esc(s.diaObj.n) + ': ' + esc(txt(fill(s.t, sem.R))) + '</a> · ' + s.m + ' min' : '<b>Semana ' + curN + ' completada</b>Enhorabuena. Descansa o adelanta la siguiente.'; }
  else nx = '<b>Esta semana</b><a href="#/semana/' + curN + '">' + esc(wk.t) + '</a>';

  // días de la semana actual
  const dias = sem ? '<div class="semdias">' + sem.dias.map((d, k) => { const p = pctDia(sem, d.id), f = addDays(lunesDe(curN - 1), k), esHoy = +f === +hoy(); return '<a href="#/semana/' + curN + '/' + d.id + '" class="' + (p >= 1 ? 'ok' : '') + (esHoy ? ' hoy' : '') + '"><b>' + d.n.slice(0, 3) + ' ' + f.getDate() + '</b><span>' + (p >= 1 ? '✓' : Math.round(p * 100) + '%') + '</span>' + pbar(p) + '</a>'; }).join('') + '</div>' : '';

  // fases plegables con las semanas en tarjetas (solo la fase actual abierta)
  const fases = []; RUTA.SEMANAS.forEach((w, i) => { let f = fases[fases.length - 1]; if (!f || f.l !== w.l) fases.push(f = { l: w.l, s: [] }); f.s.push(i); });
  const fasesHTML = fases.map(f => {
    const ps = f.s.map(i => pctSemana(i + 1)), pf = ps.reduce((a, b) => a + b, 0) / ps.length, abierta = f.s.includes(Math.max(0, Math.min(N - 1, cur)));
    return '<details class="fase" style="--c:' + C[f.l] + '"' + (abierta ? ' open' : '') + '><summary><i></i><span class="nm">' + esc(linea(f.l).name) + '</span><span class="rg">S' + (f.s[0] + 1) + (f.s.length > 1 ? '–' + (f.s[f.s.length - 1] + 1) : '') + '</span><span class="pf">' + Math.round(pf * 100) + '%</span></summary><div class="wkgrid">' +
      f.s.map(i => { const w = RUTA.SEMANAS[i], n = i + 1, p = pctSemana(n), det = detallada(n);
        return '<a class="wkc' + (i === cur ? ' cur' : '') + (p >= 1 ? ' ok' : '') + '" href="#/semana/' + n + '"><span class="cab"><b>S' + n + '</b><span>' + rango(i) + '</span></span><span class="t">' + esc(w.t) + '</span>' + pbar(p) +
          '<span class="tags">' + (i === cur ? '<em class="cur">Esta semana</em>' : '') + (p >= 1 ? '<em class="ok">Hecha ✓</em>' : det ? '<em class="full">Cuaderno</em>' : '<em>Esquema</em>') + (w.h ? '<em class="hit">' + esc(hitoCorto(w.h)) + '</em>' : '') + '</span></a>'; }).join('') + '</div></details>';
  }).join('');

  const rc = racha(), LG = listaLogros(), hechosL = LG.filter(l => l.ok()).length;
  const chips = '<div class="chips"><span class="chip racha' + (rc ? '' : ' cero') + '">🔥 ' + (rc ? rc + (rc === 1 ? ' día seguido' : ' días seguidos') : 'Empieza hoy tu racha') + '</span><a class="chip" href="#logros">🏅 ' + hechosL + ' de ' + LG.length + ' logros</a></div>';
  const logrosHTML = '<section class="logros" id="logros"><h2>Logros</h2><p class="mute">Tu mejor racha: ' + (P.mejorRacha || 0) + (P.mejorRacha === 1 ? ' día' : ' días') + '. El domingo es descanso: no rompe la racha.</p><div class="lgrid">' +
    LG.map(l => { const ok = l.ok(); return '<div class="lg' + (ok ? ' ok' : '') + '" title="' + esc(l.d) + '"><span class="ico">' + (ok ? l.ico : '🔒') + '</span><b>' + esc(l.t) + '</b><small>' + esc(l.d) + '</small></div>'; }).join('') + '</div></section>';
  app.innerHTML = `<div class="pg-plan inicio">
<header class="band top"><div class="wrap">
  <p class="kicker">${esc(estado)}</p>
  <h1>Tu ruta a analista de datos</h1>
  ${chips}
  <div class="hero-next"><div class="big">${Math.round(pctRuta() * 100)}%<small>de la ruta</small></div><div class="nx">${nx}</div>
  <div class="btns"><a class="btn" href="#/hoy">Ir a lo de hoy</a><a class="btn ghost" href="#/semana/${curN}">Semana ${curN}</a></div></div>
  ${dias}
  <div class="map"><div class="fig" id="fig"><svg id="metro" role="img" aria-label="Plano de la ruta: 22 semanas en 5 líneas con 6 hitos"></svg></div></div>
  <div class="legend">${RUTA.LINEAS.map(l => '<span><i style="background:' + C[l.id] + '"></i>' + esc(l.name.split(' · ')[1]) + '</span>').join('')}</div>
</div></header>
<section class="band alt"><div class="wrap">
  <h2>Semana a semana</h2>
  ${fasesHTML}
  ${logrosHTML}
  <a class="guia-link" href="#/guia"><b>Guía de la ruta</b><span>Semana tipo, proyectos, sector y salarios, stack, inglés, móvil, CV, remoto y recursos</span></a>
</div></section></div>` + pie();

  const box = document.getElementById('fig'), svg = document.getElementById('metro');
  alRedimensionar(box, () => {
    const w = box.clientWidth, h = box.clientHeight, mx = 36, y = h * 0.56, step = (w - 2 * mx) / (N - 1), X = i => mx + i * step, W = RUTA.SEMANAS;
    let s = '';
    for (let i = 0; i < N - 1; i++) s += '<line x1="' + X(i) + '" y1="' + y + '" x2="' + X(i + 1) + '" y2="' + y + '" stroke="' + C[W[i + 1].l === W[i].l ? W[i].l : W[i + 1].l] + '" stroke-width="10" stroke-linecap="round"/>';
    let tier = 0;
    W.forEach((wk, i) => {
      const x = X(i), hit = !!wk.h, p = pctSemana(i + 1);
      let lab = '';
      if (hit) { const ty = tier % 2 ? y - 58 : y - 34; tier++; lab = '<line x1="' + x + '" y1="' + (y - 14) + '" x2="' + x + '" y2="' + (ty + 6) + '" stroke="var(--mute)" stroke-width="1"/><text x="' + x + '" y="' + ty + '" text-anchor="middle" font-size="14" font-weight="800" fill="var(--ink)">' + esc(hitoCorto(wk.h)) + '</text>'; }
      const fc = p >= 1 ? C[wk.l] : p > 0 ? 'color-mix(in srgb,' + C[wk.l] + ' 35%,var(--bg))' : 'var(--bg)';
      s += '<a href="#/semana/' + (i + 1) + '" aria-label="Semana ' + (i + 1) + ': ' + esc(wk.t) + '">' + lab +
        '<circle cx="' + x + '" cy="' + y + '" r="' + (hit ? 11 : 6) + '" fill="' + fc + '" stroke="' + (hit ? 'var(--k)' : C[wk.l]) + '" stroke-width="' + (hit ? 4 : 3) + '"/>' +
        '<text x="' + x + '" y="' + (y + 32) + '" text-anchor="middle" font-size="14" font-weight="' + (i === cur ? 800 : 600) + '" fill="' + (i === cur ? 'var(--ink)' : 'var(--mute)') + '">S' + (i + 1) + '</text>' +
        ((i % 2 === 0 || i === N - 1) ? '<text x="' + x + '" y="' + (y + 52) + '" text-anchor="middle" font-size="13" fill="var(--mute)">' + fmt(lunesDe(i)) + '</text>' : '') + '</a>';
    });
    const ti = Math.max(0, Math.min(N - 1, cur < 0 ? 0 : cur));
    svg.innerHTML = '<circle cx="' + X(ti) + '" cy="' + y + '" r="19" fill="none" stroke="var(--a)" stroke-width="5" opacity="' + (cur < 0 ? .5 : 1) + '"/>' + s;
  });
  const map = box.parentElement;
  if (map.scrollWidth > map.clientWidth) map.scrollLeft = Math.max(0, (box.clientWidth - 72) / (N - 1) * Math.max(0, cur) - map.clientWidth / 3);
}
const hitoCorto = h => (h.split(' · ')[1] || h).replace('Primer dashboard en GitHub', 'Primer dashboard').replace('60 ejercicios SQL y proyecto 2 publicado', 'SQL dominado').replace('Dashboard Power BI y mitad del camino', 'Mitad del camino').replace('4 proyectos y CV listo', 'CV listo').replace('Portfolio completo', 'Portfolio').replace('Listo para entrevistas', 'A entrevistas');

/* =====================================================================
   GUÍA DE LA RUTA · lo que se consulta de vez en cuando, en pestañas
   ===================================================================== */
const PESTANAS = [['rutina', 'Semana tipo'], ['proyectos', 'Proyectos'], ['recursos', 'Recursos'], ['sector', 'Sector y salarios'], ['stack', 'Stack'], ['ingles', 'Inglés'], ['movil', 'Móvil'], ['empleo', 'CV y empleo'], ['remoto', 'Remoto'], ['fuentes', 'Fuentes']];
let plantilla = null;
function paginaGuia(tab) {
  if (!PESTANAS.some(p => p[0] === tab)) tab = 'rutina';
  if (!plantilla) { plantilla = document.createElement('template'); plantilla.innerHTML = PORTADA.HTML; }
  const sec = plantilla.content.getElementById(tab), figs = plantilla.content.querySelector('.figs');
  const extra = tab === 'recursos' ? '<div class="ia"><h3>Reglas para usar la IA</h3><ul class="k"><li><b>Primero lo intentas tú.</b> La IA revisa o propone alternativas después.</li><li><b>Verifica siempre contra los datos:</b> un número que no cuadra es un error, aunque lo diga la IA.</li><li><b>En inglés, igual:</b> escribes tú y luego te corrige.</li></ul></div>' : '';
  app.innerHTML = `<div class="pg-plan guia">
<header class="band top"><div class="wrap">${crumbs([['Ruta', '#/'], ['Guía']])}<h1>Guía de la ruta</h1>${figs ? figs.outerHTML : ''}</div></header>
<nav class="scroll tabs" aria-label="Secciones de la guía">${PESTANAS.map(p => '<a href="#/guia/' + p[0] + '"' + (p[0] === tab ? ' aria-current="page"' : '') + '>' + p[1] + '</a>').join('')}</nav>
<section class="band" id="${tab}">${sec ? sec.innerHTML : ''}${extra ? '<div class="wrap">' + extra + '</div>' : ''}</section></div>` + pie();
  const $ = id => document.getElementById(id);
  if ($('cards')) $('cards').innerHTML = RUTA.PROYECTOS.map((p, i) => '<div class="card" style="--c:' + C[p.c] + '"><small>Proyecto ' + (i + 1) + ' · ' + esc(p.w) + '</small><h3>' + esc(p.t) + '</h3><p>' + esc(p.d) + '</p><small>' + esc(p.s) + '</small></div>').join('');
  if ($('lib')) $('lib').innerHTML = RUTA.BIBLIOTECA.map(x => '<div class="card" style="--c:' + C[x[0]] + '"><h3>' + esc(x[1]) + '</h3><ul class="k" style="font-size:15px">' + x[2].map(k => '<li>' + lk(k) + '</li>').join('') + '</ul></div>').join('');
  if ($('sal')) { const pct = v => ((v - 20) / 30 * 100).toFixed(1); $('sal').innerHTML = PORTADA.SAL.map(s => '<div class="row"><span>' + esc(s.n) + '</span><div class="track"><div class="bar' + (s.h ? ' hi' : '') + '" style="left:' + pct(s.lo) + '%;width:' + (pct(s.hi) - pct(s.lo)) + '%"></div><div class="goal" style="left:' + pct(25) + '%"></div></div><span class="v">' + s.lo + '–' + s.hi + 'k</span></div>').join(''); }
  const t = app.querySelector('.tabs [aria-current]'); if (t) t.scrollIntoView({ block: 'nearest', inline: 'center' });
}

/* =====================================================================
   SEMANA · diseño del cuaderno, con los días plegados
   ===================================================================== */
const pagerSemanas = n => '<nav class="pager">' + (n > 1 ? '<a href="#/semana/' + (n - 1) + '"><small>← Semana ' + (n - 1) + '</small>' + esc(RUTA.SEMANAS[n - 2].t) + '</a>' : '<a href="#/"><small>← Ruta</small>Todas las semanas</a>') +
  (n < N ? '<a class="r" href="#/semana/' + (n + 1) + '"><small>Semana ' + (n + 1) + ' →</small>' + esc(RUTA.SEMANAS[n].t) + '</a>' : '<a class="r" href="#/"><small>Ruta →</small>Todas las semanas</a>') + '</nav>';
const planCards = i => {
  const w = RUTA.SEMANAS[i];
  return '<div class="plan"><div><h3>Lo que aprendes</h3><ul>' + w.tasks.map(t => '<li>' + esc(t) + '</li>').join('') + '</ul></div>' +
    '<div><h3>Miércoles (3 h)</h3><p>' + esc(w.wed) + '</p></div><div><h3>Inglés en el móvil</h3><p>' + esc(w.en) + '</p></div>' +
    '<div><h3>Recursos</h3><ul>' + (RUTA.RECURSOS_SEMANA[i] || []).map(k => '<li>' + lk(k) + '</li>').join('') + '</ul></div></div>';
};

/** HTML de un paso con casilla (igual que en el cuaderno original). */
const pasoHTML = (sem, id, m, t, sub, how) => '<li id="li-' + id + '"' + (P.pasos[id] ? ' class="ok"' : '') + '><label><input type="checkbox" data-id="' + id + '"' + (P.pasos[id] ? ' checked' : '') + '><span class="m">' + m + ' min</span><span><span class="t">' + fill(t, sem.R) + '</span>' + (sub ? '<span class="sub">' + fill(sub, sem.R) + '</span>' : '') + '</span></label>' + (how ? '<details class="how"><summary>Cómo hacerlo, paso a paso</summary><div>' + fill(how, sem.R) + '</div></details>' : '') + '</li>';
/** HTML del contenido de un día: apunte, pasos, ejercicios y móvil. */
function diaHTML(sem, d) {
  const pre = 's' + sem.num + ':' + d.id;
  return '<p class="goal">' + d.goal + '</p>' +
    (d.note ? '<div class="note">' + fill(d.note, sem.R) + '</div>' : '') +
    (d.steps.length ? '<h3>Pasos</h3><ul class="steps">' + d.steps.map((s, i) => pasoHTML(sem, pre + '-s' + i, s[0], s[1], s[2], s[3])).join('') + '</ul>' : '') +
    d.ex.map(e => '<div class="ex"><h3>' + e[0] + '</h3>' + fill(e[1], sem.R) + (e[3] ? '<details class="how"><summary>' + (e[4] || 'Cómo hacerlo, paso a paso') + '</summary><div>' + fill(e[3], sem.R) + '</div></details>' : '') + '<details><summary>Ver resultado esperado</summary><div>' + fill(e[2], sem.R) + '</div></details></div>').join('') +
    tarjetasHTML(sem, d) +
    (d.mob.length ? '<div class="mob"><h3>En el móvil</h3><ul class="steps">' + d.mob.map((s, i) => pasoHTML(sem, pre + '-m' + i, 5, s, '', '')).join('') + '</ul></div>' : '');
}
/* Tarjetas de repaso de cada clase (sem.tarjetas[dia] = {datos:[[p,r]…], en:[[en,es]…]}).
   El mismo formato de texto lo genera herramientas/anki.mjs para los archivos de la semana. */
const rutaTarjetas = sem => 'datos/semana-' + pad(sem.num) + '/anki/tarjetas_semana' + sem.num + '.txt';
function ankiTxt(sem, ids) {
  const limpia = x => String(x).replace(/[\t\r\n]+/g, ' ');
  const filas = ['#separator:tab', '#html:true', '#deck column:3', '#tags column:4', '#guid column:5'];
  ids.forEach(id => {
    const t = (sem.tarjetas || {})[id]; if (!t) return;
    [['datos', 'Datos', 'd'], ['en', 'English', 'e']].forEach(([k, mazo, l]) => (t[k] || []).forEach((c, i) =>
      filas.push([limpia(c[0]), limpia(c[1]), mazo, 'ruta s' + pad(sem.num) + ' s' + pad(sem.num) + '-' + id, 'ruta-s' + pad(sem.num) + '-' + id + '-' + l + (i + 1)].join('\t'))));
  });
  return filas.join('\n') + '\n';
}
function tarjetasHTML(sem, d) {
  const t = (sem.tarjetas || {})[d.id]; if (!t) return '';
  const col = (tit, cs) => '<div><h4>' + tit + '</h4>' + cs.map(c => '<details class="tarjeta"><summary>' + c[0] + '</summary><div>' + c[1] + '</div></details>').join('') + '</div>';
  return '<div class="tarjetas"><h3>Tarjetas de repaso de hoy</h3><p class="sub">5 de datos y 5 de inglés sobre esta clase, ya hechas. Intenta responder y pulsa para ver la respuesta. Para Anki: ' +
    '<button type="button" class="enlace" data-anki="' + sem.num + ':' + d.id + '">descargar las de hoy</button> o <a href="' + rutaTarjetas(sem) + '" download>las de toda la semana</a> (Archivo › Importar; no se duplican si importas las dos).</p>' +
    '<div class="tarj-cols">' + col('Datos', t.datos || []) + col('English', t.en || []) + '</div></div>';
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-anki]'); if (!b) return;
  const [n, id] = b.dataset.anki.split(':'), sem = cache[n];
  if (!sem) return;
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([ankiTxt(sem, [id])], { type: 'text/plain;charset=utf-8' }));
  a.download = 'tarjetas_semana' + n + '_' + id + '.txt'; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
});
/** Marca/desmarca pasos y llama a «despues» para refrescar contadores. */
function enlazarCasillas(raiz, despues) {
  raiz.addEventListener('change', e => {
    const t = e.target; if (!t.dataset || !t.dataset.id) return;
    if (t.checked) P.pasos[t.dataset.id] = 1; else delete P.pasos[t.dataset.id];
    const li = document.getElementById('li-' + t.dataset.id); if (li) li.classList.toggle('ok', t.checked);
    if (t.checked) registrarActividad();
    guardar(); despues(t.dataset.id, t.checked); premiar();
  });
}
/** Día que conviene abrir: hoy si la semana está en curso; si no, el primero sin terminar. */
function diaPorDefecto(sem) {
  const i = sem.num - 1;
  if (idxActual() === i) return sem.dias[(hoy().getDay() + 6) % 7].id;
  const d = sem.dias.find(x => pctDia(sem, x.id) < 1 && (x.steps.length || x.mob.length));
  return (d || sem.dias[0]).id;
}

async function paginaSemana(n) {
  if (!(n >= 1 && n <= N)) return noEncontrada();
  const w = RUTA.SEMANAS[n - 1], L = linea(w.l), i = n - 1, sem = await semanaDet(n);
  const chk = '<label class="check"><input type="checkbox" id="semana-hecha"' + (P.semanas[n] ? ' checked' : '') + '> Semana completada</label>';
  const cab = (pct, sub) => '<header class="band top"><div class="wrap">' + crumbs([['Ruta', '#/'], [L.name], ['Semana ' + n]]) +
    '<div class="head"><div><h1>Semana ' + n + ': ' + esc(sem ? sem.titulo : w.t) + '</h1><p class="meta-sem">' + rango(i) + ' · ' + esc(L.name.split(' · ')[1]) + (w.n ? ' · ' + esc(w.n) : '') + '</p>' + (w.h ? '<span class="hito">' + esc(w.h) + '</span>' : '') + '</div>' +
    '<div class="pct"><b id="pct">' + pct + '</b><span id="pctsub">' + sub + '</span></div></div>';

  if (!sem) {
    app.innerHTML = '<div class="pg-cuaderno" style="--g:' + HEX[w.l] + '">' + cab((P.semanas[n] ? 100 : 0) + '%', 'semana') +
      '<div class="notice"><b>El cuaderno día a día de esta semana aún no está escrito.</b> Mientras, aquí tienes el esquema.</div></div></header>' +
      '<section class="band alt"><div class="wrap"><h2>Plan de la semana</h2>' + planCards(i) + chk + pagerSemanas(n) + '</div></section></div>' + pie();
    enlazarCasillaSemana(n);
    return;
  }

  const D = sem.dias, its = tareas(sem), TOTAL = minutos(its), abrir = diaPorDefecto(sem);
  const plegable = (id, titulo, cuerpo, abierto) => '<details class="blq" id="' + id + '"' + (abierto ? ' open' : '') + '><summary><h2>' + titulo + '</h2></summary><div class="cuerpo">' + cuerpo + '</div></details>';
  app.innerHTML = '<div class="pg-cuaderno semana" style="--g:' + HEX[w.l] + '">' + cab('0%', '') +
`<div class="map"><div class="fig" id="fig"><svg id="line" role="img" aria-label="Línea de la semana con 7 días y su avance"></svg></div></div>
<div class="bars" id="bars"></div>
<div class="next" id="next"></div>
</div></header>
<section class="band"><div class="wrap">
${plegable('antes', 'Antes de empezar', '<p class="resumen">' + esc(sem.resumen) + '</p>' + fill(sem.antes, sem.R), false)}
<div id="days">${D.map((d, k) => '<details class="dia" id="' + d.id + '"' + (d.id === abrir ? ' open' : '') + '><summary><span class="dn"><b>' + esc(d.n) + ' ' + addDays(lunesDe(i), k).getDate() + '</b><span class="hi">' + esc(d.hito) + '</span></span><span class="dm"><span id="meta-' + d.id + '">' + esc(d.h) + '</span><span class="dp" id="dp-' + d.id + '"></span></span><span class="db" id="db-' + d.id + '"></span></summary><div class="cuerpo"><p class="focus-l"><a class="focus" href="#/semana/' + n + '/' + d.id + '">Abrir en modo foco →</a></p>' + diaHTML(sem, d) + '</div></details>').join('')}</div>
${sem.columnas ? plegable('columnas', 'Mapa de columnas', '<p>' + esc(sem.columnas.intro) + '</p><div class="scroll"><table class="cols"><thead><tr>' + sem.columnas.cabecera.map(h => '<th>' + esc(h) + '</th>').join('') + '</tr></thead><tbody>' + sem.columnas.filas.map(r => '<tr><td><b>' + r[0] + '</b></td><td><code>' + r[1] + '</code></td><td><code>' + esc(r[2]) + '</code></td><td>' + r[3] + '</td></tr>').join('') + '</tbody></table></div>', false) : ''}
${sem.chuleta ? plegable('chuleta', 'Chuleta de la semana', '<p>' + esc(sem.chuleta.intro) + '</p><div class="scroll"><table class="stack"><thead><tr>' + sem.chuleta.cabecera.map(h => '<th>' + esc(h) + '</th>').join('') + '</tr></thead><tbody>' + sem.chuleta.filas.map(r => '<tr><td><b>' + r[0] + '</b></td><td>' + r[1] + '</td><td>' + r[2] + '</td><td><code>' + r[3] + '</code></td></tr>').join('') + '</tbody></table></div>', false) : ''}
${plegable('archivos', 'Archivos y entrega', '<div class="files">' + sem.archivos.map(a => '<div><a href="' + esc(a[1]) + '" download><b>' + esc(a[0]) + '</b></a><br>' + esc(a[2]) + '</div>').join('') + '</div><h3 style="margin-top:18px">La semana está hecha si…</h3><ul>' + sem.entregables.map(e => '<li>' + esc(e) + '</li>').join('') + '</ul>', false)}
${chk}
<button class="reset" id="reset" type="button">Reiniciar el progreso de la semana</button>
${pagerSemanas(n)}
</div></section></div>` + pie();

  const svg = document.getElementById('line'), box = document.getElementById('fig');
  const draw = () => {
    const W = box.clientWidth, H = box.clientHeight, mx = 44, y = H * 0.52, nd = D.length, step = (W - 2 * mx) / (nd - 1), X = k => mx + k * step;
    let done = 0; for (let k = 0; k < nd; k++) { const p = pctDia(sem, D[k].id); if (p >= 1) done = k; else { done = k - 1 + p; break; } }
    let s = '<line x1="' + X(0) + '" y1="' + y + '" x2="' + X(nd - 1) + '" y2="' + y + '" stroke="var(--rule)" stroke-width="10" stroke-linecap="round"/>';
    if (done > 0) s += '<line x1="' + X(0) + '" y1="' + y + '" x2="' + X(Math.max(0, done)) + '" y2="' + y + '" stroke="var(--g)" stroke-width="10" stroke-linecap="round"/>';
    D.forEach((d, k) => {
      const p = pctDia(sem, d.id), x = X(k), full = p >= 1, ty = k % 2 ? y - 48 : y - 26;
      s += '<a href="#' + d.id + '" aria-label="' + esc(d.n) + '"><text x="' + x + '" y="' + ty + '" text-anchor="middle" font-size="14" font-weight="800" fill="var(--ink)">' + esc(d.hito) + '</text>' +
        '<circle cx="' + x + '" cy="' + y + '" r="12" fill="' + (full ? 'var(--g)' : 'var(--bg)') + '" stroke="' + (full ? 'var(--g)' : p > 0 ? 'var(--a)' : 'var(--k)') + '" stroke-width="4"/>' +
        '<text x="' + x + '" y="' + (y + 34) + '" text-anchor="middle" font-size="14" font-weight="700" fill="var(--ink)">' + d.n.slice(0, 3) + ' ' + addDays(lunesDe(i), k).getDate() + '</text>' +
        '<text x="' + x + '" y="' + (y + 54) + '" text-anchor="middle" font-size="13" fill="var(--mute)">' + Math.round(p * 100) + '%</text></a>';
    });
    svg.innerHTML = s;
  };
  const update = () => {
    const dn = minutos(hechos(its)), pw = pctSemana(n);
    document.getElementById('pct').textContent = Math.round(pw * 100) + '%';
    document.getElementById('pctsub').textContent = dn + ' de ' + TOTAL + ' min';
    document.getElementById('bars').innerHTML = D.map(d => { const p = Math.round(pctDia(sem, d.id) * 100); return '<a href="#' + d.id + '">' + d.n.slice(0, 3) + ' · ' + p + '%<i><s style="width:' + p + '%"></s></i></a>'; }).join('');
    D.forEach(d => { const p = pctDia(sem, d.id), e = document.getElementById('dp-' + d.id); if (e) { e.textContent = (d.steps.length || d.mob.length) ? (p >= 1 ? '✓' : Math.round(p * 100) + '%') : ''; document.getElementById('db-' + d.id).innerHTML = pbar(p); document.getElementById(d.id).classList.toggle('ok', p >= 1); } });
    const nx = siguientePaso(sem);
    document.getElementById('next').innerHTML = nx ? '<b>Siguiente paso</b><a href="#li-' + nx.id + '">' + esc(nx.diaObj.n) + ': ' + esc(txt(fill(nx.t, sem.R))) + '</a> · ' + nx.m + ' min'
      : '<b>Semana completada</b>Enhorabuena. Marca la semana como completada abajo y descansa.';
    draw();
  };
  alRedimensionar(box, draw);
  enlazarCasillas(document.getElementById('days'), update);
  enlazarCasillaSemana(n, update);
  document.getElementById('reset').addEventListener('click', () => {
    if (!confirmar('¿Borrar todas las casillas de la semana ' + n + '?')) return;
    its.forEach(t => delete P.pasos[t.id]); delete P.semanas[n]; guardar();
    document.querySelectorAll('#days .steps input').forEach(x => { x.checked = false; x.closest('li').classList.remove('ok'); });
    document.getElementById('semana-hecha').checked = false; update();
  });
  update();
}

function enlazarCasillaSemana(n, despues) {
  const c = document.getElementById('semana-hecha');
  c.addEventListener('change', () => {
    if (c.checked) { P.semanas[n] = 1; toast('Semana ' + n + ' completada. ¡Bien hecho!'); } else delete P.semanas[n];
    guardar();
    if (despues) despues(); else document.getElementById('pct').textContent = (c.checked ? 100 : 0) + '%';
  });
}

/* ---------------- día en modo foco ---------------- */
async function paginaDia(n, diaId) {
  const sem = await semanaDet(n);
  if (!sem) return paginaSemana(n);
  const k = sem.dias.findIndex(d => d.id === diaId);
  if (k < 0) return paginaSemana(n);
  const d = sem.dias[k], w = RUTA.SEMANAS[n - 1], L = linea(w.l);
  const prev = sem.dias[k - 1], next = sem.dias[k + 1];
  const its = tareas(sem).filter(t => t.dia === d.id), tot = minutos(its);
  const tabs = () => sem.dias.map((x, j) => { const p = pctDia(sem, x.id); return '<a href="#/semana/' + n + '/' + x.id + '"' + (j === k ? ' aria-current="page"' : '') + (p >= 1 ? ' class="done"' : '') + '>' + x.n.slice(0, 3) + ' ' + addDays(lunesDe(n - 1), j).getDate() + '<small>' + (p >= 1 ? '✓' : Math.round(p * 100) + '%') + '</small></a>'; }).join('') + '<a class="all" href="#/semana/' + n + '">Semana<small>entera</small></a>';
  const sig = next ? '#/semana/' + n + '/' + next.id : (n < N ? '#/semana/' + (n + 1) : '#/');
  app.innerHTML = '<div class="pg-cuaderno foco" style="--g:' + HEX[w.l] + '"><nav class="daytabs" aria-label="Días de la semana ' + n + '" id="tabs">' + tabs() + '</nav>' +
    '<section class="band top day" id="' + d.id + '"><div class="wrap">' + crumbs([['Ruta', '#/'], ['Semana ' + n + ' · ' + (L.name.split(' · ')[1] || L.name), '#/semana/' + n], [d.n]]) +
    '<div class="dh"><h1>' + esc(d.n) + ' ' + fmt(addDays(lunesDe(n - 1), k)) + '</h1><span class="meta">' + esc(d.h) + '</span></div><span class="hito">Hito: ' + esc(d.hito) + '</span>' + diaHTML(sem, d) +
    '<div id="fin-dia"></div><nav class="pager">' +
    (prev ? '<a href="#/semana/' + n + '/' + prev.id + '"><small>← ' + esc(prev.n) + '</small>' + esc(prev.hito) + '</a>' : '<a href="#/semana/' + n + '#antes"><small>← Semana ' + n + '</small>Antes de empezar</a>') +
    (next ? '<a class="r" href="#/semana/' + n + '/' + next.id + '"><small>' + esc(next.n) + ' →</small>' + esc(next.hito) + '</a>' : '<a class="r" href="#/semana/' + n + '#archivos"><small>Semana ' + n + ' →</small>Archivos y entrega</a>') +
    '</nav></div></section>' +
    (tot ? '<div class="barra-hoy" id="barra"><div class="bh-info"><b id="bh-t"></b>' + pbar(0) + '</div><button class="btn" id="hecho" type="button">Hecho, siguiente</button></div>' : '') + '</div>' + pie();

  /** Paso actual = primer paso sin marcar; se resalta y se abre su «Cómo hacerlo». */
  const actual = () => its.find(t => !P.pasos[t.id]);
  const marcarActual = (desplazarA) => {
    app.querySelectorAll('.steps li.actual').forEach(li => li.classList.remove('actual'));
    const a = actual(); if (!a) return;
    const li = document.getElementById('li-' + a.id); if (!li) return;
    li.classList.add('actual');
    if (desplazarA) { const h = li.querySelector('details.how'); if (h) h.open = true; li.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
  };
  const actualizar = () => {
    const dn = minutos(hechos(its)), fin = tot && dn === tot;
    document.getElementById('fin-dia').innerHTML = fin ? '<div class="celebrate">Día completado. ' + (next ? 'Siguiente: ' + esc(next.n) + ', «' + esc(next.hito) + '».' : 'Semana terminada.') + '</div>' : '';
    document.getElementById('tabs').innerHTML = tabs();
    if (tot) {
      const rc = racha(); document.getElementById('bh-t').textContent = dn + ' de ' + tot + ' min' + (rc ? ' · 🔥 ' + rc : '');
      document.querySelector('#barra .pbar s').style.width = Math.round(dn / tot * 100) + '%';
      const b = document.getElementById('hecho'); b.textContent = fin ? (next ? 'Ir a ' + next.n.toLowerCase() + ' →' : 'Ver la semana →') : 'Hecho, siguiente';
    }
    marcarActual(false);
  };
  enlazarCasillas(app.querySelector('section.day'), actualizar);
  if (tot) document.getElementById('hecho').addEventListener('click', () => {
    const a = actual();
    if (!a) { location.hash = next ? sig : '#/semana/' + n + '#archivos'; return; }
    P.pasos[a.id] = 1; registrarActividad(); guardar(); setTimeout(premiar, 50);
    const inp = app.querySelector('input[data-id="' + a.id + '"]'); if (inp) inp.checked = true;
    document.getElementById('li-' + a.id).classList.add('ok');
    actualizar(); marcarActual(true);
  });
  actualizar();
}

/** #/hoy → el día de hoy de la semana en curso (o la semana, si no tiene cuaderno). */
async function irAHoy() {
  const cur = idxActual();
  if (cur < 0) return location.replace('#/semana/1/lun');
  if (cur >= N) return location.replace('#/');
  const n = cur + 1, dow = (hoy().getDay() + 6) % 7, sem = await semanaDet(n);
  location.replace(sem && sem.dias[dow] ? '#/semana/' + n + '/' + sem.dias[dow].id : '#/semana/' + n);
}

/* =====================================================================
   AJUSTES · diseño del plan
   ===================================================================== */
function paginaAjustes() {
  app.innerHTML = `<div class="pg-plan">
<header class="band top"><div class="wrap">${crumbs([['Ruta', '#/'], ['Ajustes']])}
<h1>Ajustes</h1>
<div class="cols" style="margin-top:16px">
<div><h2>Tu fecha de inicio</h2><p>Las fechas de cada semana y la «semana actual» se calculan desde aquí. Si sigues esta ruta empezando otro día, pon el lunes en que empiezas.</p>
<div class="field"><label for="f-inicio"><b>Lunes de la semana 1</b></label><input type="date" id="f-inicio" value="${esc(P.inicio)}"></div></div>
<div><h2>Apariencia</h2><p>Por defecto sigue el modo claro u oscuro de tu dispositivo.</p>
<div class="field"><label for="f-tema"><b>Tema</b></label><select id="f-tema">
<option value="auto"${P.tema === 'auto' ? ' selected' : ''}>Automático (el del sistema)</option>
<option value="light"${P.tema === 'light' ? ' selected' : ''}>Claro</option>
<option value="dark"${P.tema === 'dark' ? ' selected' : ''}>Oscuro</option></select></div></div>
</div></div></header>
<section class="band alt" id="cuenta"><div class="wrap">
<h2>Tu cuenta</h2>
${cuentaHTML()}
</div></section>
<section class="band"><div class="wrap">
<h2>Copia de tu progreso</h2>
<p>${NUBE.sesion() ? 'Tu progreso ya se guarda en tu cuenta. Si además quieres una copia en un archivo, expórtala aquí.' : 'Sin cuenta, el progreso se guarda solo en este navegador. Para pasarlo a otro dispositivo sin cuenta, expórtalo en un archivo e impórtalo allí.'}</p>
<div class="btns"><button class="btn" id="exportar" type="button">Exportar progreso</button>
<label class="btn ghost" for="importar">Importar progreso<input type="file" id="importar" accept="application/json,.json" hidden></label>
<button class="btn ghost" id="borrar" type="button">Borrar todo el progreso</button></div>
</div></section>
<section class="band alt"><div class="wrap cols">
<div><h2>Úsala como una app en el móvil</h2><ul class="k"><li><b>Android (Chrome):</b> menú ⋮ › «Añadir a pantalla de inicio» o «Instalar aplicación».</li><li><b>iPhone (Safari):</b> botón Compartir › «Añadir a pantalla de inicio».</li></ul><p>Se abre directamente en lo que toca hoy y funciona sin conexión con lo último que hayas visto.</p></div>
<div><h2>¿Quieres seguir esta ruta?</h2><p>Es gratuita y abierta. Pon tu fecha de inicio y empieza por la semana 1. Para tener tu propia copia y adaptarla, haz un fork del repositorio en GitHub: el calendario está en <code>contenido/ruta.js</code> y cada cuaderno en <code>contenido/semanas/</code>.</p></div>
</div></section></div>` + pie();

  enlazarCuenta();
  document.getElementById('f-inicio').addEventListener('change', e => {
    const v = e.target.value; if (!v) return;
    let d = parseISO(v); const dow = (d.getDay() + 6) % 7;
    if (dow) d = addDays(d, -dow);
    P.inicio = toISO(d); e.target.value = P.inicio; guardar(); toast(dow ? 'Ajustado al lunes ' + fmt(d) : 'Fecha de inicio guardada');
  });
  document.getElementById('f-tema').addEventListener('change', e => {
    P.tema = e.target.value; guardar();
    if (P.tema === 'auto') delete document.documentElement.dataset.theme; else document.documentElement.dataset.theme = P.tema;
  });
  document.getElementById('exportar').addEventListener('click', () => {
    const blob = new Blob([JSON.stringify({ app: 'ruta-analista', version: 1, fecha: new Date().toISOString(), ...P }, null, 2)], { type: 'application/json' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'progreso-ruta-' + toISO(new Date()) + '.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  });
  document.getElementById('importar').addEventListener('change', async e => {
    const f = e.target.files[0]; if (!f) return;
    try {
      const d = JSON.parse(await f.text());
      if (d.app !== 'ruta-analista') throw new Error('formato');
      P = normalizar(d, P);
      guardar(); toast('Progreso importado'); paginaAjustes();
    } catch (err) { toast('Ese archivo no es un progreso exportado de esta web'); }
  });
  document.getElementById('borrar').addEventListener('click', () => {
    if (!confirmar('¿Borrar todo tu progreso de la ruta? No se puede deshacer (exporta antes si quieres una copia).')) return;
    P = normalizar({ inicio: P.inicio, tema: P.tema }); guardar(); toast('Progreso borrado');
  });
}

let claveNueva = false; // true al volver del enlace de «He olvidado mi contraseña»
function cuentaHTML() {
  const s = NUBE.sesion();
  if (s) return `<p>Has entrado como <b>${esc(s.email)}</b>. Tu progreso se guarda en tu cuenta y se ve igual en el PC, el móvil y la app: entra con el mismo correo en cada uno.</p>
<p class="mute" id="nube-estado" role="status"></p>
<div class="btns"><button class="btn" id="nube-sinc" type="button">Sincronizar ahora</button><button class="btn ghost" id="nube-salir" type="button">Cerrar sesión</button></div>
<details class="cuenta-clave" id="cambiar-clave"${claveNueva ? ' open' : ''}><summary><b>${claveNueva ? 'Pon tu contraseña nueva' : 'Cambiar contraseña'}</b></summary>
<form class="cuenta" id="f-clave" autocomplete="on">
${claveNueva ? '<p>Has entrado con el enlace del correo. Elige una contraseña nueva para la próxima vez.</p>' : ''}
<input type="email" autocomplete="username" value="${esc(s.email)}" hidden>
<div class="field"><label for="f-pass-nueva"><b>Contraseña nueva</b> <span class="mute">(mínimo 6 caracteres)</span></label><input type="password" id="f-pass-nueva" autocomplete="new-password" minlength="6" required></div>
<div class="btns"><button class="btn" type="submit">Guardar contraseña</button></div>
<p class="mute" id="clave-estado" role="status"></p></form></details>`;
  return `<p>Crea una cuenta gratis (solo correo y contraseña) y tu progreso se guardará en la nube: lo verás igual en el PC, el móvil y la app, sin depender del navegador. Lo que ya hayas marcado aquí se conserva.</p>
<form class="cuenta" id="f-cuenta" autocomplete="on">
<div class="field"><label for="f-email"><b>Correo</b></label><input type="email" id="f-email" autocomplete="username" required></div>
<div class="field"><label for="f-pass"><b>Contraseña</b> <span class="mute">(mínimo 6 caracteres)</span></label><input type="password" id="f-pass" autocomplete="current-password" minlength="6" required></div>
<div class="btns"><button class="btn" type="submit" value="entrar">Entrar</button><button class="btn ghost" type="submit" value="crear">Crear cuenta</button></div>
<p><button class="btn ghost" id="olvido" type="button">He olvidado mi contraseña</button></p>
<p class="mute" id="nube-estado" role="status"></p></form>`;
}
function enlazarCuenta() {
  pintarNube();
  const f = document.getElementById('f-cuenta');
  if (!f) {
    document.getElementById('nube-sinc').addEventListener('click', () => sincronizar());
    document.getElementById('nube-salir').addEventListener('click', () => {
      NUBE.salir(); nube.estado = ''; nube.ultima = 0; pintarNube();
      claveNueva = false;
      toast('Sesión cerrada. Tu progreso sigue guardado en este dispositivo y en tu cuenta.'); paginaAjustes();
    });
    const fc = document.getElementById('f-clave');
    if (claveNueva) { document.getElementById('cambiar-clave').scrollIntoView({ block: 'center' }); fc.querySelector('#f-pass-nueva').focus(); }
    fc.addEventListener('submit', async e => {
      e.preventDefault();
      const st = document.getElementById('clave-estado'), b = fc.querySelector('button');
      b.disabled = true; st.textContent = 'Guardando…';
      try {
        await NUBE.cambiarPassword(fc.querySelector('#f-pass-nueva').value);
        claveNueva = false; paginaAjustes(); toast('Contraseña cambiada. Úsala la próxima vez que entres.');
      } catch (err) { st.textContent = err.message; b.disabled = false; }
    });
    return;
  }
  document.getElementById('olvido').addEventListener('click', async e => {
    const b = e.currentTarget, campo = f.querySelector('#f-email'), email = campo.value.trim();
    const st = document.getElementById('nube-estado');
    if (!email || !campo.checkValidity()) { st.textContent = 'Escribe arriba tu correo y vuelve a pulsar «He olvidado mi contraseña».'; campo.focus(); return; }
    b.disabled = true; st.textContent = 'Enviando…';
    try {
      await NUBE.recuperar(email);
      st.textContent = 'Si hay una cuenta con ' + email + ', te hemos enviado un correo. Abre el enlace (mira también en spam) y podrás poner una contraseña nueva.';
    } catch (err) { st.textContent = err.message; }
    b.disabled = false;
  });
  f.addEventListener('submit', async e => {
    e.preventDefault();
    const crear = e.submitter && e.submitter.value === 'crear';
    const email = f.querySelector('#f-email').value.trim(), pass = f.querySelector('#f-pass').value;
    const st = document.getElementById('nube-estado'), bs = f.querySelectorAll('button');
    bs.forEach(b => { b.disabled = true; }); st.textContent = crear ? 'Creando tu cuenta…' : 'Entrando…';
    try {
      const s = crear ? await NUBE.registrar(email, pass) : await NUBE.entrar(email, pass);
      if (!s) { st.textContent = 'Te hemos enviado un correo a ' + email + '. Abre el enlace para confirmarlo y después vuelve aquí y pulsa «Entrar».'; bs.forEach(b => { b.disabled = false; }); return; }
      paginaAjustes(); toast(crear ? 'Cuenta creada. Tu progreso ya está en la nube.' : 'Has entrado. Juntando tu progreso…');
      await sincronizar(true);
    } catch (err) { st.textContent = err.message; bs.forEach(b => { b.disabled = false; }); }
  });
}

function noEncontrada() {
  app.innerHTML = '<div class="pg-plan"><header class="band top"><div class="wrap"><h1>No encuentro esa página</h1><p><a href="#/">Volver a la ruta</a></p></div></header></div>';
}

/* ---------------- router ---------------- */
/** Va a una sección; si está dentro de un desplegable cerrado (día, chuleta…), lo abre antes. */
function desplazar(id) {
  const el = document.getElementById(id); if (!el) return false;
  for (let d = el; d; d = d.parentElement) if (d.tagName === 'DETAILS') d.open = true;
  el.scrollIntoView({ block: 'start' }); return true;
}
let pendiente = null; // sección a la que ir tras cambiar de página (p. ej. «#/semana/1#antes»)

async function render(quieto = false) {
  const y = window.scrollY;
  let h = location.hash.replace(/^#\/?/, '');
  const hi = h.indexOf('#'); if (hi >= 0) { pendiente = h.slice(hi + 1); h = h.slice(0, hi); }
  const [r, a, b] = h.split('/');
  const seccion = !r ? 'inicio' : r === 'semana' && b ? 'hoy' : r;
  document.querySelectorAll('[data-nav]').forEach(x => { if (x.dataset.nav === seccion) x.setAttribute('aria-current', 'page'); else x.removeAttribute('aria-current'); });
  observadores.forEach(o => o.disconnect()); observadores = [];
  try {
    if (!r) await paginaInicio();
    else if (r === 'hoy') return irAHoy();
    else if (r === 'semana' && b) await paginaDia(+a, b);
    else if (r === 'semana' && !a) return location.replace('#/semana/' + Math.max(1, Math.min(N, idxActual() + 1)));
    else if (r === 'semana') await paginaSemana(+a);
    else if (r === 'guia') paginaGuia(a);
    else if (r === 'recursos') return location.replace('#/guia/recursos');
    else if (r === 'ajustes') paginaAjustes();
    else noEncontrada();
  } catch (err) {
    console.error(err);
    app.innerHTML = '<div class="pg-plan"><header class="band top"><div class="wrap"><h1>Algo ha fallado al cargar</h1><p>' + esc(err.message) + '</p><p><a href="#/">Volver a la ruta</a></p></div></header></div>';
  }
  const t = app.querySelector('h1'); document.title = (t ? t.textContent + ' · ' : '') + 'Ruta de analista de datos';
  if (quieto) window.scrollTo(0, y);
  else if (!(pendiente && desplazar(pendiente))) window.scrollTo(0, 0);
  pendiente = null;
}

// Enlaces internos tipo href="#columnas": van a esa sección; si no está en la página, a la de la semana.
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]');
  if (!a) return;
  const href = a.getAttribute('href');
  if (href.startsWith('#/')) return;
  e.preventDefault();
  const id = href.slice(1);
  if (desplazar(id)) return;
  const m = location.hash.match(/^#\/semana\/(\d+)/);
  if (m) location.hash = '#/semana/' + m[1] + '#' + id;
});

window.addEventListener('hashchange', () => render());
const vieneDelCorreo = NUBE.sesionDesdeURL();
if (vieneDelCorreo === 'recuperar') { claveNueva = true; history.replaceState(null, '', location.pathname + location.search + '#/ajustes#cambiar-clave'); }
render();
if (vieneDelCorreo === 'error') toast('Ese enlace ha caducado o ya se usó. Pide otro con «He olvidado mi contraseña».');
// Con cuenta: al abrir, al volver a la pestaña/app y al recuperar la conexión, trae o sube lo último.
if (NUBE.sesion()) {
  sincronizar(vieneDelCorreo === true || vieneDelCorreo === 'recuperar');
  if (vieneDelCorreo === true) toast('Correo confirmado. Ya tienes cuenta y tu progreso se sincroniza.');
  if (claveNueva) toast('Has entrado. Ahora pon tu contraseña nueva.');
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') sincronizar(); });
window.addEventListener('online', () => sincronizar());

if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
