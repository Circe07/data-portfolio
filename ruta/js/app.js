// Ruta de analista de datos · aplicación sin backend ni build.
// Rutas (hash): #/  ·  #/hoy  ·  #/semana/N  ·  #/semana/N/dia  ·  #/recursos  ·  #/ajustes
// El progreso se guarda en localStorage (solo en este navegador). En Ajustes se exporta/importa.
import * as RUTA from '../contenido/ruta.js';

const app = document.getElementById('app');
const KEY = 'ruta-analista:v1';
const MES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const DIAS_CORTOS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
const N = RUTA.SEMANAS.length;

/* ---------------- utilidades ---------------- */
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const txt = html => { const d = document.createElement('div'); d.innerHTML = html; return d.textContent; };
const pad = n => String(n).padStart(2, '0');
const parseISO = iso => { const [y, m, d] = iso.split('-').map(Number); return new Date(y, m - 1, d); };
const toISO = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const fmt = d => d.getDate() + ' ' + MES[d.getMonth()];
const linea = id => RUTA.LINEAS.find(l => l.id === id);
const colorDe = l => 'var(--' + l + ')';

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
/** Índice (0..) de la semana en curso según la fecha de inicio. Negativo si aún no ha empezado. */
const idxActual = () => Math.floor((hoy() - inicio()) / 864e5 / 7);

/* ---------------- contenido detallado ---------------- */
const cache = {};
const detallada = n => RUTA.SEMANAS_DETALLADAS.includes(n);
async function semanaDet(n) {
  if (!detallada(n)) return null;
  if (!cache[n]) cache[n] = (await import('../contenido/semanas/semana-' + pad(n) + '.js')).default;
  return cache[n];
}
/** Lista plana de tareas con minutos de una semana detallada. */
function tareas(sem) {
  const out = [];
  sem.dias.forEach(d => {
    d.steps.forEach((s, i) => out.push({ id: 's' + sem.num + ':' + d.id + '-s' + i, dia: d.id, m: s[0], t: s[1] }));
    d.mob.forEach((s, i) => out.push({ id: 's' + sem.num + ':' + d.id + '-m' + i, dia: d.id, m: 5, t: s, mob: true }));
  });
  return out;
}
const minutos = its => its.reduce((x, i) => x + i.m, 0);
const hechos = its => its.filter(i => P.pasos[i.id]);
function pctDia(sem, diaId) { const its = tareas(sem).filter(i => i.dia === diaId); const t = minutos(its); return t ? minutos(hechos(its)) / t : 0; }
/** Avance de una semana de 0 a 1. La casilla «Semana completada» cuenta como 100%. */
function pctSemana(n) {
  if (P.semanas[n]) return 1;
  const sem = cache[n];
  if (!sem) return 0;
  const its = tareas(sem); const t = minutos(its);
  return t ? minutos(hechos(its)) / t : 0;
}
const pctRuta = () => { let s = 0; for (let i = 1; i <= 20; i++) s += pctSemana(i); return s / 20; };
const fill = (html, R) => R ? html.replace(/\{\{(\w+)\}\}/g, (m, k) => R[k] ? '<a href="' + R[k][1] + '" target="_blank" rel="noopener">' + R[k][0] + '</a>' : m) : html;

/* ---------------- componentes ---------------- */
const lk = k => { const r = RUTA.RECURSOS[k]; return r ? '<a href="' + esc(r[1]) + '" target="_blank" rel="noopener">' + esc(r[0]) + '</a>' : ''; };
const barra = p => '<div class="bar"><s style="width:' + Math.round(p * 100) + '%"></s></div>';
const rango = i => fmt(lunesDe(i)) + ' – ' + fmt(addDays(lunesDe(i), 6));
const crumbs = items => '<nav class="crumbs" aria-label="Estás en">' + items.map(([t, h]) => h ? '<a href="' + h + '">' + esc(t) + '</a>' : '<span>' + esc(t) + '</span>').join('<span aria-hidden="true">›</span>') + '</nav>';

function toast(msg) {
  const t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); t.textContent = msg;
  document.body.appendChild(t); setTimeout(() => t.remove(), 2600);
}

