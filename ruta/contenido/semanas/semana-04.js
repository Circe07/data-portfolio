// Semana 4 · JOINs y subconsultas en PostgreSQL (semana suave de Navidad: 31 dic y 1 ene libres, unas 4 h y media).
// Mismo formato que las semanas 2 y 3:
//   steps: [minutos, título, subtítulo, H({...})]   → pasos con casilla y desplegable
//   ex:    [título, enunciado, resultado esperado, H({...}) opcional, texto del desplegable opcional]
//   mob:   tareas de móvil (cuentan 5 min cada una)
// Todas las cifras de «Deberías ver» salen de ejecutar las consultas en PostgreSQL sobre
// datos/semana-03/movimientos.sql y datos/semana-04/comercios_categorias.sql (comprobadas con script).
import { H, M, enlazador } from '../helpers.js';

const R={
joins:['PostgreSQL: tutorial de JOINs entre tablas (EN)','https://www.postgresql.org/docs/current/tutorial-join.html'],
subq:['PostgreSQL: subconsultas en expresiones (EN)','https://www.postgresql.org/docs/current/functions-subquery.html'],
erd:['DBeaver: diagramas entidad-relación (EN)','https://dbeaver.com/docs/dbeaver/ER-Diagrams/'],
paysim:['Kaggle: PaySim, transacciones sintéticas con fraude','https://www.kaggle.com/datasets/ealaxi/paysim1'],
sqlbolt:['SQLBolt: lecciones interactivas (EN, funcionan en el móvil)','https://sqlbolt.com/'],
lemur:['DataLemur: preguntas de SQL de entrevistas (EN)','https://datalemur.com/questions'],
saylor:['Saylor Academy: PRDV007 Spreadsheets III (examen final gratis)','https://learn.saylor.org/course/PRDV007']};
const a = enlazador(R);

const GUARDA = dia => H({p:[
`En DBeaver, en el editor: <kbd>Ctrl</kbd>+<kbd>A</kbd> y <kbd>Ctrl</kbd>+<kbd>C</kbd>.`,
`En VS Code (o el Bloc de notas), crea <code>semanas/semana-04/mis-ejercicios/${dia}.sql</code> y pega.`,
`En la terminal, desde la carpeta del repo: <code>git add .</code>, <code>git commit -m "Semana 4: ${dia}"</code>, <code>git push</code>.`],
ver:`En GitHub ves <code>semanas/semana-04/mis-ejercicios/${dia}.sql</code> con tus consultas.`});

