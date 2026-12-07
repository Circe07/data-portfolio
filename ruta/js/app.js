// Ruta de analista de datos · aplicación sin backend ni build.
// Rutas (hash): #/  ·  #/hoy  ·  #/semana/N  ·  #/semana/N/dia  ·  #/recursos  ·  #/ajustes
// El progreso se guarda en localStorage (solo en este navegador). En Ajustes se exporta/importa.
// Diseño: la portada usa el del plan general (.pg-plan) y las semanas el del cuaderno (.pg-cuaderno).
import * as RUTA from '../contenido/ruta.js';
import * as PORTADA from '../contenido/portada.js';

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
  return { inicio: p.inicio || RUTA.INICIO_POR_DEFECTO, pasos: p.pasos || {}, semanas: p.semanas || {}, tema: p.tema || 'auto' };
}
let P = cargar();
const guardar = () => { try { localStorage.setItem(KEY, JSON.stringify(P)); } catch (e) { toast('No se ha podido guardar el progreso en este navegador'); } };
const inicio = () => parseISO(P.inicio);
const lunesDe = i => addDays(inicio(), 7 * i); // i: índice 0
const hoy = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
/** Índice (0..) de la semana en curso. Negativo si aún no ha empezado. */
const idxActual = () => Math.floor((hoy() - inicio()) / 864e5 / 7);
const rango = i => fmt(lunesDe(i)) + ' – ' + fmt(addDays(lunesDe(i), 6));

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

/* =====================================================================
   PORTADA · diseño del plan general
   ===================================================================== */