/** Plano de metro de toda la ruta (SVG). */
function metroRuta(box) {
  const svg = box.querySelector('svg');
  const draw = () => {
    const w = box.clientWidth, h = box.clientHeight, mx = 36, y = h * 0.56, step = (w - 2 * mx) / (N - 1), X = i => mx + i * step;
    const cur = idxActual(); let s = '';
    for (let i = 0; i < N - 1; i++) s += '<line x1="' + X(i) + '" y1="' + y + '" x2="' + X(i + 1) + '" y2="' + y + '" stroke="' + colorDe(RUTA.SEMANAS[i + 1].l === RUTA.SEMANAS[i].l ? RUTA.SEMANAS[i].l : RUTA.SEMANAS[i + 1].l) + '" stroke-width="10" stroke-linecap="round"/>';
    const ti = Math.max(0, Math.min(N - 1, cur));
    s = '<circle cx="' + X(ti) + '" cy="' + y + '" r="19" fill="none" stroke="var(--a)" stroke-width="5" opacity="' + (cur < 0 ? .5 : 1) + '"/>' + s;
    let tier = 0;
    RUTA.SEMANAS.forEach((wk, i) => {
      const x = X(i), hit = !!wk.h, p = pctSemana(i + 1);
      let lab = '';
      if (hit) { const ty = tier % 2 ? y - 58 : y - 34; tier++; lab = '<line x1="' + x + '" y1="' + (y - 14) + '" x2="' + x + '" y2="' + (ty + 6) + '" stroke="var(--mute)" stroke-width="1"/><text x="' + x + '" y="' + ty + '" text-anchor="middle" font-size="13" font-weight="800" fill="var(--ink)">' + esc(hitoCorto(wk.h)) + '</text>'; }
      const fillc = p >= 1 ? colorDe(wk.l) : p > 0 ? 'color-mix(in srgb,' + colorDe(wk.l) + ' 35%,var(--bg))' : 'var(--bg)';
      s += '<a href="#/semana/' + (i + 1) + '" aria-label="Semana ' + (i + 1) + ': ' + esc(wk.t) + '">' + lab +
        '<circle cx="' + x + '" cy="' + y + '" r="' + (hit ? 11 : 7) + '" fill="' + fillc + '" stroke="' + (hit ? 'var(--k)' : colorDe(wk.l)) + '" stroke-width="' + (hit ? 4 : 3) + '"/>' +
        '<text x="' + x + '" y="' + (y + 32) + '" text-anchor="middle" font-size="14" font-weight="' + (i === cur ? 800 : 600) + '" fill="' + (i === cur ? 'var(--ink)' : 'var(--mute)') + '">S' + (i + 1) + '</text>' +
        ((i % 2 === 0 || i === N - 1) ? '<text x="' + x + '" y="' + (y + 52) + '" text-anchor="middle" font-size="12" fill="var(--mute)">' + fmt(lunesDe(i)) + '</text>' : '') + '</a>';
    });
    svg.innerHTML = s;
  };
  new ResizeObserver(draw).observe(box); draw();
}
const hitoCorto = h => (h.split(' · ')[1] || h).replace('Primer dashboard en GitHub', 'Primer dashboard').replace('60 ejercicios SQL y proyecto 2 publicado', 'SQL dominado').replace('Dashboard Power BI y mitad del camino', 'Mitad del camino').replace('4 proyectos y CV listo', 'CV listo').replace('Portfolio completo', 'Portfolio').replace('Listo para entrevistas', 'A entrevistas');

/** Línea de los 7 días de una semana detallada (SVG). */
function metroSemana(box, sem) {
  const svg = box.querySelector('svg'), D = sem.dias, n = D.length;
  const draw = () => {
    const W = box.clientWidth, H = box.clientHeight, mx = 44, y = H * 0.52, step = (W - 2 * mx) / (n - 1), X = i => mx + i * step;
    let done = 0;
    for (let i = 0; i < n; i++) { const p = pctDia(sem, D[i].id); if (p >= 1) done = i; else { done = i - 1 + p; break; } }
    let s = '<line x1="' + X(0) + '" y1="' + y + '" x2="' + X(n - 1) + '" y2="' + y + '" stroke="var(--rule)" stroke-width="10" stroke-linecap="round"/>';
    if (done > 0) s += '<line x1="' + X(0) + '" y1="' + y + '" x2="' + X(Math.max(0, done)) + '" y2="' + y + '" stroke="var(--c)" stroke-width="10" stroke-linecap="round"/>';
    D.forEach((d, i) => {
      const p = pctDia(sem, d.id), x = X(i), full = p >= 1, ty = i % 2 ? y - 48 : y - 26, f = addDays(lunesDe(sem.num - 1), i);
      s += '<a href="#/semana/' + sem.num + '/' + d.id + '" aria-label="' + esc(d.n) + '"><text x="' + x + '" y="' + ty + '" text-anchor="middle" font-size="13" font-weight="800" fill="var(--ink)">' + esc(d.hito) + '</text>' +
        '<circle cx="' + x + '" cy="' + y + '" r="12" fill="' + (full ? 'var(--c)' : 'var(--bg)') + '" stroke="' + (full ? 'var(--c)' : p > 0 ? 'var(--a)' : 'var(--k)') + '" stroke-width="4"/>' +
        '<text x="' + x + '" y="' + (y + 34) + '" text-anchor="middle" font-size="14" font-weight="700" fill="var(--ink)">' + d.n.slice(0, 3) + ' ' + f.getDate() + '</text>' +
        '<text x="' + x + '" y="' + (y + 54) + '" text-anchor="middle" font-size="13" fill="var(--mute)">' + Math.round(p * 100) + '%</text></a>';
    });
    svg.innerHTML = s;
  };
  new ResizeObserver(draw).observe(box); draw();
}