const DAYS=[
{id:'lun',n:'Lunes',d:'28 dic',h:'1 h',hito:'INNER JOIN',
goal:'Unir tus movimientos con dos tablas nuevas (comercios y presupuestos) y ver qué filas se pierden por el camino.',
note:`<h3>Apunte: JOIN, el BUSCARX de SQL</h3>
<ul><li><b>Un JOIN junta dos tablas por una columna que tienen en común.</b> <code>movimientos JOIN comercios ON movimientos.comercio = comercios.comercio</code> añade a cada movimiento las columnas de su comercio.</li>
<li><b>Es tu BUSCARX de la semana 1</b>, pero para todas las columnas a la vez y sin arrastrar fórmulas.</li>
<li><b>Alias de tabla:</b> <code>FROM movimientos m JOIN comercios c</code>. Después escribes <code>m.gasto</code> o <code>c.canal</code>. Si una columna existe en las dos tablas (aquí <code>comercio</code> y <code>categoria</code>), el alias es obligatorio.</li>
<li><b>INNER JOIN (o JOIN a secas) solo deja las filas que encuentran pareja en las dos tablas.</b> Si un comercio de tus movimientos no está en la tabla de comercios, esas filas desaparecen sin avisar. Por eso, después de un JOIN, cuenta las filas.</li></ul>`,
steps:[
[5,'Lee el apunte de arriba','Fíjate en la última frase: hoy vas a ver filas que desaparecen.'],
[10,'Crea las tablas comercios y categorias','Un catálogo de comercios y un presupuesto mensual por categoría.',H({p:[
`Haz <code>git pull</code> en la carpeta del repo para tener los archivos de la semana 4.`,
`Abre DBeaver y comprueba que sigue tu tabla de la semana 3: en un editor nuevo (<kbd>Ctrl</kbd>+<kbd>]</kbd>), <code>SELECT COUNT(*) FROM movimientos;</code> con <kbd>Ctrl</kbd>+<kbd>Intro</kbd>. Debe dar 373.`,
`Abre <code>ruta/datos/semana-04/comercios_categorias.sql</code> con el Bloc de notas o VS Code, cópialo entero, pégalo en un editor de DBeaver y ejecútalo con <kbd>Alt</kbd>+<kbd>X</kbd>.`,
`Clic derecho en <b>public</b> › <b>Refresh</b> (<kbd>F5</kbd>). En Tables ya hay 3 tablas.`,
`Míralas: <code>SELECT * FROM comercios;</code> y <code>SELECT * FROM categorias;</code>`],
ver:`El script termina con <b>comercios 22</b> y <b>categorias 9</b>. La tabla comercios tiene la columna <code>canal</code> (Tienda, Online, Domiciliación o Transferencia). La tabla categorias tiene <code>grupo</code> (Fijo o Variable) y <code>presupuesto_mensual</code>.`,
err:[`«relation "movimientos" does not exist» en el primer paso: no tienes la tabla de la semana 3. Ejecuta antes <code>ruta/datos/semana-03/movimientos.sql</code> con <kbd>Alt</kbd>+<kbd>X</kbd>.`,
`Si ejecutas el script dos veces no pasa nada: borra las tablas y las vuelve a crear.`]})],
[20,'Tu primer JOIN: el canal de cada movimiento','Juntar movimientos con comercios.',H({p:[
`En un editor nuevo, ejecuta:<br><code>SELECT m.fecha, m.comercio, c.canal, m.gasto FROM movimientos m JOIN comercios c ON m.comercio = c.comercio LIMIT 10;</code>`,
`Ahora cuenta cuántas filas salen del JOIN:<br><code>SELECT COUNT(*) FROM movimientos m JOIN comercios c ON m.comercio = c.comercio;</code>`,
`Gasto por canal:<br><code>SELECT c.canal, SUM(m.gasto) AS gasto, COUNT(*) AS movimientos FROM movimientos m JOIN comercios c ON m.comercio = c.comercio WHERE m.tipo = 'Gasto' GROUP BY c.canal ORDER BY gasto DESC;</code>`],
ver:`La primera fila es el alquiler del 2026-01-01, canal <b>Domiciliación</b>, 850.00. El COUNT da <b>358</b>, no 373: <b>se han perdido 15 filas</b>. Mañana averiguas cuáles. Por canal: Domiciliación <b>11119.61</b> (44), Tienda <b>8934.52</b> (213), Online <b>2379.63</b> (76) y Transferencia <b>223.12</b> (6).`,
err:[`«column reference "comercio" is ambiguous»: la columna está en las dos tablas. Escribe <code>m.comercio</code> o <code>c.comercio</code>.`,
`«missing FROM-clause entry for table "c"»: usas el alias <code>c</code> pero no lo has puesto detrás de <code>comercios</code> en el FROM.`,
`Sale un número enorme de filas: te falta el <code>ON</code>, o la condición del ON no es una igualdad entre las dos tablas.`],
xl:`es <code>=BUSCARX(K2;Comercios!A:A;Comercios!C:C)</code> en una columna nueva, pero de una vez para todas las filas y todas las columnas.`})],
[15,'Presupuesto contra gasto real','Juntar movimientos con categorias.',H({p:[
`<code>SELECT m.categoria, SUM(m.gasto) AS gasto, k.presupuesto_mensual * 11 AS presupuesto FROM movimientos m JOIN categorias k ON m.categoria = k.categoria GROUP BY m.categoria, k.presupuesto_mensual ORDER BY m.categoria;</code>`,
`Fíjate en el GROUP BY: <code>k.presupuesto_mensual</code> también está, porque aparece en el SELECT sin función de agregado (la regla de oro de la semana 3).`,
`Multiplicamos por 11 porque tus datos van de enero a noviembre.`],
ver:`<b>8</b> filas. Compras: gasto <b>2218.76</b> contra un presupuesto de <b>1650.00</b>. Restaurantes: <b>2078.14</b> contra <b>1650.00</b>. Vivienda cuadra exacto: <b>9350.00</b> y 9350.00. No salen Transferencias ni Ingresos: no están en la tabla de presupuestos.`,
err:[`«column "k.presupuesto_mensual" must appear in the GROUP BY clause»: añádelo al GROUP BY.`],
xl:`sería una columna con BUSCARX del presupuesto en tu hoja Resumen, al lado de cada categoría.`})],
[10,'Guarda tus consultas e importa las tarjetas','Primero el .sql al repo; luego Anki.',H({p:[
`Copia tus consultas a <code>semanas/semana-04/mis-ejercicios/lunes.sql</code> y súbelo con <code>git add .</code>, <code>git commit -m "Semana 4: lunes"</code>, <code>git push</code>.`,
`En Anki de escritorio: ${M('Archivo › Importar')} y elige <code>ruta/datos/semana-04/anki/tarjetas_semana4.txt</code>. Solo pulsa Importar.`,
`Repasa las 10 de hoy y sincroniza.`]})]],
ex:[['Ejercicio 1: escríbelo tú','<ol><li>¿Cuántos movimientos son del canal Online?</li><li>¿Qué comercio Online tiene más gasto, y cuánto?</li><li>¿Cuánto has gastado en las categorías del grupo Fijo y cuánto en las del grupo Variable?</li></ol>',
'1: 76. 2: Amazon, 1114.34. 3: Fijo 11405.39 y Variable 11256.21 (las Transferencias no entran porque no están en la tabla categorias).',
H({p:[`1: <code>SELECT COUNT(*) FROM movimientos m JOIN comercios c ON m.comercio = c.comercio WHERE c.canal = 'Online';</code>`,
`2: <code>SELECT m.comercio, SUM(m.gasto) AS gasto FROM movimientos m JOIN comercios c ON m.comercio = c.comercio WHERE c.canal = 'Online' GROUP BY m.comercio ORDER BY gasto DESC;</code>`,
`3: <code>SELECT k.grupo, SUM(m.gasto) FROM movimientos m JOIN categorias k ON m.categoria = k.categoria GROUP BY k.grupo;</code>`]}),'Ver las consultas']],
mob:['SQLBolt en el móvil: lección 6 («Multi-table queries with JOINs»)','Inglés: un episodio de BBC 6 Minute English']},

{id:'mar',n:'Martes',d:'29 dic',h:'1 h',hito:'LEFT JOIN',
goal:'Encontrar las filas que no tienen pareja: lo que se pierde en un INNER JOIN y lo que sobra en cada tabla.',
note:`<h3>Apunte: LEFT JOIN y anti-join</h3>
<ul><li><b>LEFT JOIN deja todas las filas de la tabla de la izquierda</b> (la del FROM), tengan pareja o no. Donde no hay pareja, las columnas de la otra tabla salen vacías (<code>NULL</code>).</li>
<li><b>Anti-join:</b> LEFT JOIN + <code>WHERE otra_tabla.columna IS NULL</code>. Devuelve lo que está en una tabla y no en la otra. Sirve para controles de calidad: «movimientos sin comercio en el catálogo», «clientes sin ninguna compra».</li>
<li><b>NULL no es 0 ni texto vacío:</b> es «no se sabe». Se pregunta con <code>IS NULL</code> o <code>IS NOT NULL</code>, nunca con <code>= NULL</code>.</li>
<li><b>Regla práctica:</b> si no te pueden faltar filas de la tabla principal, usa LEFT JOIN y comprueba los NULL.</li></ul>`,
steps:[
[5,'Lee el apunte','Fíjate en el IS NULL: es la clave del anti-join.'],
[15,'¿Qué 15 filas se perdieron ayer?','LEFT JOIN y búsqueda de los NULL.',H({p:[
`<code>SELECT COUNT(*) FROM movimientos m LEFT JOIN comercios c ON m.comercio = c.comercio;</code>`,
`Ahora quédate solo con las que no encontraron pareja:<br><code>SELECT m.comercio, COUNT(*) FROM movimientos m LEFT JOIN comercios c ON m.comercio = c.comercio WHERE c.comercio IS NULL GROUP BY m.comercio;</code>`],
ver:`El LEFT JOIN da <b>373</b> filas: no se pierde ninguna. Las que no tienen pareja son <b>Farmacia, 15</b>: falta en el catálogo de comercios. Es justo la diferencia entre 373 y 358.`,
err:[`Da 0 filas: has escrito <code>= NULL</code>. Tiene que ser <code>IS NULL</code>.`,
`Da 373 filas en la segunda consulta: has puesto el IS NULL sobre una columna de <code>m</code>. Tiene que ser una columna de la tabla de la derecha (<code>c</code>).`],
xl:`es lo que pasaba con BUSCARX cuando devolvía «REVISAR»: el comercio no estaba en el mapa.`})],
[15,'Lo que sobra en cada tabla (anti-joins)','Comercios sin usar, categorías sin gasto y gasto sin presupuesto.',H({p:[
`Comercios del catálogo que nunca has usado:<br><code>SELECT c.comercio, c.categoria FROM comercios c LEFT JOIN movimientos m ON c.comercio = m.comercio WHERE m.id_movimiento IS NULL;</code>`,
`Categorías con presupuesto pero sin ningún movimiento:<br><code>SELECT k.categoria FROM categorias k LEFT JOIN movimientos m ON k.categoria = m.categoria WHERE m.id_movimiento IS NULL;</code>`,
`Categorías de tus movimientos que no tienen presupuesto:<br><code>SELECT DISTINCT m.categoria FROM movimientos m LEFT JOIN categorias k ON m.categoria = k.categoria WHERE k.categoria IS NULL;</code>`],
ver:`Comercios sin usar: <b>Carrefour, Decathlon y Uber</b>. Categoría sin movimientos: <b>Ocio</b>. Categorías sin presupuesto: <b>Ingresos y Transferencias</b>.`,
err:[`Fíjate en qué tabla va en el FROM: es la tabla de la que quieres ver todo. En la primera consulta es <code>comercios</code>, no <code>movimientos</code>.`]})],
[15,'Noviembre: ¿en qué te pasaste del presupuesto?','Un INNER JOIN con WHERE y una columna calculada.',H({p:[
`<code>SELECT m.categoria, SUM(m.gasto) AS gasto, k.presupuesto_mensual, SUM(m.gasto) - k.presupuesto_mensual AS desvio FROM movimientos m JOIN categorias k ON m.categoria = k.categoria WHERE m.mes = '2026-11' GROUP BY m.categoria, k.presupuesto_mensual ORDER BY desvio DESC;</code>`,
`Desvío positivo = te pasaste. Negativo = te sobró.`],
ver:`<b>8</b> categorías. La que más se pasa es <b>Compras</b>: 342.50 contra 150, desvío <b>192.50</b>. La que más ahorra es <b>Supermercado</b>: 351.48 contra 450, desvío <b>-98.52</b>.`,
err:[`Sale vacío: el mes va entre comillas y con guion: <code>'2026-11'</code>.`]})],
[10,'Guarda y sube','Tu archivo martes.sql al repo.',GUARDA('martes')]],
ex:[['Ejercicio 2: escríbelo tú','<ol><li>¿Cuántos movimientos quedan fuera si haces JOIN con la tabla categorias? Hazlo con un anti-join.</li><li>¿En cuántos meses te pasaste del presupuesto de Restaurantes (150 €)?</li><li>Con un anti-join, ¿cuánto suman los gastos de los movimientos que no están en el catálogo de comercios?</li></ol>',
'1: 25 (los 11 de Ingresos y los 14 de Transferencias). 2: en 8 de los 11 meses. 3: 227.84 (todo Farmacia).',
H({p:[`1: <code>SELECT COUNT(*) FROM movimientos m LEFT JOIN categorias k ON m.categoria = k.categoria WHERE k.categoria IS NULL;</code>`,
`2: <code>SELECT mes, SUM(gasto) FROM movimientos WHERE categoria = 'Restaurantes' GROUP BY mes HAVING SUM(gasto) &gt; 150;</code> y cuenta las filas (o envuélvela en <code>SELECT COUNT(*) FROM (…) t</code>).`,
`3: <code>SELECT SUM(m.gasto) FROM movimientos m LEFT JOIN comercios c ON m.comercio = c.comercio WHERE c.comercio IS NULL;</code>`]}),'Ver las consultas']],
mob:['SQLBolt en el móvil: lecciones 7 y 8 («OUTER JOINs» y «A short note on NULLs»)','Inglés: escribe en inglés qué hace un anti-join (una frase)']},

{id:'mie',n:'Miércoles',d:'30 dic',h:'1 h 30',hito:'Modelo P2',
goal:'Aprender subconsultas y diseñar las tablas del proyecto 2 (fraude en pagos), que empieza la semana que viene.',
note:`<h3>Apunte: subconsultas y el proyecto 2</h3>
<ul><li><b>Una subconsulta es un SELECT dentro de otro</b>, entre paréntesis. Tres usos: un número para comparar (<code>WHERE gasto &gt; (SELECT AVG(gasto) …)</code>), una lista (<code>WHERE comercio IN (SELECT comercio …)</code>) o una tabla temporal (<code>FROM (SELECT …) AS t</code>).</li>
<li><b>Proyecto 2:</b> qué tipos de operación, importes y horas concentran el fraude, y qué reglas lo detectarían antes. Es uno de tus dos proyectos estrella.</li>
<li><b>Los datos:</b> PaySim, unos 6,3 millones de operaciones de dinero móvil, sintéticas pero creadas a partir de registros reales, con una marca de fraude. Viene en una sola tabla plana de 11 columnas.</li>
<li><b>Hoy diseñas cómo quedaría bien modelado.</b> Lo tuyo: separar cuentas, tipos de operación y transacciones, con sus claves.</li>
<li><b>Hoy, ligero:</b> hora y media. Mañana y pasado, libres.</li></ul>`,
steps:[
[25,'Subconsultas','Comparar con una media, filtrar con una lista y agrupar dos veces.',H({p:[
`Gastos por encima del gasto medio:<br><code>SELECT COUNT(*) FROM movimientos WHERE tipo = 'Gasto' AND gasto &gt; (SELECT AVG(gasto) FROM movimientos WHERE tipo = 'Gasto');</code>`,
`Movimientos de comercios Online, sin JOIN:<br><code>SELECT COUNT(*), SUM(gasto) FROM movimientos WHERE comercio IN (SELECT comercio FROM comercios WHERE canal = 'Online');</code>`,
`La media del gasto mensual (primero sumas por mes, luego haces la media de esas sumas):<br><code>SELECT ROUND(AVG(gasto_mes), 2) AS media_mensual, MAX(gasto_mes), MIN(gasto_mes) FROM (SELECT mes, SUM(gasto) AS gasto_mes FROM movimientos GROUP BY mes) AS t;</code>`],
ver:`La primera da <b>65</b> gastos: la media (64.65) está inflada por los alquileres, así que pocos la superan. La segunda: <b>76</b> movimientos y <b>2379.63</b>, lo mismo que con el JOIN del lunes. La tercera: media mensual <b>2080.43</b>, máximo <b>2391.41</b> y mínimo <b>1894.73</b>.`,
err:[`«subquery in FROM must have an alias»: falta el <code>AS t</code> después del paréntesis.`,
`«more than one row returned by a subquery used as an expression»: la subconsulta de un <code>&gt;</code> tiene que devolver un solo número. Si devuelve una lista, usa <code>IN</code>.`],
xl:`la primera es como poner <code>=PROMEDIO(O2:O374)</code> en una celda y filtrar con esa celda.`})],
[10,'Mira cómo son los datos de PaySim','Sin descargarlos todavía: lee la descripción.',H({p:[
`Abre ${a('paysim')} y baja hasta la descripción (está en inglés).`,
`Las 11 columnas: <code>step</code> (hora de la simulación, de 1 a 744: 30 días), <code>type</code> (CASH_IN, CASH_OUT, DEBIT, PAYMENT o TRANSFER), <code>amount</code>, <code>nameOrig</code> y <code>nameDest</code> (cuenta de origen y de destino), cuatro saldos (antes y después, del origen y del destino), <code>isFraud</code> y <code>isFlaggedFraud</code> (lo que el sistema marcó: intentos de transferir más de 200.000 de una vez).`,
`Fíjate: las cuentas de destino que empiezan por <b>M</b> son comercios (merchants) y las que empiezan por <b>C</b>, clientes.`]})],
[30,'Diseña el modelo del proyecto 2','Escríbelo tú, como harías en MySQL.',H({p:[
`En un editor nuevo, crea un esquema aparte para que el proyecto no se mezcle con tus prácticas: <code>CREATE SCHEMA p2;</code>`,
`Escribe los <code>CREATE TABLE</code> de tu diseño dentro de ese esquema (<code>p2.nombre_tabla</code>). Como mínimo: una tabla de <b>cuentas</b> (id y tipo cliente o comercio), una de <b>tipos de operación</b> y una de <b>transacciones</b> con claves ajenas a las otras dos.`,
`Nombres en minúscula y con guion bajo (<code>cuenta_origen</code>), no como en el CSV (<code>nameOrig</code>). Para el fraude, <code>BOOLEAN</code>.`,
`Ejecuta el script con <kbd>Alt</kbd>+<kbd>X</kbd>. Las tablas se quedan vacías: se llenan en la semana 6.`,
`Si quieres comparar, en «Si algo falla» tienes una solución posible. Mírala después de escribir la tuya.`],
ver:`Al refrescar (<kbd>F5</kbd>) aparece el esquema <b>p2</b> con tus tablas dentro.`,
err:[`«schema "p2" does not exist»: ejecuta primero <code>CREATE SCHEMA p2;</code>.`,
`<b>Una solución posible:</b> <code>p2.cuentas (id_cuenta TEXT PRIMARY KEY, tipo_cuenta CHAR(1) NOT NULL)</code> con C o M; <code>p2.tipos_operacion (tipo TEXT PRIMARY KEY)</code>; <code>p2.transacciones (id_transaccion BIGSERIAL PRIMARY KEY, step INTEGER NOT NULL, tipo TEXT REFERENCES p2.tipos_operacion, importe NUMERIC(14,2) NOT NULL, cuenta_origen TEXT REFERENCES p2.cuentas, cuenta_destino TEXT REFERENCES p2.cuentas, saldo_origen_antes NUMERIC(14,2), saldo_origen_despues NUMERIC(14,2), saldo_destino_antes NUMERIC(14,2), saldo_destino_despues NUMERIC(14,2), es_fraude BOOLEAN NOT NULL, marcada_fraude BOOLEAN NOT NULL)</code>.`]})],
[10,'Saca el diagrama y súbelo','Un diagrama entidad-relación para el README del proyecto.',H({p:[
`En el panel de la izquierda, haz doble clic en el esquema <b>p2</b> y abre la pestaña <b>Diagram</b>. Verás tus tablas unidas por flechas (las claves ajenas).`,
`Clic derecho en un hueco del diagrama › <b>Save diagram as…</b> y guárdalo como <code>proyectos/P2-fraude-transacciones/modelo.png</code>.`,
`Guarda tu script como <code>proyectos/P2-fraude-transacciones/modelo.sql</code>.`,
`<code>git add .</code>, <code>git commit -m "P2: modelo de datos"</code>, <code>git push</code>.`],
ver:`En GitHub, la carpeta del proyecto 2 tiene <code>modelo.png</code> con tus 3 tablas (o más) y sus relaciones. Más ayuda: ${a('erd')}.`,
err:[`No hay flechas en el diagrama: tus tablas no tienen <code>REFERENCES</code>. Añade las claves ajenas y vuelve a crear las tablas.`]})],
[10,'Descarga PaySim','Para el miércoles de la semana que viene. Pesa bastante, por eso se descarga hoy.',H({p:[
`En ${a('paysim')}, pulsa <b>Download</b>. Kaggle te pide entrar con una cuenta: créala gratis (con Google o con tu correo). La contraseña y el código de verificación los pones tú.`,
`Se descarga un .zip. Descomprímelo: dentro hay un solo .csv (se llama algo como <code>PS_2017…_log.csv</code>).`,
`Cámbiale el nombre a <code>paysim.csv</code> y muévelo a <code>C:\\Users\\Public</code> (en el Explorador: Este equipo › Disco local C: › Usuarios › Público). Desde esa carpeta podrá leerlo PostgreSQL.`,
`No lo subas a GitHub: pesa demasiado. Solo vive en tu PC.`],
ver:`<code>C:\\Users\\Public\\paysim.csv</code>, de cerca de 500 MB.`,
err:[`Si la descarga se corta, vuelve a pulsar Download. Si no te deja crear la cuenta hoy, hazlo cualquier día antes del miércoles 6.`]})],
[5,'Guarda tus subconsultas','Tu archivo miercoles.sql al repo.',GUARDA('miercoles')]],
ex:[['Ejercicio 3: escríbelo tú','<ol><li>Con una subconsulta y <code>NOT IN</code>: ¿cuántos movimientos son de comercios que no están en el catálogo?</li><li>¿Cuál es el gasto más grande sin contar el alquiler, y de qué comercio? Usa una subconsulta con <code>MAX</code>.</li><li>¿Cuántos gastos de Supermercado están por encima de la media de Supermercado?</li></ol>',
'1: 15 (Farmacia). 2: 146.26, de Endesa. 3: 60.',
H({p:[`1: <code>SELECT COUNT(*) FROM movimientos WHERE comercio NOT IN (SELECT comercio FROM comercios);</code>`,
`2: <code>SELECT comercio, gasto FROM movimientos WHERE gasto = (SELECT MAX(gasto) FROM movimientos WHERE comercio &lt;&gt; 'Alquiler');</code>`,
`3: <code>SELECT COUNT(*) FROM movimientos WHERE categoria = 'Supermercado' AND gasto &gt; (SELECT AVG(gasto) FROM movimientos WHERE categoria = 'Supermercado');</code>`]}),'Ver las consultas']],
mob:['Anki: los dos mazos','Inglés: lee la descripción de PaySim en Kaggle y apunta 3 palabras que no conozcas']},

{id:'jue',n:'Jueves',d:'31 dic',h:'Libre',hito:'Nochevieja',
goal:'Libre. Feliz Nochevieja.',
note:'',steps:[],ex:[],mob:['Opcional: Anki 5 minutos, solo si te apetece']},

{id:'vie',n:'Viernes',d:'1 ene',h:'Libre',hito:'Año nuevo',
goal:'Libre. Feliz año nuevo. El reto de la semana pasa al sábado.',
note:'',steps:[],ex:[],mob:['Opcional: Anki 5 minutos, solo si te apetece']},

{id:'sab',n:'Sábado',d:'2 ene',h:'1 h',hito:'Reto JOINs',
goal:'Unir tres tablas en una consulta y superar el reto de 8 preguntas con reloj.',
note:`<h3>Apunte: JOIN de tres tablas</h3>
<ul><li><b>Se encadenan:</b> <code>FROM movimientos m JOIN comercios c ON m.comercio = c.comercio JOIN categorias k ON c.categoria = k.categoria</code>. Cada JOIN lleva su propio ON.</li>
<li><b>Cada INNER JOIN puede perder filas.</b> Con dos JOINs pierdes las que no tienen pareja en cualquiera de las dos tablas. Cuenta siempre las filas.</li>
<li><b>En el proyecto 2 harás esto mismo:</b> transacciones con cuentas y con tipos de operación.</li></ul>`,
steps:[
[10,'JOIN de tres tablas','Movimientos, comercios y categorías en una sola consulta.',H({p:[
`<code>SELECT c.canal, k.grupo, SUM(m.gasto) AS gasto FROM movimientos m JOIN comercios c ON m.comercio = c.comercio JOIN categorias k ON c.categoria = k.categoria GROUP BY c.canal, k.grupo ORDER BY gasto DESC;</code>`,
`Cuenta cuántas filas sobreviven a los dos JOINs: <code>SELECT COUNT(*) FROM movimientos m JOIN comercios c ON m.comercio = c.comercio JOIN categorias k ON c.categoria = k.categoria;</code>`],
ver:`<b>4</b> combinaciones: Domiciliación y Fijo <b>11119.61</b>, Tienda y Variable <b>8934.52</b>, Online y Variable <b>2093.85</b>, Online y Fijo <b>285.78</b> (Netflix y Spotify). El COUNT da <b>333</b>: se pierden Farmacia (no está en comercios), y Bizum y la nómina (sus categorías no están en categorias).`})],
[25,'Reto cronometrado: ejercicio 4','Sin IA y sin mirar soluciones. Si una pregunta te bloquea más de 4 minutos, pasa a la siguiente.',H({p:[
`Abre un editor nuevo y escribe <code>-- Reto semana 4</code> en la primera línea.`,
`Para cada pregunta, escribe <code>-- 1</code>, <code>-- 2</code>… y debajo tu consulta. Apunta la respuesta en el mismo comentario.`,
`Temporizador de 25 minutos y adelante.`]})],
[10,'Corrige con las soluciones','Entiende cada fallo y vuelve a escribir la consulta sin mirar.',H({p:[
`Abre <code>ruta/datos/semana-04/soluciones_reto_sabado.txt</code>. Tiene la respuesta y la consulta de cada pregunta.`,
`Si tu consulta es distinta pero da el mismo resultado, está bien.`]})],
[10,'Guarda, sube y cierra la semana','Tu reto al repo y la semana marcada.',H({p:[
`Copia el reto y el JOIN de tres tablas a <code>semanas/semana-04/mis-ejercicios/sabado.sql</code>.`,
`<code>git add .</code>, <code>git commit -m "Semana 4: reto JOINs"</code>, <code>git push</code>.`,
`Marca la semana 4 como completada aquí abajo.`]})],
[5,'Opcional: ejercicios extra de entrevista','Solo si te apetece seguir.',H({p:[
`En ${a('lemur')}, filtra por dificultad <b>Easy</b> y prueba los que hablen de JOIN. Están en inglés y son preguntas reales de entrevistas.`,
`Cuenta para el hito 2 (60 ejercicios de SQL en la semana 7): apunta cuántos llevas.`]})]],
ex:[['Ejercicio 4: reto de 8 consultas en 25 minutos','<ol><li>¿Cuánto has gastado Online en categorías del grupo Variable?</li><li>¿Qué 3 comercios de canal Tienda tienen más gasto?</li><li>¿En qué meses te pasaste del presupuesto de Supermercado (450 €)?</li><li>Los comercios del catálogo que nunca has usado, con el presupuesto mensual de su categoría.</li><li>¿Cuántos gastos de Restaurantes superan la media de Restaurantes?</li><li>¿Qué 3 categorías se pasan más del presupuesto en los 11 meses (gasto menos presupuesto por 11)?</li><li>¿En qué mes gastaste más en el canal Online, y cuánto?</li><li>¿Cuántos meses tuvieron un gasto total por encima de la media mensual? Usa una subconsulta.</li></ol>',
'Las soluciones están en soluciones_reto_sabado.txt. Objetivo: 6 de 8.',
H({p:[`<b>1, 2 y 4</b>: JOIN de tres tablas (o LEFT JOIN para la 4).`,`<b>3 y 6</b>: JOIN con categorias y GROUP BY; la 3 con HAVING.`,`<b>5 y 8</b>: una subconsulta que calcula la media.`,`<b>7</b>: JOIN con comercios, GROUP BY mes, ORDER BY … DESC y LIMIT 1.`]}),'Ver pistas (sin soluciones)']],
mob:['SQLBolt en el móvil: lección 12 («Order of execution of a Query»)','Inglés: busca «INNER JOIN vs LEFT JOIN» y lee la primera explicación']},

{id:'dom',n:'Domingo',d:'3 ene',h:'Libre',hito:'Descanso',
goal:'Descansar. La semana que viene empieza el proyecto 2.',
note:`<h3>Opcional: el segundo certificado de hojas de cálculo</h3>
<ul><li><b>Saylor Academy PRDV007 Spreadsheets III</b> evalúa gráficos, líneas de tendencia y funciones de base de datos. Va después del PRDV006 de la semana 2.</li>
<li><b>Es gratis</b> y puedes ir directo al examen final. Se aprueba con un 70 %. Está en inglés.</li>
<li>Si hoy prefieres descansar, hazlo otro día. No corre prisa.</li></ul>`,
steps:[
[60,'Opcional: examen Saylor PRDV007 Spreadsheets III','Solo si te apetece. Si no, descansa.',H({p:[
`Ve a ${a('saylor')}, entra con tu cuenta de Saylor (la de la semana 2) y pulsa <b>Enroll me</b>.`,
`Hojea el temario 5 minutos para ver qué preguntan.`,
`Abre el examen final (Final Exam) y sigue las instrucciones de la página para la supervisión por webcam.`,
`Ten Excel abierto para probar si dudas.`,
`Al terminar, guarda el certificado en <code>certificaciones/</code> de tu repo.`],
ver:`Una nota de 70 % o más y el certificado descargable en tu perfil de Saylor.`,
err:[`Si no llegas al 70 %, apunta lo que fallaste y repítelo pasados 7 días.`]})]],
ex:[],mob:['Opcional: Anki 5 minutos, solo si te apetece']}];