async function paginaInicio() {
  await Promise.all(RUTA.SEMANAS_DETALLADAS.map(semanaDet));
  app.innerHTML = '<div class="pg-plan">' + PORTADA.HTML + '</div>' + pie();
  const $ = id => document.getElementById(id);
  const cur = idxActual(), curN = Math.max(1, Math.min(N, cur + 1));

  $('legend').innerHTML = RUTA.LINEAS.map(l => '<span><i style="background:' + C[l.id] + '"></i>' + esc(l.name) + '</span>').join('') +
    '<span><i style="background:transparent;border:3px solid var(--k);width:14px;height:14px;border-radius:50%"></i>Hito</span><span><i style="background:transparent;border:3px solid var(--a);width:14px;height:14px;border-radius:50%"></i>Semana actual</span>';
  if (cur < 0) { const d = Math.round((inicio() - hoy()) / 864e5); $('now').textContent = 'Empiezas ' + (d === 1 ? 'mañana' : 'en ' + d + ' días') + ', el lunes ' + fmt(inicio()) + '. Primera tarea: crear tu repo de portfolio en GitHub.'; }
  else if (cur < N) $('now').textContent = 'Esta semana: S' + (cur + 1) + ' · ' + RUTA.SEMANAS[cur].t + '.';
  else $('now').textContent = 'Ruta terminada. Mantén un ejercicio de SQL al día mientras buscas.';

  const sem = cache[curN]; let nx;
  if (sem) { const s = siguientePaso(sem); nx = s ? '<b>Siguiente paso</b><a href="#/semana/' + curN + '/' + s.dia + '">' + esc(s.diaObj.n) + ': ' + esc(txt(fill(s.t, sem.R))) + '</a> · ' + s.m + ' min' : '<b>Semana ' + curN + ' completada</b>Enhorabuena. Descansa o adelanta la siguiente.'; }
  else nx = '<b>Esta semana</b>' + esc(RUTA.SEMANAS[curN - 1].tasks[0]) + ' · <a href="#/semana/' + curN + '">ver el plan</a>';
  $('hero-next').innerHTML = '<div class="big">' + Math.round(pctRuta() * 100) + '%<small>de la ruta</small></div><div class="nx">' + nx + '</div>' +
    '<div class="btns"><a class="btn" href="#/hoy">Ir a lo de hoy</a><a class="btn ghost" href="#/semana/' + curN + '">Abrir la semana ' + curN + '</a></div>';

  const box = $('fig'), svg = $('metro');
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
  // en pantallas estrechas, el plano se desplaza solo hasta la semana actual
  const map = box.parentElement;
  if (map.scrollWidth > map.clientWidth) map.scrollLeft = Math.max(0, (box.clientWidth - 72) / (N - 1) * Math.max(0, cur) - map.clientWidth / 3);

  $('days').innerHTML = PORTADA.RESUMEN_S1.map((x, k) => '<div class="day ' + x.c + '"><h3><a href="#/semana/1/' + cache[1].dias[k].id + '">' + esc(x.d) + ' dic</a><span>' + esc(x.h) + '</span></h3>' +
    x.b.map(y => '<div class="blk"><b class="t">' + esc(y[0]) + '</b><span>' + esc(y[1]) + '</span></div>').join('') +
    (x.r.length ? '<div class="res"><b>Recursos:</b> ' + x.r.map(lk).join(' · ') + '</div>' : '') + (x.m ? '<div class="mob"><b>Móvil:</b> ' + esc(x.m) + '</div>' : '') +
    (x.d.startsWith('Viernes') ? '<ol style="margin:10px 0 0;padding-left:20px;font-size:14px">' + PORTADA.RETO_S1.map(q => '<li>' + esc(q) + '</li>').join('') + '</ol>' : '') + '</div>').join('');

  let html = '', last = '';
  RUTA.SEMANAS.forEach((w, i) => {
    const n = i + 1, p = pctSemana(n), det = detallada(n);
    if (w.l !== last) { if (last) html += '</div>'; html += '<div class="phase"><h3><i style="background:' + C[w.l] + '"></i>' + esc(linea(w.l).name) + '</h3>'; last = w.l; }
    html += '<article class="wk' + (i === cur ? ' cur' : '') + (p >= 1 ? ' done' : '') + '" id="s' + n + '" style="--c:' + C[w.l] + '"><div class="when"><a href="#/semana/' + n + '"><b>S' + n + '</b><span>' + rango(i) + '</span></a></div><div>' +
      '<h3 class="ttl"><a href="#/semana/' + n + '">' + esc(w.t) + '</a></h3>' + (w.n ? '<span class="tag">' + esc(w.n) + '</span>' : '') +
      '<ul>' + w.tasks.map(t => '<li>' + esc(t) + '</li>').join('') + '<li><b>Miércoles (3 h):</b> ' + esc(w.wed) + '</li><li class="en"><b>Inglés (móvil, en el trabajo):</b> ' + esc(w.en) + '</li></ul>' +
      '<div class="res"><b>Recursos:</b> ' + (RUTA.RECURSOS_SEMANA[i] || []).map(lk).join(' · ') + '</div>' + (w.h ? '<span class="hito">' + esc(w.h) + '</span>' : '') +
      '<div class="open"><a class="btn' + (det ? '' : ' ghost') + '" href="#/semana/' + n + '">' + (det ? 'Abrir el cuaderno' : 'Ver el esquema') + ' →</a>' +
      (i === cur ? '<span class="tag cur">Esta semana</span>' : '') + (det ? pbar(p) + '<span class="pct">' + Math.round(p * 100) + '%</span>' : '') + '</div>' +
      '<label class="chk"><input type="checkbox" data-i="' + n + '"' + (P.semanas[n] ? ' checked' : '') + '>Semana completada</label></div></article>';
  });
  $('weeks').innerHTML = html + '</div>';
  $('weeks').addEventListener('change', e => {
    const n = +e.target.dataset.i; if (!n) return;
    if (e.target.checked) { P.semanas[n] = 1; toast('Semana ' + n + ' completada. ¡Bien hecho!'); } else delete P.semanas[n];
    guardar(); const y = scrollY; paginaInicio().then(() => scrollTo(0, y));
  });

  $('cards').innerHTML = RUTA.PROYECTOS.map((p, i) => '<div class="card" style="--c:' + C[p.c] + '"><small>Proyecto ' + (i + 1) + ' · ' + esc(p.w) + '</small><h3>' + esc(p.t) + '</h3><p>' + esc(p.d) + '</p><small>' + esc(p.s) + '</small></div>').join('');
  $('lib').innerHTML = RUTA.BIBLIOTECA.map(x => '<div class="card" style="--c:' + C[x[0]] + '"><h3>' + esc(x[1]) + '</h3><ul class="k" style="font-size:15px">' + x[2].map(k => '<li>' + lk(k) + '</li>').join('') + '</ul></div>').join('');
  const pct = v => ((v - 20) / 30 * 100).toFixed(1);
  $('sal').innerHTML = PORTADA.SAL.map(s => '<div class="row"><span>' + esc(s.n) + '</span><div class="track"><div class="bar' + (s.h ? ' hi' : '') + '" style="left:' + pct(s.lo) + '%;width:' + (pct(s.hi) - pct(s.lo)) + '%"></div><div class="goal" style="left:' + pct(25) + '%"></div></div><span class="v">' + s.lo + '–' + s.hi + 'k</span></div>').join('');
}
const hitoCorto = h => (h.split(' · ')[1] || h).replace('Primer dashboard en GitHub', 'Primer dashboard').replace('60 ejercicios SQL y proyecto 2 publicado', 'SQL dominado').replace('Dashboard Power BI y mitad del camino', 'Mitad del camino').replace('4 proyectos y CV listo', 'CV listo').replace('Portfolio completo', 'Portfolio').replace('Listo para entrevistas', 'A entrevistas');