/** Primer paso sin marcar de una semana detallada. */
function siguientePaso(sem) {
  const nx = tareas(sem).find(i => !P.pasos[i.id]);
  if (!nx) return null;
  return { ...nx, diaObj: sem.dias.find(d => d.id === nx.dia) };
}

/* ---------------- páginas ---------------- */
async function paginaInicio() {
  await Promise.all(RUTA.SEMANAS_DETALLADAS.map(semanaDet));
  const cur = idxActual(), curN = Math.max(1, Math.min(N, cur + 1)), wk = RUTA.SEMANAS[curN - 1];
  const p = pctRuta();
  let estado;
  if (cur < 0) { const d = Math.round((inicio() - hoy()) / 864e5); estado = 'Empiezas ' + (d === 1 ? 'mañana' : 'en ' + d + ' días') + ', el lunes ' + fmt(inicio()) + '.'; }
  else if (cur < N) estado = 'Esta semana: S' + (cur + 1) + ' · ' + wk.t + '.';
  else estado = 'Ruta terminada. Mantén un ejercicio de SQL al día mientras buscas.';

  let next = '';
  const sem = cache[curN];
  if (sem) {
    const nx = siguientePaso(sem);
    next = nx ? '<b>Siguiente paso</b><a href="#/semana/' + curN + '/' + nx.dia + '">' + esc(nx.diaObj.n) + ': ' + esc(txt(fill(nx.t, sem.R))) + '</a> · ' + nx.m + ' min'
      : '<b>Semana ' + curN + ' completada</b>Enhorabuena. Descansa o adelanta la siguiente.';
  } else {
    next = '<b>Esta semana</b>' + esc(wk.tasks[0]) + ' · <a href="#/semana/' + curN + '">ver el plan</a>';
  }

  let fases = '', last = '';
  RUTA.SEMANAS.forEach((w, i) => {
    const n = i + 1, pw = pctSemana(n);
    if (w.l !== last) { if (last) fases += '</div></section>'; fases += '<section class="phase" style="--c:' + colorDe(w.l) + '"><h3><i></i>' + esc(linea(w.l).name) + '</h3><div class="weeks">'; last = w.l; }
    fases += '<a class="wk' + (i === cur ? ' cur' : '') + '" href="#/semana/' + n + '"><div class="when"><b>Semana ' + n + '</b><span>' + rango(i) + '</span></div><h4>' + esc(w.t) + '</h4>' + barra(pw) +
      '<span class="tag' + (detallada(n) ? ' full' : '') + '">' + (detallada(n) ? 'Cuaderno día a día' : 'Esquema') + '</span>' +
      (i === cur ? '<span class="tag cur">Esta semana</span>' : '') + (pw >= 1 ? '<span class="tag full">Hecha ✓</span>' : pw > 0 ? '<span class="tag">' + Math.round(pw * 100) + '%</span>' : '') +
      (w.h ? '<br><span class="hito">' + esc(w.h) + '</span>' : '') + '</a>';
  });
  fases += '</div></section>';

  app.innerHTML = `
<section class="band top" style="--c:var(--g)"><div class="wrap">
  <div class="head">
    <div>
      <h1>De programador a analista de datos en 20 semanas</h1>
      <p class="lead">Excel, SQL, Power BI y Python con proyectos reales de finanzas. 20% teoría y 80% práctica: unas 8 horas a la semana (1 h al día y 3 h los miércoles), más tareas cortas en el móvil.</p>
    </div>
    <div class="pct"><b>${Math.round(p * 100)}%</b><span>de la ruta completada</span></div>
  </div>
  <p style="margin-top:14px;font-weight:700">${esc(estado)}</p>
  <div class="next">${next}</div>
  <div class="btns"><a class="btn" href="#/hoy">Ir a lo de hoy</a><a class="btn ghost" href="#/semana/${curN}">Abrir la semana ${curN}</a></div>
  <div class="map"><div class="fig wide" id="metro"><svg role="img" aria-label="Plano de metro de las 22 semanas"></svg></div></div>
  <div class="legend">${RUTA.LINEAS.map(l => '<span><i style="background:' + colorDe(l.id) + '"></i>' + esc(l.name) + '</span>').join('')}</div>
</div></section>

<section class="band"><div class="wrap">
  <h2>Semana a semana</h2>
  <p>Cinco líneas, una por fase. Las semanas con <b>cuaderno día a día</b> tienen cada paso explicado con clics, fórmulas, qué deberías ver y errores típicos. Las demás muestran el esquema mientras se escribe su cuaderno.</p>
  ${fases}
</div></section>

<section class="band alt"><div class="wrap">
  <h2>Cinco proyectos que cuentan una sola historia: datos financieros</h2>
  <p>Un reclutador de banca o fintech debería ver en 30 segundos que sabes limpiar, consultar, visualizar y explicar datos de su negocio.</p>
  <div class="cards">${RUTA.PROYECTOS.map((pr, i) => '<div class="card" style="--c:' + colorDe(pr.c) + '"><small>Proyecto ' + (i + 1) + ' · ' + esc(pr.w) + '</small><h3>' + esc(pr.t) + '</h3><p>' + esc(pr.d) + '</p><small>' + esc(pr.s) + '</small></div>').join('')}</div>
</div></section>

<section class="band"><div class="wrap">
  <h2>Una semana tipo</h2>
  <p>Si un día falla, no se recupera doblando: se salta y se sigue. La semana se da por buena con 5 de 7 días.</p>
  <div class="scroll"><table class="stack"><thead><tr><th>Día</th><th>Tiempo</th><th>Qué haces</th></tr></thead><tbody>
  ${RUTA.RUTINA.map(r => '<tr><td><b>' + esc(r[0]) + '</b></td><td>' + esc(r[1]) + '</td><td>' + esc(r[2]) + '</td></tr>').join('')}
  </tbody></table></div>
</div></section>
${pie()}`;
  metroRuta(document.getElementById('metro'));
}