const COLS=[
['movimientos','la de la semana 3: 373 filas','id_movimiento, fecha, concepto, comercio, categoria, mes, tipo, importe, gasto','—'],
['comercios.comercio','nombre del comercio (clave)','une con movimientos.comercio','22 filas; falta Farmacia y sobran Carrefour, Decathlon y Uber'],
['comercios.categoria','categoría del comercio','une con categorias.categoria','—'],
['comercios.canal','Tienda, Online, Domiciliación o Transferencia','—','—'],
['categorias.categoria','nombre de la categoría (clave)','une con movimientos.categoria','9 filas; faltan Ingresos y Transferencias, sobra Ocio'],
['categorias.grupo','Fijo o Variable','—','—'],
['categorias.presupuesto_mensual','euros al mes','× 11 para enero-noviembre','—']];

const CHEAT=[
['JOIN … ON','Juntar dos tablas por una columna común (INNER: solo las que tienen pareja)','BUSCARX','FROM movimientos m JOIN comercios c ON m.comercio = c.comercio'],
['LEFT JOIN','Todas las filas de la izquierda; NULL donde no hay pareja','BUSCARX con «REVISAR» si no encuentra','FROM movimientos m LEFT JOIN comercios c ON …'],
['Anti-join','Lo que está en una tabla y no en la otra','Filtrar los «REVISAR»','LEFT JOIN … WHERE c.comercio IS NULL'],
['IS NULL / IS NOT NULL','Preguntar si falta un valor (nunca = NULL)','ESBLANCO','WHERE c.canal IS NULL'],
['Alias de tabla','Nombre corto para una tabla','—','FROM movimientos m'],
['Subconsulta escalar','Un número calculado dentro de otra consulta','Una celda con =PROMEDIO()','WHERE gasto &gt; (SELECT AVG(gasto) FROM movimientos)'],
['IN (SELECT …)','Filtrar con una lista calculada','—','WHERE comercio IN (SELECT comercio FROM comercios WHERE canal = \'Online\')'],
['FROM (SELECT …) AS t','Usar un resultado como si fuera una tabla','Una hoja auxiliar','SELECT AVG(g) FROM (SELECT mes, SUM(gasto) AS g FROM movimientos GROUP BY mes) AS t'],
['CREATE SCHEMA','Una carpeta para agrupar tablas','Un libro aparte','CREATE SCHEMA p2;'],
['REFERENCES','Clave ajena: une una columna con la clave de otra tabla','—','cuenta_origen TEXT REFERENCES p2.cuentas'],
['ER diagram','Diagrama entidad-relación (DBeaver › pestaña Diagram)','—','—']];