/* =====================================================================
   SEMANA · diseño del cuaderno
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
  return '<span class="hito">Hito: ' + esc(d.hito) + '</span><p class="goal">' + d.goal + '</p>' +
    (d.note ? '<div class="note">' + fill(d.note, sem.R) + '</div>' : '') +
    (d.steps.length ? '<h3>Pasos</h3><ul class="steps">' + d.steps.map((s, i) => pasoHTML(sem, pre + '-s' + i, s[0], s[1], s[2], s[3])).join('') + '</ul>' : '') +
    d.ex.map(e => '<div class="ex"><h3>' + e[0] + '</h3>' + fill(e[1], sem.R) + (e[3] ? '<details class="how"><summary>' + (e[4] || 'Cómo hacerlo, paso a paso') + '</summary><div>' + fill(e[3], sem.R) + '</div></details>' : '') + '<details><summary>Ver resultado esperado</summary><div>' + fill(e[2], sem.R) + '</div></details></div>').join('') +
    (d.mob.length ? '<div class="mob"><h3>En el móvil</h3><ul class="steps">' + d.mob.map((s, i) => pasoHTML(sem, pre + '-m' + i, 5, s, '', '')).join('') + '</ul></div>' : '');
}
/** Marca/desmarca pasos y llama a «despues» para refrescar contadores. */
function enlazarCasillas(raiz, despues) {
  raiz.addEventListener('change', e => {
    const t = e.target; if (!t.dataset || !t.dataset.id) return;
    if (t.checked) P.pasos[t.dataset.id] = 1; else delete P.pasos[t.dataset.id];
    const li = document.getElementById('li-' + t.dataset.id); if (li) li.classList.toggle('ok', t.checked);
    guardar(); despues();
  });
}