const pie = () => `<footer class="band"><div class="wrap"><p>Ruta creada por Alejandro mientras la recorre, para que sirva de guía a quien venga detrás. Tu progreso se guarda solo en este navegador; puedes exportarlo en <a href="#/ajustes">Ajustes</a>.</p></div></footer>`;

async function paginaSemana(n, ancla) {
  if (!(n >= 1 && n <= N)) return noEncontrada();
  const w = RUTA.SEMANAS[n - 1], L = linea(w.l), i = n - 1, sem = await semanaDet(n);
  document.documentElement.style.setProperty('--c', colorDe(w.l));
  const pager = '<nav class="pager">' + (n > 1 ? '<a href="#/semana/' + (n - 1) + '"><small>← Semana ' + (n - 1) + '</small>' + esc(RUTA.SEMANAS[n - 2].t) + '</a>' : '<span></span>') +
    (n < N ? '<a class="r" href="#/semana/' + (n + 1) + '"><small>Semana ' + (n + 1) + ' →</small>' + esc(RUTA.SEMANAS[n].t) + '</a>' : '<span></span>') + '</nav>';
  const plan = '<div class="cards"><div class="card"><h3>Lo que aprendes</h3><ul>' + w.tasks.map(t => '<li>' + esc(t) + '</li>').join('') + '</ul></div>' +
    '<div class="card"><h3>Miércoles (3 h)</h3><p>' + esc(w.wed) + '</p></div>' +
    '<div class="card"><h3>Inglés en el móvil</h3><p>' + esc(w.en) + '</p></div>' +
    '<div class="card"><h3>Recursos</h3><ul>' + (RUTA.RECURSOS_SEMANA[i] || []).map(k => '<li>' + lk(k) + '</li>').join('') + '</ul></div></div>';
  const chk = '<label class="check"><input type="checkbox" id="semana-hecha"' + (P.semanas[n] ? ' checked' : '') + '> Semana completada</label>';

  if (!sem) {
    app.innerHTML = `
<section class="band top"><div class="wrap">
  ${crumbs([['Ruta', '#/'], [L.name], ['Semana ' + n]])}
  <div class="head"><div>
    <h1>Semana ${n}: ${esc(w.t)}</h1>
    <p class="lead">${rango(i)} · ${esc(L.name)}</p>
    ${w.n ? '<span class="tag">' + esc(w.n) + '</span> ' : ''}${w.h ? '<span class="hito">' + esc(w.h) + '</span>' : ''}
  </div><div class="pct"><b>${P.semanas[n] ? '100' : '0'}%</b><span>semana</span></div></div>
  <div class="notice"><b>El cuaderno día a día de esta semana aún no está escrito.</b> Se publica antes de que llegues. Mientras, aquí tienes el esquema: qué aprendes, el bloque del miércoles, la tarea de inglés y los recursos.</div>
</div></section>
<section class="band"><div class="wrap">
  <h2>Plan de la semana</h2>
  ${plan}
  ${chk}
  ${pager}
</div></section>${pie()}`;
    enlazarCasillaSemana(n);
    return;
  }

  const its = tareas(sem), tot = minutos(its), dn = minutos(hechos(its)), pw = pctSemana(n), nx = siguientePaso(sem);
  app.innerHTML = `
<section class="band top"><div class="wrap">
  ${crumbs([['Ruta', '#/'], [L.name], ['Semana ' + n]])}
  <div class="head"><div>
    <h1>Semana ${n}: ${esc(sem.titulo)}</h1>
    <p>${rango(i)} · ${esc(L.name)}. ${esc(sem.resumen)}</p>
    ${w.h ? '<span class="hito">' + esc(w.h) + '</span>' : ''}
  </div><div class="pct"><b>${Math.round(pw * 100)}%</b><span>${dn} de ${tot} min completados</span></div></div>
  <div class="map"><div class="fig days" id="lineadias"><svg role="img" aria-label="Línea de la semana con sus 7 días"></svg></div></div>
  <div class="next">${nx ? '<b>Siguiente paso</b><a href="#/semana/' + n + '/' + nx.dia + '">' + esc(nx.diaObj.n) + ': ' + esc(txt(fill(nx.t, sem.R))) + '</a> · ' + nx.m + ' min' : '<b>Semana completada</b>Enhorabuena. Descansa y abre la siguiente cuando toque.'}</div>
</div></section>

<section class="band"><div class="wrap">
  <h2>Los 7 días</h2>
  <p>Abre el día que toca: verás solo ese día, con sus pasos y casillas.</p>
  <div class="daylist">${sem.dias.map((d, k) => { const pd = pctDia(sem, d.id); return '<a class="dayrow" href="#/semana/' + n + '/' + d.id + '"><b>' + esc(d.n) + ' ' + addDays(lunesDe(i), k).getDate() + '</b><span class="p">' + Math.round(pd * 100) + '%</span><span class="g">' + esc(d.hito) + ' · ' + esc(d.h) + '. ' + esc(txt(d.goal)) + '</span>' + barra(pd) + '</a>'; }).join('')}</div>
</div></section>

<section class="band alt" id="antes"><div class="wrap">
  <h2>Antes de empezar</h2>
  ${fill(sem.antes, sem.R)}
</div></section>

<section class="band"><div class="wrap">
  <h2>Archivos de la semana</h2>
  <div class="files">${sem.archivos.map(a => '<a href="' + esc(a[1]) + '" download><b>' + esc(a[0]) + '</b><span>' + esc(a[2]) + '</span></a>').join('')}</div>
  <h3 style="margin-top:22px">La semana está hecha si…</h3>
  <ul>${sem.entregables.map(e => '<li>' + esc(e) + '</li>').join('')}</ul>
  <h3>Plan resumido</h3>
  ${plan}
</div></section>

${sem.columnas ? `<section class="band alt" id="columnas"><div class="wrap">
  <h2>Mapa de columnas</h2><p>${esc(sem.columnas.intro)}</p>
  <div class="scroll"><table><thead><tr>${sem.columnas.cabecera.map(h => '<th>' + esc(h) + '</th>').join('')}</tr></thead><tbody>
  ${sem.columnas.filas.map(r => '<tr><td><b>' + r[0] + '</b></td><td><code>' + r[1] + '</code></td><td><code>' + esc(r[2]) + '</code></td><td>' + r[3] + '</td></tr>').join('')}
  </tbody></table></div>
</div></section>` : ''}

${sem.chuleta ? `<section class="band" id="chuleta"><div class="wrap">
  <h2>Chuleta de la semana</h2><p>${esc(sem.chuleta.intro)}</p>
  <div class="scroll"><table class="stack"><thead><tr>${sem.chuleta.cabecera.map(h => '<th>' + esc(h) + '</th>').join('')}</tr></thead><tbody>
  ${sem.chuleta.filas.map(r => '<tr><td><b>' + r[0] + '</b></td><td>' + r[1] + '</td><td>' + r[2] + '</td><td><code>' + r[3] + '</code></td></tr>').join('')}
  </tbody></table></div>
</div></section>` : ''}

<section class="band alt"><div class="wrap">
  ${chk}
  <button class="btn ghost" id="reset-semana" type="button" style="margin-top:8px">Reiniciar el progreso de esta semana</button>
  ${pager}
</div></section>${pie()}`;
  metroSemana(document.getElementById('lineadias'), sem);
  enlazarCasillaSemana(n);
  document.getElementById('reset-semana').addEventListener('click', () => {
    if (!confirmar('¿Borrar todas las casillas de la semana ' + n + '?')) return;
    its.forEach(t => delete P.pasos[t.id]); delete P.semanas[n]; guardar(); paginaSemana(n);
  });
  if (ancla) desplazar(ancla);
}

