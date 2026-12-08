// Genera los archivos de Anki de cada semana a partir de las tarjetas de sus clases.
//   node herramientas/anki.mjs        (desde la carpeta ruta/)
// Escribe datos/semana-NN/anki/tarjetas_semanaN.txt con las 5+5 tarjetas de cada día
// (mazos Datos y English, etiquetas por día y un id fijo para que reimportar no duplique).
// Usa el mismo formato que el botón «descargar las de hoy» de la web.
import { readdirSync, mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const pad = n => String(n).padStart(2, '0');
const limpia = x => String(x).replace(/[\t\r\n]+/g, ' ');

for (const f of readdirSync(join(raiz, 'contenido/semanas')).filter(x => /^semana-\d+\.js$/.test(x)).sort()) {
  const sem = (await import(pathToFileURL(join(raiz, 'contenido/semanas', f)))).default;
  if (!sem.tarjetas) { console.log(f + ': sin tarjetas'); continue; }
  const filas = ['#separator:tab', '#html:true', '#deck column:3', '#tags column:4', '#guid column:5'];
  let n = 0;
  for (const d of sem.dias) {
    const t = sem.tarjetas[d.id]; if (!t) continue;
    for (const [k, mazo, l] of [['datos', 'Datos', 'd'], ['en', 'English', 'e']]) {
      if ((t[k] || []).length !== 5) console.warn(`  aviso: ${f} ${d.id} tiene ${(t[k] || []).length} tarjetas de ${mazo} (deberían ser 5)`);
      (t[k] || []).forEach((c, i) => { n++; filas.push([limpia(c[0]), limpia(c[1]), mazo, `ruta s${pad(sem.num)} s${pad(sem.num)}-${d.id}`, `ruta-s${pad(sem.num)}-${d.id}-${l}${i + 1}`].join('\t')); });
    }
  }
  const dir = join(raiz, 'datos/semana-' + pad(sem.num) + '/anki');
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'tarjetas_semana' + sem.num + '.txt'), filas.join('\n') + '\n');
  console.log(`${f}: ${n} tarjetas › datos/semana-${pad(sem.num)}/anki/tarjetas_semana${sem.num}.txt`);
}