async function paginaSemana(n) {
  if (!(n >= 1 && n <= N)) return noEncontrada();
  const w = RUTA.SEMANAS[n - 1], L = linea(w.l), i = n - 1, sem = await semanaDet(n);
  const chk = '<label class="check"><input type="checkbox" id="semana-hecha"' + (P.semanas[n] ? ' checked' : '') + '> Semana completada</label>';

  if (!sem) {
    app.innerHTML = '<div class="pg-cuaderno" style="--g:' + HEX[w.l] + '">' +
      '<header class="band top"><div class="wrap">' + crumbs([['Ruta', '#/'], [L.name], ['Semana ' + n]]) +
      '<div class="head"><div><h1>Semana ' + n + ': ' + esc(w.t) + '</h1><p>' + rango(i) + ' · ' + esc(L.name) + '.' + (w.n ? ' ' + esc(w.n) + '.' : '') + '</p>' + (w.h ? '<span class="hito">' + esc(w.h) + '</span>' : '') + '</div>' +
      '<div class="pct"><b>' + (P.semanas[n] ? 100 : 0) + '%</b><span>semana</span></div></div>' +
      '<div class="notice"><b>El cuaderno día a día de esta semana aún no está escrito.</b> Se publica antes de que llegues, con el mismo formato que la semana 1. Mientras, aquí tienes el esquema.</div></div></header>' +
      '<section class="band alt"><div class="wrap"><h2>Plan de la semana</h2>' + planCards(i) + chk + pagerSemanas(n) + '</div></section></div>' + pie();
    enlazarCasillaSemana(n);
    return;
  }

  const D = sem.dias, its = tareas(sem), TOTAL = minutos(its);
  app.innerHTML = '<div class="pg-cuaderno" style="--g:' + HEX[w.l] + '">' +
`<header class="band top"><div class="wrap">
${crumbs([['Ruta', '#/'], [L.name], ['Semana ' + n]])}
<div class="head"><div>
<h1>Semana ${n}: ${esc(sem.titulo)}</h1>
<p>${rango(i)} · ${esc(L.name)}. ${esc(sem.resumen)}</p>
</div><div class="pct"><b id="pct">0%</b><span id="pctsub"></span></div></div>
<div class="map"><div class="fig" id="fig"><svg id="line" role="img" aria-label="Línea de la semana con 7 días y su avance"></svg></div></div>
<div class="bars" id="bars"></div>
<div class="next" id="next"></div>
</div></header>
<nav class="scroll" aria-label="Días"><a href="#antes">Antes de empezar</a>${D.map(d => '<a href="#' + d.id + '">' + d.n.slice(0, 3) + '</a>').join('')}${sem.columnas ? '<a href="#columnas">Columnas</a>' : ''}${sem.chuleta ? '<a href="#chuleta">Chuleta</a>' : ''}<a href="#archivos">Archivos</a></nav>
<section class="band alt" id="antes"><div class="wrap"><h2>Antes de empezar</h2>${fill(sem.antes, sem.R)}</div></section>
<main id="days">${D.map((d, k) => '<section class="band day' + (k % 2 ? ' alt' : '') + '" id="' + d.id + '"><div class="wrap"><div class="dh"><h2>' + esc(d.n) + ' ' + fmt(addDays(lunesDe(i), k)) + '</h2><span class="meta"><span id="meta-' + d.id + '">' + esc(d.h) + '</span> · <a class="focus" href="#/semana/' + n + '/' + d.id + '">Ver solo este día</a></span></div>' + diaHTML(sem, d) + '</div></section>').join('')}</main>
${sem.columnas ? `<section class="band" id="columnas"><div class="wrap"><h2>Mapa de columnas de la hoja Datos</h2><p>${esc(sem.columnas.intro)}</p><div class="scroll"><table class="cols"><thead><tr>${sem.columnas.cabecera.map(h => '<th>' + esc(h) + '</th>').join('')}</tr></thead><tbody>${sem.columnas.filas.map(r => '<tr><td><b>' + r[0] + '</b></td><td><code>' + r[1] + '</code></td><td><code>' + esc(r[2]) + '</code></td><td>' + r[3] + '</td></tr>').join('')}</tbody></table></div></div></section>` : ''}
${sem.chuleta ? `<section class="band alt" id="chuleta"><div class="wrap"><h2>Chuleta de la semana</h2><p>${esc(sem.chuleta.intro)}</p><div class="scroll"><table class="stack"><thead><tr>${sem.chuleta.cabecera.map(h => '<th>' + esc(h) + '</th>').join('')}</tr></thead><tbody>${sem.chuleta.filas.map(r => '<tr><td><b>' + r[0] + '</b></td><td>' + r[1] + '</td><td>' + r[2] + '</td><td><code>' + r[3] + '</code></td></tr>').join('')}</tbody></table></div></div></section>` : ''}
<section class="band" id="archivos"><div class="wrap">
<h2>Archivos y entrega</h2>
<div class="files">${sem.archivos.map(a => '<div><a href="' + esc(a[1]) + '" download><b>' + esc(a[0]) + '</b></a><br>' + esc(a[2]) + '</div>').join('')}</div>
<h3 style="margin-top:22px">La semana está hecha si…</h3><ul>${sem.entregables.map(e => '<li>' + esc(e) + '</li>').join('')}</ul>
${chk}
<button class="reset" id="reset" type="button">Reiniciar el progreso de la semana</button>
<p style="margin-top:8px;font-size:14px;color:var(--mute)">El progreso se guarda solo en este navegador.</p>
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
      s += '<a href="#/semana/' + n + '/' + d.id + '" aria-label="' + esc(d.n) + '"><text x="' + x + '" y="' + ty + '" text-anchor="middle" font-size="14" font-weight="800" fill="var(--ink)">' + esc(d.hito) + '</text>' +
        '<circle cx="' + x + '" cy="' + y + '" r="12" fill="' + (full ? 'var(--g)' : 'var(--bg)') + '" stroke="' + (full ? 'var(--g)' : p > 0 ? 'var(--a)' : 'var(--k)') + '" stroke-width="4"/>' +
        '<text x="' + x + '" y="' + (y + 34) + '" text-anchor="middle" font-size="14" font-weight="700" fill="var(--ink)">' + d.n.slice(0, 3) + ' ' + addDays(lunesDe(i), k).getDate() + '</text>' +
        '<text x="' + x + '" y="' + (y + 54) + '" text-anchor="middle" font-size="13" fill="var(--mute)">' + Math.round(p * 100) + '%</text></a>';
    });
    svg.innerHTML = s;
  };
  const update = () => {
    const dn = minutos(hechos(its)), pw = pctSemana(n);
    document.getElementById('pct').textContent = Math.round(pw * 100) + '%';
    document.getElementById('pctsub').textContent = dn + ' de ' + TOTAL + ' min completados';
    document.getElementById('bars').innerHTML = D.map(d => { const p = Math.round(pctDia(sem, d.id) * 100); return '<a href="#' + d.id + '">' + d.n.slice(0, 3) + ' · ' + p + '%<i><s style="width:' + p + '%"></s></i></a>'; }).join('');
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
    if (despues) despues(); else document.querySelector('.pct b').textContent = (c.checked ? 100 : 0) + '%';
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
  const tabs = () => sem.dias.map((x, j) => { const p = pctDia(sem, x.id); return '<a href="#/semana/' + n + '/' + x.id + '"' + (j === k ? ' aria-current="page"' : '') + (p >= 1 ? ' class="done"' : '') + '>' + x.n.slice(0, 3) + ' ' + addDays(lunesDe(n - 1), j).getDate() + '<small>' + (p >= 1 ? '✓' : Math.round(p * 100) + '%') + '</small></a>'; }).join('') + '<a class="all" href="#/semana/' + n + '">Semana<small>entera</small></a>';
  app.innerHTML = '<div class="pg-cuaderno" style="--g:' + HEX[w.l] + '"><nav class="daytabs" aria-label="Días de la semana ' + n + '" id="tabs">' + tabs() + '</nav>' +
    '<section class="band top day" id="' + d.id + '"><div class="wrap">' + crumbs([['Ruta', '#/'], ['Semana ' + n + ' · ' + (L.name.split(' · ')[1] || L.name), '#/semana/' + n], [d.n]]) +
    '<div class="dh"><h1>' + esc(d.n) + ' ' + fmt(addDays(lunesDe(n - 1), k)) + '</h1><span class="meta" id="meta-dia"></span></div>' + diaHTML(sem, d) +
    '<div id="fin-dia"></div><nav class="pager">' +
    (prev ? '<a href="#/semana/' + n + '/' + prev.id + '"><small>← ' + esc(prev.n) + '</small>' + esc(prev.hito) + '</a>' : '<a href="#/semana/' + n + '#antes"><small>← Semana ' + n + '</small>Antes de empezar</a>') +
    (next ? '<a class="r" href="#/semana/' + n + '/' + next.id + '"><small>' + esc(next.n) + ' →</small>' + esc(next.hito) + '</a>' : '<a class="r" href="#/semana/' + n + '#archivos"><small>Semana ' + n + ' →</small>Archivos y entrega</a>') +
    '</nav></div></section></div>' + pie();
  const actualizar = () => {
    const its = tareas(sem).filter(t => t.dia === d.id), tot = minutos(its), dn = minutos(hechos(its));
    document.getElementById('meta-dia').textContent = d.h + (tot ? ' · ' + dn + ' de ' + tot + ' min' : '');
    document.getElementById('fin-dia').innerHTML = tot && dn === tot ? '<div class="celebrate">Día completado. ' + (next ? 'Siguiente: ' + esc(next.n) + ', «' + esc(next.hito) + '».' : 'Semana terminada.') + '</div>' : '';
    document.getElementById('tabs').innerHTML = tabs();
  };
  enlazarCasillas(app.querySelector('section.day'), actualizar);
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
   RECURSOS y AJUSTES · diseño del plan
   ===================================================================== */
function paginaRecursos() {
  app.innerHTML = `<div class="pg-plan">
<header class="band top"><div class="wrap">${crumbs([['Ruta', '#/'], ['Recursos']])}
<h1>Recursos</h1>
<p class="lead">Todos gratuitos y casi todos con práctica en el navegador. Regla 20/80: el recurso es para los 10–12 minutos de teoría y para desatascarte; el resto del tiempo lo pasas en tus datos.</p>
<div class="cards">${RUTA.BIBLIOTECA.map(x => '<div class="card" style="--c:' + C[x[0]] + '"><h3>' + esc(x[1]) + '</h3><ul class="k" style="font-size:15px">' + x[2].map(k => '<li>' + lk(k) + '</li>').join('') + '</ul></div>').join('')}</div>
</div></header>
<section class="band alt"><div class="wrap cols">
<div><h2>Reglas para usar la IA</h2><p>Saber contarlo en una entrevista también suma.</p></div>
<ul class="k"><li><b>Primero lo intentas tú.</b> La IA revisa o propone alternativas después.</li><li><b>Verifica siempre contra los datos:</b> un número que no cuadra es un error, aunque lo diga la IA.</li><li><b>En inglés, igual:</b> escribes tú y luego te corrige. Al revés no aprendes.</li></ul>
</div></section></div>` + pie();
}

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
<section class="band alt"><div class="wrap">
<h2>Tu progreso</h2>
<p>Se guarda solo en este navegador. Para pasarlo del PC al móvil (o hacer una copia), expórtalo en un archivo e impórtalo en el otro dispositivo.</p>
<div class="btns"><button class="btn" id="exportar" type="button">Exportar progreso</button>
<label class="btn ghost" for="importar">Importar progreso<input type="file" id="importar" accept="application/json,.json" hidden></label>
<button class="btn ghost" id="borrar" type="button">Borrar todo el progreso</button></div>
</div></section>
<section class="band"><div class="wrap cols">
<div><h2>Úsala como una app en el móvil</h2><ul class="k"><li><b>Android (Chrome):</b> menú ⋮ › «Añadir a pantalla de inicio» o «Instalar aplicación».</li><li><b>iPhone (Safari):</b> botón Compartir › «Añadir a pantalla de inicio».</li></ul><p>Se abre directamente en lo que toca hoy y funciona sin conexión con lo último que hayas visto.</p></div>
<div><h2>¿Quieres seguir esta ruta?</h2><p>Es gratuita y abierta. Pon tu fecha de inicio y empieza por la semana 1. Para tener tu propia copia y adaptarla, haz un fork del repositorio en GitHub: el calendario está en <code>contenido/ruta.js</code> y cada cuaderno en <code>contenido/semanas/</code>.</p></div>
</div></section></div>` + pie();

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
      P = { inicio: d.inicio || P.inicio, pasos: d.pasos || {}, semanas: d.semanas || {}, tema: d.tema || P.tema };
      guardar(); toast('Progreso importado'); paginaAjustes();
    } catch (err) { toast('Ese archivo no es un progreso exportado de esta web'); }
  });
  document.getElementById('borrar').addEventListener('click', () => {
    if (!confirmar('¿Borrar todo tu progreso de la ruta? No se puede deshacer (exporta antes si quieres una copia).')) return;
    P = { inicio: P.inicio, pasos: {}, semanas: {}, tema: P.tema }; guardar(); toast('Progreso borrado');
  });
}