function enlazarCasillaSemana(n) {
  const c = document.getElementById('semana-hecha');
  c.addEventListener('change', () => { if (c.checked) P.semanas[n] = 1; else delete P.semanas[n]; guardar(); if (c.checked) toast('Semana ' + n + ' completada. ¡Bien hecho!'); render(); });
}
// confirm() bloquea la página, pero es la forma más simple y accesible de evitar borrados por error.
const confirmar = m => window.confirm(m);

async function paginaDia(n, diaId) {
  const sem = await semanaDet(n);
  if (!sem) return paginaSemana(n);
  const k = sem.dias.findIndex(d => d.id === diaId);
  if (k < 0) return paginaSemana(n);
  const d = sem.dias[k], w = RUTA.SEMANAS[n - 1], L = linea(w.l), f = addDays(lunesDe(n - 1), k);
  document.documentElement.style.setProperty('--c', colorDe(w.l));
  const paso = (id, m, t, sub, how) => '<li id="li-' + id + '"' + (P.pasos[id] ? ' class="ok"' : '') + '><label><input type="checkbox" data-id="' + id + '"' + (P.pasos[id] ? ' checked' : '') + '><span class="m">' + m + ' min</span><span><span class="t">' + fill(t, sem.R) + '</span>' + (sub ? '<span class="sub">' + fill(sub, sem.R) + '</span>' : '') + '</span></label>' + (how ? '<details class="how"><summary>Cómo hacerlo, paso a paso</summary><div>' + fill(how, sem.R) + '</div></details>' : '') + '</li>';
  const pre = 's' + n + ':' + d.id;
  const tabs = sem.dias.map((x, j) => { const p = pctDia(sem, x.id); return '<a href="#/semana/' + n + '/' + x.id + '"' + (j === k ? ' aria-current="page"' : '') + (p >= 1 ? ' class="done"' : '') + '>' + DIAS_CORTOS[j] + ' ' + addDays(lunesDe(n - 1), j).getDate() + '<small>' + (p >= 1 ? '✓' : Math.round(p * 100) + '%') + '</small></a>'; }).join('');
  const prev = k > 0 ? sem.dias[k - 1] : null, next = k < sem.dias.length - 1 ? sem.dias[k + 1] : null;
  app.innerHTML = `
<nav class="daytabs" aria-label="Días de la semana ${n}">${tabs}</nav>
<section class="band top"><div class="wrap">
  ${crumbs([['Ruta', '#/'], ['Semana ' + n, '#/semana/' + n], [d.n]])}
  <div class="dh"><h1>${esc(d.n)} ${fmt(f)}</h1><span class="meta" id="meta-dia"></span></div>
  <span class="hito">Hito: ${esc(d.hito)}</span>
  <p class="goal">${d.goal}</p>
  ${d.note ? '<div class="note">' + fill(d.note, sem.R) + '</div>' : ''}
  ${d.steps.length ? '<h2>Pasos</h2><ul class="steps">' + d.steps.map((s, i) => paso(pre + '-s' + i, s[0], s[1], s[2], s[3])).join('') + '</ul>' : ''}
  ${d.ex.map(e => '<div class="ex"><h3>' + e[0] + '</h3>' + fill(e[1], sem.R) + (e[3] ? '<details class="how"><summary>' + (e[4] || 'Cómo hacerlo, paso a paso') + '</summary><div>' + fill(e[3], sem.R) + '</div></details>' : '') + '<details><summary>Ver resultado esperado</summary><div>' + fill(e[2], sem.R) + '</div></details></div>').join('')}
  ${d.mob.length ? '<div class="mob"><h2>En el móvil</h2><ul class="steps">' + d.mob.map((s, i) => paso(pre + '-m' + i, 5, s, '', '')).join('') + '</ul></div>' : ''}
  <div id="fin-dia"></div>
  <nav class="pager">
    ${prev ? '<a href="#/semana/' + n + '/' + prev.id + '"><small>← ' + esc(prev.n) + '</small>' + esc(prev.hito) + '</a>' : '<a href="#/semana/' + n + '"><small>← Semana ' + n + '</small>Resumen de la semana</a>'}
    ${next ? '<a class="r" href="#/semana/' + n + '/' + next.id + '"><small>' + esc(next.n) + ' →</small>' + esc(next.hito) + '</a>' : '<a class="r" href="#/semana/' + n + '"><small>Semana ' + n + ' →</small>Resumen y entrega</a>'}
  </nav>
</div></section>${pie()}`;

  const actualizar = () => {
    const its = tareas(sem).filter(t => t.dia === d.id), tot = minutos(its), dn = minutos(hechos(its));
    document.getElementById('meta-dia').textContent = d.h + (tot ? ' · ' + dn + ' de ' + tot + ' min' : '');
    document.getElementById('fin-dia').innerHTML = tot && dn === tot ? '<div class="celebrate">Día completado. ' + (next ? 'Mañana: ' + esc(next.hito) + '.' : 'Semana terminada.') + '</div>' : '';
    const t = app.querySelector('.daytabs [aria-current] small'), p = pctDia(sem, d.id);
    if (t) t.textContent = p >= 1 ? '✓' : Math.round(p * 100) + '%';
  };
  app.querySelectorAll('.steps input[data-id]').forEach(inp => inp.addEventListener('change', () => {
    const id = inp.dataset.id;
    if (inp.checked) P.pasos[id] = 1; else delete P.pasos[id];
    document.getElementById('li-' + id).classList.toggle('ok', inp.checked);
    guardar(); actualizar();
  }));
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

function paginaRecursos() {
  document.documentElement.style.setProperty('--c', 'var(--g)');
  app.innerHTML = `
<section class="band top"><div class="wrap">
  ${crumbs([['Ruta', '#/'], ['Recursos']])}
  <h1>Recursos</h1>
  <p class="lead">Todos gratuitos y casi todos con práctica en el navegador. Regla 20/80: el recurso es para los 10–12 minutos de teoría y para desatascarte; el resto del tiempo lo pasas en tus datos.</p>
  <div class="cards">${RUTA.BIBLIOTECA.map(b => '<div class="card" style="--c:' + colorDe(b[0]) + '"><h3>' + esc(b[1]) + '</h3><ul>' + b[2].map(k => '<li>' + lk(k) + '</li>').join('') + '</ul></div>').join('')}</div>
</div></section>
<section class="band alt"><div class="wrap">
  <h2>Reglas para usar la IA</h2>
  <ul>
    <li>Primero lo intentas tú. La IA revisa o propone alternativas después.</li>
    <li>Verifica siempre el resultado contra los datos: un número que no cuadra es un error, aunque lo diga la IA.</li>
    <li>En inglés, igual: escribes tú y luego te corrige. Al revés no aprendes.</li>
  </ul>
</div></section>${pie()}`;
}

function paginaAjustes() {
  document.documentElement.style.setProperty('--c', 'var(--g)');
  app.innerHTML = `
<section class="band top"><div class="wrap">
  ${crumbs([['Ruta', '#/'], ['Ajustes']])}
  <h1>Ajustes</h1>
  <h2 style="margin-top:20px">Tu fecha de inicio</h2>
  <p>Las fechas de cada semana y la «semana actual» se calculan desde aquí. Si sigues esta ruta empezando otro día, pon el lunes en que empiezas.</p>
  <div class="field"><label for="f-inicio"><b>Lunes de la semana 1</b></label><input type="date" id="f-inicio" value="${esc(P.inicio)}"></div>
  <h2 style="margin-top:28px">Tema</h2>
  <div class="field"><label for="f-tema"><b>Apariencia</b></label><select id="f-tema">
    <option value="auto"${P.tema === 'auto' ? ' selected' : ''}>Automática (la del sistema)</option>
    <option value="light"${P.tema === 'light' ? ' selected' : ''}>Clara</option>
    <option value="dark"${P.tema === 'dark' ? ' selected' : ''}>Oscura</option></select></div>
</div></section>
<section class="band alt"><div class="wrap">
  <h2>Tu progreso</h2>
  <p>Se guarda solo en este navegador. Para pasarlo del PC al móvil (o hacer una copia), expórtalo en un archivo e impórtalo en el otro dispositivo.</p>
  <div class="btns">
    <button class="btn" id="exportar" type="button">Exportar progreso</button>
    <label class="btn ghost" for="importar" style="cursor:pointer">Importar progreso<input type="file" id="importar" accept="application/json,.json" hidden></label>
    <button class="btn ghost" id="borrar" type="button">Borrar todo el progreso</button>
  </div>
</div></section>
<section class="band"><div class="wrap">
  <h2>Úsala como una app en el móvil</h2>
  <ul>
    <li><b>Android (Chrome):</b> menú ⋮ › «Añadir a pantalla de inicio» o «Instalar aplicación».</li>
    <li><b>iPhone (Safari):</b> botón Compartir › «Añadir a pantalla de inicio».</li>
  </ul>
  <p>Se abre directamente en lo que toca hoy y funciona sin conexión con lo último que hayas visto.</p>
  <h2 style="margin-top:28px">¿Quieres seguir esta ruta?</h2>
  <p>Es gratuita y abierta. Pon tu fecha de inicio arriba y empieza por la semana 1. Si quieres tu propia copia para adaptarla, haz un fork del repositorio en GitHub: el contenido de cada semana está en <code>contenido/semanas/</code> y el calendario en <code>contenido/ruta.js</code>.</p>
</div></section>${pie()}`;

  document.getElementById('f-inicio').addEventListener('change', e => {
    const v = e.target.value; if (!v) return;
    let d = parseISO(v); const dow = (d.getDay() + 6) % 7;
    if (dow) { d = addDays(d, -dow); toast('Ajustado al lunes ' + fmt(d)); }
    P.inicio = toISO(d); e.target.value = P.inicio; guardar(); if (!dow) toast('Fecha de inicio guardada');
  });
  document.getElementById('f-tema').addEventListener('change', e => {
    P.tema = e.target.value; guardar();
    if (P.tema === 'auto') delete document.documentElement.dataset.theme; else document.documentElement.dataset.theme = P.tema;
  });
  document.getElementById('exportar').addEventListener('click', () => {
    const blob = new Blob([JSON.stringify({ app: 'ruta-analista', version: 1, fecha: new Date().toISOString(), ...P }, null, 2)], { type: 'application/json' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'progreso-ruta-' + toISO(new Date()) + '.json'; a.click(); URL.revokeObjectURL(a.href);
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
  app.innerHTML = '<section class="band top"><div class="wrap"><h1>No encuentro esa página</h1><p><a href="#/">Volver a la ruta</a></p></div></section>';
}

/* ---------------- router ---------------- */
function desplazar(id) {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ block: 'start' });
}
async function render() {
  const h = location.hash.replace(/^#\/?/, '');
  const [r, a, b] = h.split('/');
  const seccion = r || 'inicio';
  document.querySelectorAll('[data-nav]').forEach(x => { if (x.dataset.nav === seccion) x.setAttribute('aria-current', 'page'); else x.removeAttribute('aria-current'); });
  document.documentElement.style.removeProperty('--c');
  try {
    if (!r) await paginaInicio();
    else if (r === 'hoy') await irAHoy();
    else if (r === 'semana' && b) await paginaDia(+a, b);
    else if (r === 'semana') await paginaSemana(+a, pendiente);
    else if (r === 'recursos') paginaRecursos();
    else if (r === 'ajustes') paginaAjustes();
    else noEncontrada();
  } catch (err) {
    console.error(err);
    app.innerHTML = '<section class="band top"><div class="wrap"><h1>Algo ha fallado al cargar</h1><p>' + esc(err.message) + '</p><p><a href="#/">Volver a la ruta</a></p></div></section>';
  }
  if (r !== 'hoy') {
    const t = app.querySelector('h1'); document.title = (t ? t.textContent + ' · ' : '') + 'Ruta de analista de datos';
    if (!pendiente) window.scrollTo(0, 0);
  }
  pendiente = null;
}
let pendiente = null; // ancla a la que ir después de cambiar de página (p. ej. «mapa de columnas» desde un día)

// Enlaces internos tipo href="#columnas": van a esa sección de la semana aunque estés en un día.
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]');
  if (!a) return;
  const href = a.getAttribute('href');
  if (href.startsWith('#/')) return;
  e.preventDefault();
  const id = href.slice(1);
  if (document.getElementById(id)) return desplazar(id);
  const m = location.hash.match(/^#\/semana\/(\d+)/);
  if (m) { pendiente = id; location.hash = '#/semana/' + m[1]; }
});

window.addEventListener('hashchange', render);
render();

if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