// Tarjetas de repaso de cada clase: 5 de datos y 5 de inglés por día, ya hechas.
const TARJETAS={
lun:{datos:[
['¿Qué hace un JOIN?','Junta dos tablas por una columna común: a cada fila le añade las columnas de su pareja en la otra tabla. Es el BUSCARX de SQL.'],
['INNER JOIN: ¿qué pasa con las filas que no tienen pareja?','Desaparecen sin avisar. Después de un JOIN, cuenta las filas.'],
['Gasto por canal (movimientos + comercios)','<code>SELECT c.canal, SUM(m.gasto) FROM movimientos m JOIN comercios c ON m.comercio = c.comercio GROUP BY c.canal;</code>'],
['«column reference "comercio" is ambiguous»','La columna existe en las dos tablas: escribe el alias delante (<code>m.comercio</code>).'],
['¿Para qué sirve el alias de tabla (<code>movimientos m</code>)?','Para escribir menos y para decir de qué tabla es cada columna (<code>m.gasto</code>, <code>c.canal</code>).']],
en:[
['<b>Join</b> the transactions table <b>with</b> the merchants table.','Une la tabla de movimientos con la de comercios.'],
['Rows without a <b>match</b> are dropped.','Las filas sin pareja se descartan.'],
['Always check the <b>row count</b> after a join.','Comprueba siempre el número de filas después de un JOIN.'],
['We spent more than the <b>budget</b> on shopping.','Gastamos más que el presupuesto en compras.'],
['Each merchant belongs to a <b>channel</b>: online or in-store.','Cada comercio pertenece a un canal: online o tienda.']]},

mar:{datos:[
['LEFT JOIN: ¿qué filas deja?','Todas las de la tabla de la izquierda (la del FROM). Donde no hay pareja, las columnas de la otra tabla salen NULL.'],
['¿Qué es un anti-join?','LEFT JOIN + <code>WHERE otra.columna IS NULL</code>: lo que está en una tabla y no en la otra.'],
['¿Por qué <code>WHERE x = NULL</code> no funciona?','NULL no es un valor, es «no se sabe». Se pregunta con <code>IS NULL</code> o <code>IS NOT NULL</code>.'],
['Comercios del catálogo sin ningún movimiento','<code>SELECT c.comercio FROM comercios c LEFT JOIN movimientos m ON c.comercio = m.comercio WHERE m.id_movimiento IS NULL;</code>'],
['¿Para qué sirve un anti-join en el trabajo?','Controles de calidad: movimientos sin comercio en el catálogo, clientes sin compras, cuentas sin titular.']],
en:[
['A <b>left join</b> keeps every row from the left table.','Un LEFT JOIN conserva todas las filas de la tabla de la izquierda.'],
['The value is <b>missing</b>, so it shows as NULL.','El valor falta, así que sale como NULL.'],
['This <b>data quality check</b> finds orphan records.','Este control de calidad encuentra registros huérfanos.'],
['Three merchants have <b>no transactions</b> at all.','Tres comercios no tienen ningún movimiento.'],
['We went <b>over budget</b> in November.','Nos pasamos del presupuesto en noviembre.']]},

mie:{datos:[
['Gastos por encima de la media, con subconsulta','<code>WHERE gasto &gt; (SELECT AVG(gasto) FROM movimientos WHERE tipo = \'Gasto\')</code>'],
['Subconsulta en el FROM: ¿qué le falta casi siempre a quien empieza?','El alias: <code>FROM (SELECT …) AS t</code>. Sin él, error.'],
['«more than one row returned by a subquery used as an expression»','La subconsulta de un <code>=</code> o <code>&gt;</code> devuelve varias filas. Usa <code>IN</code> o haz que devuelva un solo valor.'],
['¿Para qué sirve <code>CREATE SCHEMA p2</code>?','Para agrupar las tablas de un proyecto aparte, como una carpeta. Se usan como <code>p2.transacciones</code>.'],
['PaySim: ¿qué significan los prefijos C y M de las cuentas?','C = cliente (customer); M = comercio (merchant).']],
en:[
['A <b>subquery</b> is a query <b>nested</b> inside another query.','Una subconsulta es una consulta anidada dentro de otra.'],
['Every transaction has a <b>source account</b> and a <b>destination account</b>.','Cada transacción tiene una cuenta de origen y una de destino.'],
['The <b>foreign key</b> links each transaction to an account.','La clave ajena une cada transacción con una cuenta.'],
['I drew an <b>ER diagram</b> of the data model.','He dibujado un diagrama entidad-relación del modelo de datos.'],
['The dataset is <b>synthetic</b> but based on real logs.','El dataset es sintético pero está basado en registros reales.']]},

sab:{datos:[
['JOIN de tres tablas: ¿cuántos ON hacen falta?','Uno por cada JOIN: <code>… JOIN comercios c ON … JOIN categorias k ON …</code>'],
['¿Por qué un JOIN de tres tablas puede dar menos filas que dos?','Cada INNER JOIN quita las filas sin pareja en su tabla: las pérdidas se suman.'],
['Orden de ejecución con JOIN','FROM y JOINs → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT'],
['Meses en que Supermercado superó su presupuesto','JOIN con categorias, <code>GROUP BY m.mes, k.presupuesto_mensual HAVING SUM(m.gasto) &gt; k.presupuesto_mensual</code>'],
['INNER JOIN o LEFT JOIN: regla práctica','Si no te pueden faltar filas de la tabla principal, LEFT JOIN y revisa los NULL.']],
en:[
['I <b>chained</b> three tables in one query.','He encadenado tres tablas en una consulta.'],
['What is the difference between an <b>inner join</b> and a <b>left join</b>?','¿Qué diferencia hay entre un INNER JOIN y un LEFT JOIN?'],
['The <b>result set</b> has 333 rows.','El resultado tiene 333 filas.'],
['I <b>timed myself</b> on eight queries.','Me cronometré con ocho consultas.'],
['Happy <b>New Year</b>! Next week I start the fraud project.','¡Feliz año nuevo! La semana que viene empiezo el proyecto de fraude.']]}};