function noEncontrada() {
  app.innerHTML = '<div class="pg-plan"><header class="band top"><div class="wrap"><h1>No encuentro esa página</h1><p><a href="#/">Volver a la ruta</a></p></div></header></div>';
}

/* ---------------- router ---------------- */
function desplazar(id) { const el = document.getElementById(id); if (el) { el.scrollIntoView({ block: 'start' }); return true; } return false; }
let pendiente = null; // sección a la que ir tras cambiar de página (p. ej. «#/semana/1#antes»)

async function render() {
  let h = location.hash.replace(/^#\/?/, '');
  const hi = h.indexOf('#'); if (hi >= 0) { pendiente = h.slice(hi + 1); h = h.slice(0, hi); }
  const [r, a, b] = h.split('/');
  const seccion = r || 'inicio';
  document.querySelectorAll('[data-nav]').forEach(x => { if (x.dataset.nav === seccion) x.setAttribute('aria-current', 'page'); else x.removeAttribute('aria-current'); });
  observadores.forEach(o => o.disconnect()); observadores = [];
  try {
    if (!r) await paginaInicio();
    else if (r === 'hoy') return irAHoy();
    else if (r === 'semana' && b) await paginaDia(+a, b);
    else if (r === 'semana') await paginaSemana(+a);
    else if (r === 'recursos') paginaRecursos();
    else if (r === 'ajustes') paginaAjustes();
    else noEncontrada();
  } catch (err) {
    console.error(err);
    app.innerHTML = '<div class="pg-plan"><header class="band top"><div class="wrap"><h1>Algo ha fallado al cargar</h1><p>' + esc(err.message) + '</p><p><a href="#/">Volver a la ruta</a></p></div></header></div>';
  }
  const t = app.querySelector('h1'); document.title = (t ? t.textContent + ' · ' : '') + 'Ruta de analista de datos';
  if (!(pendiente && desplazar(pendiente))) window.scrollTo(0, 0);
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

window.addEventListener('hashchange', render);
render();

if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