export default {
  num: 4,
  titulo: 'JOINs y subconsultas: tus gastos con comercios y presupuestos, y el modelo del proyecto 2',
  resumen: 'Semana suave de Navidad: unas 4 horas y media, con el jueves 31 y el viernes 1 libres. Unes tus movimientos con un catálogo de comercios y una tabla de presupuestos para aprender INNER JOIN, LEFT JOIN y anti-joins. El miércoles, ligero, ves subconsultas, diseñas las tablas del proyecto 2 (fraude en pagos) y descargas sus datos. El reto pasa al sábado.',
  entregables: [
    'Tablas comercios y categorias cargadas en PostgreSQL',
    'Modelo de datos del proyecto 2: modelo.sql y modelo.png en proyectos/P2-fraude-transacciones',
    'PaySim descargado en C:\\Users\\Public\\paysim.csv',
    'Tus consultas en semanas/semana-04/mis-ejercicios (lunes, martes, miércoles y sábado)',
    'Reto del sábado resuelto (al menos 6 de 8)',
  ],
  archivos: [
    ['comercios_categorias.sql', 'datos/semana-04/comercios_categorias.sql', 'Crea las tablas comercios (22 filas) y categorias (9 filas). Se ejecuta en DBeaver con Alt+X'],
    ['movimientos.sql', 'datos/semana-03/movimientos.sql', 'Solo si ya no tienes la tabla movimientos de la semana 3'],
    ['Tarjetas de cada clase', 'datos/semana-04/anki/tarjetas_semana4.txt', '5 de datos y 5 de inglés por clase, para importar en Anki (Archivo › Importar)'],
    ['Soluciones del reto', 'datos/semana-04/soluciones_reto_sabado.txt', 'No lo abras hasta terminar el reto del sábado'],
  ],
  antes: `<p><b>Semana suave:</b> lunes, martes, miércoles (hora y media) y sábado. <b>El jueves 31 y el viernes 1 son libres</b>, así que el reto pasa al sábado.</p>
<p><b>Necesitas tu tabla movimientos de la semana 3.</b> Si ya no la tienes, ejecuta otra vez <code>datos/semana-03/movimientos.sql</code> en DBeaver.</p>
<p><b>Datos nuevos, pequeños:</b> un catálogo de 22 comercios con su canal de pago y una tabla de 9 categorías con su presupuesto mensual. Están hechos a propósito con huecos (un comercio que falta, categorías sin presupuesto) para que veas qué hace cada tipo de JOIN con ellos.</p>
<p><b>El miércoles empieza el proyecto 2</b> (fraude en pagos), uno de tus dos proyectos estrella: diseñas sus tablas y descargas los datos de Kaggle. Para descargarlos hace falta una cuenta gratuita de Kaggle.</p>
<div class="files">
<div><code>comercios_categorias.sql</code><br>las dos tablas nuevas</div>
<div><code>anki/</code><br>las tarjetas de cada clase</div>
<div><code>soluciones_reto_sabado.txt</code><br>no lo abras hasta el sábado</div>
</div>
<p style="margin-top:12px"><b>Las reglas siguen:</b> primero lo intentas tú y luego la IA, y si te atascas más de 10 minutos abre «Si algo falla». Tus consultas se guardan en <code>semanas/semana-04/mis-ejercicios/</code>.</p>
<p>Al final del cuaderno tienes el <a href="#columnas" data-scroll>mapa de las tablas</a> y por qué columna se une cada una.</p>`,
  R,
  dias: DAYS,
  tarjetas: TARJETAS,
  columnas: {
    intro: 'Las tres tablas de esta semana y cómo se unen.',
    cabecera: ['Tabla.columna', 'Qué guarda', 'Se une con', 'Ojo'],
    filas: COLS,
  },
  chuleta: {
    intro: 'Lo nuevo de la semana, con su equivalente en Excel.',
    cabecera: ['SQL', 'Para qué', 'En Excel', 'Ejemplo'],
    filas: CHEAT,
  },
};
