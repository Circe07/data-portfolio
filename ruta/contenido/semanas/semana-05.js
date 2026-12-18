// Semana 5 · CTEs, CASE, fechas y estadística en SQL; arranque del proyecto 2 (fraude en pagos con PaySim).
// Mismo formato que las semanas anteriores:
//   steps: [minutos, título, subtítulo, H({...})]   → pasos con casilla y desplegable
//   ex:    [título, enunciado, resultado esperado, H({...}) opcional, texto del desplegable opcional]
//   mob:   tareas de móvil (cuentan 5 min cada una)
// Las cifras de tus movimientos salen de ejecutar las consultas en PostgreSQL sobre datos/semana-03/movimientos.sql.
// Las de PaySim (6.362.620 filas, fraude solo en TRANSFER y CASH_OUT, tasa ≈ 0,13 %) son las publicadas del dataset:
// no se puede redistribuir aquí, así que no se recalculan con script.
import { H, M, enlazador } from '../helpers.js';

const R={
with:['PostgreSQL: consultas WITH (CTE) (EN)','https://www.postgresql.org/docs/current/queries-with.html'],
cond:['PostgreSQL: CASE y expresiones condicionales (EN)','https://www.postgresql.org/docs/current/functions-conditional.html'],
fechas:['PostgreSQL: funciones de fecha y hora (EN)','https://www.postgresql.org/docs/current/functions-datetime.html'],
agg:['PostgreSQL: funciones de agregado, percentiles incluidos (EN)','https://www.postgresql.org/docs/current/functions-aggregate.html'],
copy:['PostgreSQL: COPY, cargar un CSV en una tabla (EN)','https://www.postgresql.org/docs/current/sql-copy.html'],
paysim:['Kaggle: PaySim, transacciones sintéticas con fraude','https://www.kaggle.com/datasets/ealaxi/paysim1'],
hr:['HackerRank: certificado SQL (Basic), gratis','https://www.hackerrank.com/skills-verification/sql_basic'],
bbc:['BBC 6 Minute English','https://www.bbc.co.uk/learningenglish/english/features/6-minute-english']};
const a = enlazador(R);

const GUARDA = (dia, ruta) => H({p:[
`En DBeaver, en el editor: <kbd>Ctrl</kbd>+<kbd>A</kbd> y <kbd>Ctrl</kbd>+<kbd>C</kbd>.`,
`En VS Code (o el Bloc de notas), crea <code>${ruta || 'semanas/semana-05/mis-ejercicios/' + dia + '.sql'}</code> y pega.`,
`En la terminal, desde la carpeta del repo: <code>git add .</code>, <code>git commit -m "Semana 5: ${dia}"</code>, <code>git push</code>.`],
ver:`En GitHub ves <code>${ruta || 'semanas/semana-05/mis-ejercicios/' + dia + '.sql'}</code> con tus consultas.`});

const DAYS=[
{id:'lun',n:'Lunes',d:'4 ene',h:'1 h',hito:'CTE',
goal:'Escribir consultas por pasos con WITH: primero un resumen, luego preguntas sobre ese resumen.',
note:`<h3>Apunte: WITH, consultas por pasos</h3>
<ul><li><b>Una CTE (Common Table Expression) es una subconsulta con nombre</b> que se escribe arriba: <code>WITH gasto_mes AS (SELECT …) SELECT … FROM gasto_mes;</code>.</li>
<li><b>Se lee de arriba abajo, como una receta:</b> paso 1, resumir por mes; paso 2, preguntar sobre ese resumen. Es lo mismo que la subconsulta del FROM de la semana pasada, pero mucho más fácil de leer.</li>
<li><b>Puedes encadenar varias</b> separadas por comas: <code>WITH ingresos AS (…), gastos AS (…) SELECT …</code>. Cada una puede usar las de antes.</li>
<li><b>En las empresas casi todo el SQL de análisis se escribe así.</b> En entrevistas, una consulta con CTEs bien nombradas puntúa más que la misma con subconsultas anidadas.</li></ul>`,
steps:[
[5,'Lee el apunte de arriba','Fíjate en que cada CTE tiene un nombre que dice lo que contiene.'],
[15,'Tu primera CTE: el gasto de cada mes','Resumir y luego preguntar sobre el resumen.',H({p:[
`Comprueba que sigue tu tabla: <code>SELECT COUNT(*) FROM movimientos;</code> debe dar 373. Si no, ejecuta <code>ruta/datos/semana-03/movimientos.sql</code> con <kbd>Alt</kbd>+<kbd>X</kbd>.`,
`Escribe y ejecuta (puedes partirla en varias líneas; <kbd>Ctrl</kbd>+<kbd>Intro</kbd> ejecuta todo el bloque hasta el punto y coma):<br><code>WITH gasto_mes AS (SELECT mes, SUM(gasto) AS gasto FROM movimientos GROUP BY mes) SELECT ROUND(AVG(gasto), 2) AS media, MAX(gasto) AS maximo, MIN(gasto) AS minimo FROM gasto_mes;</code>`,
`Ahora los meses por encima de la media, usando la CTE dos veces:<br><code>WITH gasto_mes AS (SELECT mes, SUM(gasto) AS gasto FROM movimientos GROUP BY mes) SELECT mes, gasto FROM gasto_mes WHERE gasto &gt; (SELECT AVG(gasto) FROM gasto_mes) ORDER BY mes;</code>`],
ver:`Media <b>2080.43</b>, máximo <b>2391.41</b> y mínimo <b>1894.73</b>: lo mismo que con la subconsulta del miércoles pasado. Por encima de la media salen <b>5</b> meses, de <b>2026-03</b> a <b>2026-07</b>.`,
err:[`«relation "gasto_mes" does not exist»: has ejecutado solo la segunda parte. Pon el cursor en la primera línea (la del WITH) o selecciona todo el bloque antes de <kbd>Ctrl</kbd>+<kbd>Intro</kbd>.`,
`«syntax error at or near SELECT»: falta el paréntesis de cierre de la CTE o sobra un punto y coma dentro.`],
xl:`es como tener una hoja auxiliar «Resumen mensual» y hacer cálculos sobre ella, pero sin crear la hoja.`})],
[20,'Dos CTEs: tu ahorro de cada mes','Ingresos por un lado, gastos por otro, y luego juntarlos.',H({p:[
`<code>WITH ingresos AS (SELECT mes, SUM(importe) AS ingresos FROM movimientos WHERE tipo = 'Ingreso' GROUP BY mes), gastos AS (SELECT mes, SUM(gasto) AS gastos FROM movimientos WHERE tipo = 'Gasto' GROUP BY mes) SELECT g.mes, i.ingresos, g.gastos, i.ingresos - g.gastos AS ahorro, ROUND((i.ingresos - g.gastos) / i.ingresos * 100, 1) AS tasa_ahorro FROM gastos g JOIN ingresos i ON g.mes = i.mes ORDER BY g.mes;</code>`,
`Lee el resultado como un analista: ¿qué meses ahorras y cuáles no?`],
ver:`<b>11</b> filas. Enero: ingresos <b>2155.02</b>, gastos <b>1998.02</b>, ahorro <b>157.00</b>, tasa <b>7.3</b>. Junio es el mejor mes (<b>35.5</b> %, por la paga extra) y mayo el peor (<b>-11.7</b> %). Hay 4 meses en negativo: marzo, abril, mayo y julio.`,
err:[`«division by zero»: algún mes no tiene ingresos. Con estos datos no pasa; si pasara, se arregla con <code>NULLIF(i.ingresos, 0)</code> en el divisor.`],
xl:`es tu hoja Resumen de la semana 1, con la tasa de ahorro del miércoles, pero en una sola consulta.`})],
[10,'Guarda tus consultas e importa las tarjetas','Primero el .sql al repo; luego Anki.',H({p:[
`Copia tus consultas a <code>semanas/semana-05/mis-ejercicios/lunes.sql</code> y súbelo: <code>git add .</code>, <code>git commit -m "Semana 5: lunes"</code>, <code>git push</code>.`,
`Haz <code>git pull</code> y en Anki de escritorio: ${M('Archivo › Importar')} › <code>ruta/datos/semana-05/anki/tarjetas_semana5.txt</code>.`,
`Repasa las 10 de hoy y sincroniza.`]})]],
ex:[['Ejercicio 1: escríbelo tú con CTEs','<ol><li>¿Cuál es el gasto mensual medio en Restaurantes?</li><li>Para los comercios con 20 movimientos de gasto o más, ¿cuál tiene el ticket medio más alto (gasto total entre número de movimientos)? ¿Y el más bajo?</li></ol>',
'1: 188.92. 2: el más alto, Mercadona, 49.99 (54 movimientos); el más bajo, Renfe, 18.28 (26).',
H({p:[`1: <code>WITH r AS (SELECT mes, SUM(gasto) AS g FROM movimientos WHERE categoria = 'Restaurantes' GROUP BY mes) SELECT ROUND(AVG(g), 2) FROM r;</code>`,
`2: <code>WITH c AS (SELECT comercio, COUNT(*) AS n, SUM(gasto) AS total FROM movimientos WHERE tipo = 'Gasto' GROUP BY comercio) SELECT comercio, n, ROUND(total / n, 2) AS ticket FROM c WHERE n &gt;= 20 ORDER BY ticket DESC;</code>`]}),'Ver las consultas']],
mob:[`Inglés: lee el primer apartado de la documentación de WITH en PostgreSQL (está en los recursos)`,'Anki: los dos mazos']},

{id:'mar',n:'Martes',d:'5 ene',h:'1 h',hito:'CASE',
goal:'Clasificar filas con CASE WHEN y trabajar con fechas: días de la semana, trimestres y diferencias.',
note:`<h3>Apunte: CASE WHEN y fechas</h3>
<ul><li><b>CASE WHEN es el SI de Excel:</b> <code>CASE WHEN gasto &lt; 20 THEN 'Pequeño' WHEN gasto &lt;= 100 THEN 'Mediano' ELSE 'Grande' END</code>. Se evalúa en orden y se queda con la primera condición que se cumple.</li>
<li><b>Con GROUP BY hace segmentos:</b> agrupar por el resultado de un CASE es la forma más rápida de crear tramos o categorías nuevas.</li>
<li><b>Con SUM hace tablas cruzadas:</b> <code>SUM(CASE WHEN categoria = 'Restaurantes' THEN gasto ELSE 0 END)</code> suma solo esa categoría. Es SUMAR.SI dentro de una consulta.</li>
<li><b>Fechas:</b> <code>EXTRACT(ISODOW FROM fecha)</code> da el día de la semana (1 = lunes, 7 = domingo); <code>EXTRACT(MONTH FROM fecha)</code>, el mes; <code>DATE_TRUNC('quarter', fecha)</code>, el primer día del trimestre. Restar dos fechas da días.</li></ul>`,
steps:[
[5,'Lee el apunte','Fíjate en que CASE se queda con la primera condición que se cumple.'],
[15,'Tramos de importe con CASE','Segmentar los gastos en pequeños, medianos y grandes.',H({p:[
`<code>SELECT CASE WHEN gasto &lt; 20 THEN '1. Pequeño' WHEN gasto &lt;= 100 THEN '2. Mediano' ELSE '3. Grande' END AS tramo, COUNT(*) AS movimientos, SUM(gasto) AS gasto FROM movimientos WHERE tipo = 'Gasto' GROUP BY tramo ORDER BY tramo;</code>`,
`El número delante del nombre («1.», «2.») es un truco para que ORDER BY los ponga en orden lógico y no alfabético.`],
ver:`Pequeño: <b>82</b> movimientos y <b>1067.99</b>. Mediano: <b>255</b> y <b>11771.74</b>. Grande: <b>17</b> y <b>10044.99</b>. Muy pocos movimientos grandes se llevan casi la mitad del gasto (los 11 alquileres están ahí).`,
err:[`«syntax error at or near END»: te falta un THEN, o hay una coma entre los WHEN. Los WHEN van seguidos, sin comas.`,
`Un tramo sale vacío: las condiciones se pisan. Recuerda que CASE se queda con la primera que se cumple.`],
xl:`es <code>=SI(O2&lt;20;"Pequeño";SI(O2&lt;=100;"Mediano";"Grande"))</code> en una columna nueva y luego una tabla dinámica.`})],
[20,'Fechas: fines de semana y trimestres','EXTRACT y DATE_TRUNC.',H({p:[
`Restaurantes en fin de semana frente a días laborables:<br><code>SELECT CASE WHEN EXTRACT(ISODOW FROM fecha) IN (6, 7) THEN 'Fin de semana' ELSE 'Laborable' END AS dia, COUNT(*) AS movimientos, SUM(gasto) AS gasto FROM movimientos WHERE categoria = 'Restaurantes' GROUP BY dia;</code>`,
`Gasto por trimestre:<br><code>SELECT DATE_TRUNC('quarter', fecha)::date AS trimestre, SUM(gasto) AS gasto FROM movimientos GROUP BY trimestre ORDER BY trimestre;</code>`,
`Cuántos días cubren tus datos: <code>SELECT MAX(fecha) - MIN(fecha) AS dias FROM movimientos;</code>`],
ver:`Restaurantes: fin de semana <b>33</b> movimientos y <b>955.13</b>; laborable <b>37</b> y <b>1123.01</b>. Es decir, casi la mitad del gasto en solo 2 días de 7. Trimestres: <b>6110.38</b>, <b>6700.45</b>, <b>6181.70</b> y <b>3892.19</b> (el último solo tiene octubre y noviembre). Días: <b>331</b>.`,
err:[`<code>DATE_TRUNC</code> sale con hora (00:00:00): el <code>::date</code> la quita. <code>::</code> convierte un valor a otro tipo.`,
`ISODOW o DOW: <code>DOW</code> va de 0 (domingo) a 6 (sábado); <code>ISODOW</code>, de 1 (lunes) a 7 (domingo). Usa ISODOW para no liarte.`],
xl:`<code>EXTRACT(ISODOW …)</code> es <code>=DIASEM(H2;2)</code>, tu columna P de la semana 1.`})],
[10,'Tabla cruzada con SUM(CASE …)','Dos categorías en columnas, en una fila.',H({p:[
`<code>SELECT SUM(CASE WHEN categoria = 'Restaurantes' THEN gasto ELSE 0 END) AS restaurantes, SUM(CASE WHEN categoria = 'Supermercado' THEN gasto ELSE 0 END) AS supermercado FROM movimientos WHERE mes = '2026-07';</code>`],
ver:`Julio: restaurantes <b>382.49</b> y supermercado <b>280.49</b>. En vacaciones se come fuera más de lo que se compra en el súper.`,
xl:`son dos <code>SUMAR.SI.CONJUNTO</code> en la misma fila.`})],
[10,'Guarda y sube','Tu archivo martes.sql al repo.',GUARDA('martes')]],
ex:[['Ejercicio 2: escríbelo tú','<ol><li>Todos los gastos (no solo Restaurantes): ¿cuántos movimientos y cuánto gasto en fin de semana y en laborables?</li><li>¿Cuántos gastos caen entre el día 1 y el 5 de cada mes?</li><li>¿En qué trimestre se gastó más en Compras, y cuánto?</li></ol>',
'1: fin de semana 110 movimientos y 7647.46; laborable 244 y 15237.26. 2: 92. 3: el tercero (empieza el 2026-07-01), 721.42: lo mismo que en el reto de la semana 2.',
H({p:[`1: el CASE de fin de semana con <code>WHERE tipo = 'Gasto'</code>.`,
`2: <code>SELECT COUNT(*) FROM movimientos WHERE tipo = 'Gasto' AND EXTRACT(DAY FROM fecha) &lt;= 5;</code>`,
`3: <code>SELECT DATE_TRUNC('quarter', fecha)::date AS trimestre, SUM(gasto) AS gasto FROM movimientos WHERE categoria = 'Compras' GROUP BY trimestre ORDER BY gasto DESC LIMIT 1;</code>`]}),'Ver las consultas']],
mob:[`Inglés: un episodio de BBC 6 Minute English`,'Inglés: lee el ejemplo de CASE de la documentación de PostgreSQL (está en los recursos)']},

{id:'mie',n:'Miércoles',d:'6 ene',h:'3 h',hito:'P2 cargado',
goal:'Sacar tu primer certificado de SQL y cargar los 6,3 millones de operaciones del proyecto 2 con sus controles de calidad.',
note:`<h3>Apunte: cargar datos grandes y comprobarlos</h3>
<ul><li><b>Hoy es Reyes.</b> Si libras, aprovecha el bloque de 3 horas: 2 bloques de 75 minutos con una pausa de 15. Si trabajas, pásalo al sábado.</li>
<li><b>Primero el certificado</b> (HackerRank SQL Basic, 30 minutos), con la cabeza fresca. Después, el proyecto.</li>
<li><b><code>COPY</code> carga un CSV en una tabla de golpe.</b> Para 6,3 millones de filas es mucho más rápido que el asistente de DBeaver: tarda menos de un par de minutos.</li>
<li><b>Tabla «raw» (en bruto):</b> primero cargas el CSV tal cual, con las columnas del archivo. Limpiar y repartir en tu modelo viene después (semana 6). Así siempre puedes volver al original.</li>
<li><b>Controles de calidad antes de analizar:</b> ¿están todas las filas?, ¿hay vacíos?, ¿importes negativos?, ¿valores raros? Un analista que los documenta da confianza. En entrevistas lo preguntan.</li></ul>`,
steps:[
[10,'Calentamiento','Tres consultas para entrar en ritmo.',H({p:[
`Sin mirar: escribe una CTE con el gasto por categoría y quédate con las que pasan de 2000.`,
`Un CASE que diga «Fijo» para Vivienda, Facturas y Suscripciones y «Variable» para el resto, con el gasto de cada grupo.`,
`Un LEFT JOIN de la semana pasada que encuentre los comercios sin movimientos.`],
ver:`La CTE da 4 categorías: Vivienda, Supermercado, Compras y Restaurantes. El CASE da Fijo <b>11405.39</b> y Variable <b>11479.33</b> (aquí Variable incluye las Transferencias).`})],
[35,'Certificado: HackerRank SQL (Basic)','30 minutos, 2 ejercicios, en inglés. Gratis.',H({p:[
`Ve a ${a('hr')} y pulsa para empezar el test. Si no tienes cuenta, créala gratis (la contraseña la pones tú).`,
`Lee las normas que te enseña la página antes de empezar: no salgas de la pestaña durante el test.`,
`Si te deja elegir el motor de base de datos, elige <b>MySQL</b>: ya lo conoces y para estas consultas es casi igual que PostgreSQL.`,
`Lee cada enunciado dos veces. Fíjate en el formato de salida que piden (columnas y orden).`,
`Ejecuta con los casos de prueba antes de enviar. Si uno se te atasca más de 12 minutos, pasa al otro y vuelve.`,
`Al aprobar, descarga el certificado y guarda el enlace para la sección «Certificaciones» del CV.`],
ver:`El certificado de HackerRank con tu nombre y un enlace para verificarlo. Puedes añadirlo a LinkedIn.`,
err:[`Si no apruebas, no pasa nada: apunta qué te faltó y repítelo más adelante (lo normal es tener que esperar un tiempo para repetir; la página te lo dice).`,
`Si el enunciado usa funciones que no conoces, busca en inglés «MySQL » y el nombre de la función. Está permitido consultar documentación salvo que la página diga lo contrario.`]})],
[30,'Crea la tabla en bruto y carga PaySim','6.362.620 filas con un solo COPY.',H({p:[
`Comprueba que tienes <code>C:\\Users\\Public\\paysim.csv</code> (lo descargaste el miércoles pasado). Si no, ${a('paysim')} › Download, descomprime, renómbralo y muévelo ahí.`,
`En un editor nuevo de DBeaver crea la tabla dentro de tu esquema p2 (si no existe: <code>CREATE SCHEMA p2;</code>):<br><code>CREATE TABLE p2.paysim_raw (step INTEGER, type TEXT, amount NUMERIC(14,2), name_orig TEXT, oldbalance_orig NUMERIC(14,2), newbalance_orig NUMERIC(14,2), name_dest TEXT, oldbalance_dest NUMERIC(14,2), newbalance_dest NUMERIC(14,2), is_fraud SMALLINT, is_flagged_fraud SMALLINT);</code>`,
`Carga el CSV (las barras van hacia la derecha, también en Windows):<br><code>COPY p2.paysim_raw FROM 'C:/Users/Public/paysim.csv' WITH (FORMAT csv, HEADER true);</code>`,
`Espera: tarda entre unos segundos y un par de minutos. Abajo saldrá cuántas filas ha cargado.`,
`Compruébalo: <code>SELECT COUNT(*) FROM p2.paysim_raw;</code>`],
ver:`<b>6362620</b> filas. Con <code>SELECT * FROM p2.paysim_raw LIMIT 5;</code> ves las 11 columnas con datos en todas.`,
err:[`«could not open file … Permission denied»: PostgreSQL no puede leer esa carpeta. El archivo tiene que estar en <code>C:\\Users\\Public</code>, no en Descargas ni en el Escritorio.`,
`«could not open file … No such file or directory»: el nombre no coincide. Activa en el Explorador ${M('Vista › Mostrar › Extensiones de nombre de archivo')} y comprueba que no se llama <code>paysim.csv.csv</code>.`,
`«extra data after last expected column» o «missing data for column»: la tabla no tiene exactamente 11 columnas en el orden del CSV. Bórrala (<code>DROP TABLE p2.paysim_raw;</code>) y créala otra vez copiando la sentencia.`,
`«duplicate»: no pasa en esta tabla, pero si ejecutas el COPY dos veces tendrás el doble de filas. Arréglalo con <code>TRUNCATE p2.paysim_raw;</code> y vuelve a cargar.`,
`Más ayuda: ${a('copy')}.`]})],
[15,'Pausa','Levántate, bebe agua y no mires pantallas. El segundo bloque rinde mucho más así.'],
[25,'Controles de calidad','Antes de analizar, comprueba que los datos son lo que dicen ser.',H({p:[
`Rango y tipos: <code>SELECT MIN(step), MAX(step), COUNT(DISTINCT type) FROM p2.paysim_raw;</code>`,
`Vacíos e importes raros: <code>SELECT SUM(CASE WHEN amount IS NULL THEN 1 ELSE 0 END) AS importes_vacios, SUM(CASE WHEN amount &lt;= 0 THEN 1 ELSE 0 END) AS importes_cero_o_negativos FROM p2.paysim_raw;</code>`,
`Destinos cliente o comercio: <code>SELECT LEFT(name_dest, 1) AS tipo_destino, COUNT(*) FROM p2.paysim_raw GROUP BY tipo_destino;</code>`,
`Apunta cada resultado como comentario debajo de su consulta (<code>-- 0 importes vacíos</code>). Esa lista es tu primer informe de calidad.`],
ver:`<b>5</b> tipos de operación y el step empieza en <b>1</b>. Destinos: solo dos letras, <b>C</b> y <b>M</b>. Los demás números son tuyos: apúntalos tal cual salgan.`,
err:[`Si alguna consulta tarda más de un minuto, es normal con 6 millones de filas la primera vez. No la canceles.`]})],
[30,'Primera pregunta del proyecto: ¿dónde está el fraude?','Fraude por tipo de operación, con CTE y CASE.',H({p:[
`<code>SELECT type, COUNT(*) AS operaciones, SUM(is_fraud) AS fraudes, ROUND(AVG(is_fraud) * 100, 2) AS tasa_fraude_pct FROM p2.paysim_raw GROUP BY type ORDER BY fraudes DESC;</code>`,
`La tasa global: <code>SELECT ROUND(AVG(is_fraud) * 100, 2) AS tasa_fraude_pct FROM p2.paysim_raw;</code>`,
`Fíjate en el truco: como <code>is_fraud</code> vale 0 o 1, su media es directamente la proporción de fraudes.`,
`Escribe debajo, como comentario, tu primera conclusión en una frase.`],
ver:`El fraude aparece <b>solo en TRANSFER y CASH_OUT</b>: los otros tres tipos tienen 0 fraudes. La tasa global es <b>0.13</b> % (algo más de 8.000 fraudes en 6,3 millones de operaciones). Con tan poco fraude, «acertar» diciendo que nada es fraude daría un 99,87 % de aciertos: por eso en fraude no se mide la exactitud sino otras métricas (lo verás el sábado).`,
err:[`<code>AVG(is_fraud)</code> da 0: has creado la columna como texto. Comprueba el CREATE TABLE: tiene que ser <code>SMALLINT</code>.`]})],
[15,'Guarda en el proyecto 2 y sube','Este script es la primera pieza reproducible del proyecto.',H({p:[
`Junta en un archivo el CREATE TABLE, el COPY, los controles de calidad (con sus resultados en comentarios) y el fraude por tipo.`,
`Guárdalo como <code>proyectos/P2-fraude-transacciones/sql/01_carga_y_calidad.sql</code>.`,
`No subas el CSV. Para que nadie lo suba por error, añade una línea con <code>*.csv</code> a <code>proyectos/P2-fraude-transacciones/.gitignore</code> (crea el archivo si no existe).`,
`<code>git add .</code>, <code>git commit -m "P2: load PaySim and data quality checks"</code>, <code>git push</code>.`],
ver:`En GitHub, <code>proyectos/P2-fraude-transacciones/sql/01_carga_y_calidad.sql</code> y ningún .csv.`})]],
ex:[],
mob:['Inglés: escribe en inglés tu conclusión del fraude por tipo (una frase). La usarás en el README','Anki: los dos mazos']},

{id:'jue',n:'Jueves',d:'7 ene',h:'1 h',hito:'Estadística',
goal:'Describir una distribución con SQL: media, mediana, percentiles y dispersión.',
note:`<h3>Apunte: media, mediana y percentiles</h3>
<ul><li><b>La media se deja arrastrar por los valores extremos; la mediana, no.</b> La mediana es el valor del medio: la mitad de los datos está por debajo.</li>
<li><b>Si la media es mucho mayor que la mediana</b>, hay unos pocos valores muy grandes (en tus gastos, el alquiler). En importes casi siempre pasa: por eso en finanzas se mira la mediana.</li>
<li><b>Percentil 90 (p90):</b> el 90 % de los datos queda por debajo. Sirve para fijar umbrales: «revisar las operaciones por encima del p99» es una regla típica de fraude.</li>
<li><b>Desviación típica:</b> cuánto se separan los datos de la media, en las mismas unidades. Pequeña = valores parecidos.</li>
<li><b>En PostgreSQL:</b> <code>PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY gasto)</code> es la mediana; <code>STDDEV_SAMP(gasto)</code>, la desviación típica.</li></ul>`,
steps:[
[5,'Lee el apunte','Fíjate en cuándo conviene la mediana y no la media.'],
[15,'Media frente a mediana','En todos tus gastos y en Supermercado.',H({p:[
`<code>SELECT ROUND(AVG(gasto), 2) AS media, ROUND(PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY gasto)::numeric, 2) AS mediana FROM movimientos WHERE tipo = 'Gasto';</code>`,
`<code>SELECT ROUND(AVG(gasto), 2) AS media, ROUND(PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY gasto)::numeric, 2) AS mediana, ROUND(STDDEV_SAMP(gasto), 2) AS desviacion FROM movimientos WHERE categoria = 'Supermercado';</code>`,
`El <code>::numeric</code> hace falta porque PERCENTILE_CONT devuelve un tipo que ROUND no sabe redondear a 2 decimales.`],
ver:`Todos los gastos: media <b>64.65</b> y mediana <b>37.73</b>. La media casi dobla a la mediana por los alquileres. Supermercado: media <b>46.98</b>, mediana <b>49.11</b> y desviación <b>20.69</b>: aquí no hay extremos y las dos se parecen.`,
err:[`«function round(double precision, integer) does not exist»: te falta el <code>::numeric</code> antes de la coma.`]})],
[20,'Percentiles y una tabla de estadística por categoría','La «ficha» de cada categoría en una consulta.',H({p:[
`Cuartiles y p90 de Supermercado:<br><code>SELECT ROUND(PERCENTILE_CONT(0.25) WITHIN GROUP (ORDER BY gasto)::numeric, 2) AS p25, ROUND(PERCENTILE_CONT(0.75) WITHIN GROUP (ORDER BY gasto)::numeric, 2) AS p75, ROUND(PERCENTILE_CONT(0.9) WITHIN GROUP (ORDER BY gasto)::numeric, 2) AS p90 FROM movimientos WHERE categoria = 'Supermercado';</code>`,
`Ficha por categoría:<br><code>SELECT categoria, ROUND(AVG(gasto), 2) AS media, ROUND(PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY gasto)::numeric, 2) AS mediana, ROUND(STDDEV_SAMP(gasto), 2) AS desviacion FROM movimientos WHERE tipo = 'Gasto' GROUP BY categoria ORDER BY mediana DESC;</code>`],
ver:`Supermercado: p25 <b>30.73</b>, p75 <b>65.59</b> y p90 <b>73.73</b>. La ficha tiene 9 categorías; tras Vivienda (850) viene Compras con mediana <b>64.86</b>. En Suscripciones la media (<b>25.29</b>) es casi el doble que la mediana (<b>13.99</b>): el gimnasio cuesta mucho más que Netflix o Spotify.`})],
[15,'Lo mismo en el proyecto 2','Importes de las operaciones con fraude frente a las normales.',H({p:[
`Solo en los dos tipos donde hay fraude:<br><code>SELECT is_fraud, COUNT(*) AS operaciones, ROUND(AVG(amount), 2) AS media, ROUND(PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY amount)::numeric, 2) AS mediana FROM p2.paysim_raw WHERE type IN ('TRANSFER', 'CASH_OUT') GROUP BY is_fraud;</code>`,
`Tarda un poco: calcula la mediana de casi 3 millones de filas.`,
`Escribe debajo, como comentario, qué te dice: ¿los fraudes son de importes más altos o más bajos? ¿La media y la mediana cuentan la misma historia?`,
`Guárdalo en <code>proyectos/P2-fraude-transacciones/sql/02_importes.sql</code>.`],
ver:`Dos filas (is_fraud 0 y 1). Los números son tuyos: compáralos y escribe la conclusión. Es tu segundo hallazgo del proyecto.`})],
[5,'Guarda y sube','Tu archivo jueves.sql al repo, y el 02_importes.sql del proyecto.',GUARDA('jueves')]],
ex:[['Ejercicio 3: escríbelo tú','<ol><li>En Restaurantes, ¿la media y la mediana se parecen?</li><li>¿Cuál es el p90 de todos tus gastos? ¿Cuántos gastos lo superan?</li><li>Con una CTE de gasto por mes: ¿cuál es la mediana del gasto mensual y su desviación típica?</li></ol>',
'1: sí: media 29.69 y mediana 30.06. 2: p90 = 76.93; lo superan 36 gastos. 3: mediana 1998.02 y desviación 175.14 (la media era 2080.43).',
H({p:[`1: igual que Supermercado, con <code>WHERE categoria = 'Restaurantes'</code>.`,
`2: <code>SELECT COUNT(*) FROM movimientos WHERE tipo = 'Gasto' AND gasto &gt; (SELECT PERCENTILE_CONT(0.9) WITHIN GROUP (ORDER BY gasto) FROM movimientos WHERE tipo = 'Gasto');</code>`,
`3: <code>WITH g AS (SELECT mes, SUM(gasto) AS s FROM movimientos GROUP BY mes) SELECT ROUND(PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY s)::numeric, 2) AS mediana, ROUND(STDDEV_SAMP(s), 2) AS desviacion FROM g;</code>`]}),'Ver las consultas']],
mob:['Inglés: busca «mean vs median» y lee una explicación corta','Anki: los dos mazos']},

{id:'vie',n:'Viernes',d:'8 ene',h:'1 h',hito:'Reto',
goal:'Demostrarte con reloj que sabes usar CTEs, CASE, fechas y percentiles.',
note:`<h3>Apunte: cómo atacar una pregunta de SQL con reloj</h3>
<ul><li><b>1. ¿De qué tabla salen los datos?</b> 2. ¿Qué filas necesito (WHERE)? 3. ¿Hay que agrupar (GROUP BY)? 4. ¿Hace falta un paso previo (CTE)?</li>
<li><b>Escribe primero la CTE y ejecútala sola.</b> Cuando dé lo que esperas, añade la consulta final.</li>
<li><b>Comprueba con un número que ya conoces</b> (el total de gasto, 373 filas…). Así sabes que no se te ha colado un filtro.</li></ul>`,
steps:[
[5,'Lee el apunte','Cuatro preguntas antes de escribir.'],
[25,'Reto cronometrado: ejercicio 4','Sin IA y sin mirar soluciones. Si una pregunta te bloquea más de 4 minutos, pasa a la siguiente.',H({p:[
`Abre un editor nuevo y escribe <code>-- Reto semana 5</code> en la primera línea.`,
`Para cada pregunta, escribe <code>-- 1</code>, <code>-- 2</code>… y debajo tu consulta. Apunta la respuesta en el mismo comentario.`,
`Las preguntas 7 y 8 son de <code>p2.paysim_raw</code>.`,
`Temporizador de 25 minutos y adelante.`]})],
[15,'Corrige con las soluciones','Entiende cada fallo y vuelve a escribir la consulta sin mirar.',H({p:[
`Abre <code>ruta/datos/semana-05/soluciones_reto_viernes.txt</code>. Tiene la respuesta y la consulta de cada pregunta.`,
`Si tu consulta es distinta pero da el mismo resultado, está bien.`]})],
[10,'Guarda y sube','Tu reto al repo.',GUARDA('viernes')],
[5,'Cuenta tus ejercicios','Para el hito 2 (60 ejercicios de SQL en la semana 7).',H({p:[
`Suma los ejercicios que llevas desde la semana 3: cada pregunta de un ejercicio o de un reto cuenta como uno, y también los de DataLemur, SQLBolt o HackerRank.`,
`Apúntalo en <code>semanas/semana-05/mis-ejercicios/contador.txt</code>.`],
ver:`Si has hecho todos los de las semanas 3, 4 y 5, ya pasas de 50.`})]],
ex:[['Ejercicio 4: reto de 8 consultas en 25 minutos','<ol><li>Con una CTE: ¿cuál es el gasto mensual medio en Supermercado?</li><li>¿En cuántos meses la tasa de ahorro pasó del 10 %?</li><li>¿Cuántos gastos son de más de 100 € sin contar el alquiler?</li><li>¿Qué día de la semana tiene más gasto en Restaurantes, y cuánto?</li><li>¿Cuánto se gastó en el segundo trimestre (abril a junio)?</li><li>¿Cuál es la mediana del gasto en Transporte?</li><li>PaySim: ¿qué tipos de operación tienen algún fraude?</li><li>PaySim: ¿cuál es la tasa global de fraude, en % con 2 decimales?</li></ol>',
'Las soluciones están en soluciones_reto_viernes.txt. Objetivo: 6 de 8.',
H({p:[`<b>1 y 2</b>: CTEs como las del lunes.`,`<b>3</b>: WHERE con dos condiciones, o CASE.`,`<b>4 y 5</b>: EXTRACT o DATE_TRUNC, como el martes.`,`<b>6</b>: PERCENTILE_CONT, como el jueves.`,`<b>7 y 8</b>: las consultas del miércoles.`]}),'Ver pistas (sin soluciones)']],
mob:['Inglés: un episodio de BBC 6 Minute English']},

{id:'sab',n:'Sábado',d:'9 ene',h:'1 h',hito:'Diccionario',
goal:'Empezar el README del proyecto 2 y su diccionario de métricas, con la IA como copiloto y tú como revisor.',
note:`<h3>Apunte: diccionario de métricas y la IA como copiloto</h3>
<ul><li><b>Un diccionario de métricas</b> dice, para cada número del proyecto, su nombre, su definición en una frase, su fórmula exacta (en SQL) y qué no incluye. Es lo que evita que dos personas den dos «tasas de fraude» distintas.</li>
<li><b>En fraude, la exactitud engaña:</b> con un 0,13 % de fraude, decir «nada es fraude» acierta el 99,87 %. Por eso se miden la <b>tasa de detección</b> (de los fraudes reales, cuántos marca el sistema) y la <b>precisión</b> (de lo que marca, cuánto es fraude de verdad).</li>
<li><b>La IA redacta rápido, pero se equivoca con seguridad.</b> Tu trabajo es comprobar cada fórmula ejecutándola. Contarlo así en una entrevista («uso IA para el borrador y lo valido con SQL») suma puntos.</li></ul>`,
steps:[
[5,'Lee el apunte','Fíjate en por qué la exactitud no sirve en fraude.'],
[20,'Borrador del diccionario con IA','Tú das el contexto; la IA propone; tú decides.',H({p:[
`Abre tu asistente de IA y pégale el CREATE TABLE de <code>p2.paysim_raw</code> y este encargo: «Propón un diccionario de 5 métricas para analizar fraude en estas transacciones: nombre, definición en una frase, fórmula en SQL de PostgreSQL y qué excluye. Incluye tasa de fraude, importe defraudado, tasa de detección del sistema (is_flagged_fraud) y precisión del sistema».`,
`Copia la respuesta en <code>proyectos/P2-fraude-transacciones/metricas.md</code>, con una tabla de 4 columnas: Métrica · Definición · Fórmula SQL · Notas.`,
`No la des por buena todavía: el paso siguiente es comprobarla.`]})],
[20,'Comprueba cada fórmula ejecutándola','Si una fórmula no se puede ejecutar o da algo raro, se corrige o se quita.',H({p:[
`Ejecuta en DBeaver cada fórmula del diccionario contra <code>p2.paysim_raw</code>.`,
`Comprueba la tasa de fraude con lo del miércoles: tiene que dar <b>0.13</b> %.`,
`Anota en la columna Notas el resultado de cada una y cualquier cambio que le hiciste a la fórmula de la IA (por ejemplo, dividir entre cero, o un filtro que faltaba).`,
`Guarda las consultas en <code>proyectos/P2-fraude-transacciones/sql/03_metricas.sql</code>.`],
ver:`Un <code>metricas.md</code> con 5 métricas, cada una con su número real y comprobado.`,
err:[`Si la tasa de detección de la regla de PaySim sale muy baja, no es un fallo tuyo: es un hallazgo. Anótalo, porque es justo lo que el proyecto 2 tiene que mejorar.`,`Si una fórmula de la IA da error de división entre cero, protégela con <code>NULLIF(divisor, 0)</code> y anótalo.`]})],
[10,'Esqueleto del README del proyecto 2, en inglés','Desde la semana 7 todo lo público va en inglés. Empieza ya.',H({p:[
`En <code>proyectos/P2-fraude-transacciones/README.md</code>, sustituye el texto por este esqueleto y rellena lo que ya sabes:<br><code># Payment fraud analysis (PaySim, 6.3M transactions)</code><br><code>**Question:** Which transaction types, amounts and hours concentrate fraud, and which rules would catch it earlier?</code><br><code>## Data</code> (fuente y enlace a Kaggle, 11 columnas, por qué el CSV no está en el repo)<br><code>## Data model</code> (tu <code>modelo.png</code>)<br><code>## Data quality checks</code> (tus resultados del miércoles)<br><code>## Metrics</code> (enlace a <code>metricas.md</code>)<br><code>## Findings so far</code> (tus dos frases del miércoles y el jueves)`,
`<code>git add .</code>, <code>git commit -m "P2: metrics dictionary and README draft"</code>, <code>git push</code>.`],
ver:`En GitHub, la carpeta del proyecto 2 tiene README, modelo, métricas y 3 scripts de SQL numerados.`})],
[5,'Marca la semana 5 como completada','Y apunta en Anki las palabras de fraude que te hayan costado.']],
ex:[],
mob:['Inglés: lee tu README en voz alta una vez','Anki: los dos mazos']},

{id:'dom',n:'Domingo',d:'10 ene',h:'Libre',hito:'Descanso',
goal:'Descansar. La semana que viene: funciones ventana y patrones de fraude por hora.',
note:'',steps:[],ex:[],mob:['Opcional: Anki 5 minutos, solo si te apetece']}];

const COLS=[
['step','hora de la simulación','INTEGER','de 1 a 744 (30 días); (step − 1) % 24 da la hora del día'],
['type','tipo de operación','TEXT','CASH_IN, CASH_OUT, DEBIT, PAYMENT o TRANSFER'],
['amount','importe','NUMERIC(14,2)','en la moneda local de la simulación'],
['name_orig','cuenta de origen','TEXT','empieza por C (cliente)'],
['oldbalance_orig / newbalance_orig','saldo del origen antes y después','NUMERIC(14,2)','—'],
['name_dest','cuenta de destino','TEXT','C = cliente, M = comercio'],
['oldbalance_dest / newbalance_dest','saldo del destino antes y después','NUMERIC(14,2)','en los comercios (M) no hay datos de saldo'],
['is_fraud','1 si la operación es fraude','SMALLINT','su media es la tasa de fraude'],
['is_flagged_fraud','1 si el sistema la marcó','SMALLINT','regla: transferir más de 200.000 de una vez']];

const CHEAT=[
['WITH nombre AS (…)','Consulta por pasos (CTE)','Una hoja auxiliar','WITH gasto_mes AS (SELECT mes, SUM(gasto) AS gasto FROM movimientos GROUP BY mes) SELECT AVG(gasto) FROM gasto_mes;'],
['CASE WHEN … THEN … ELSE … END','Clasificar filas','SI anidados','CASE WHEN gasto &lt; 20 THEN \'Pequeño\' ELSE \'Grande\' END'],
['SUM(CASE WHEN …)','Sumar solo lo que cumple una condición','SUMAR.SI','SUM(CASE WHEN categoria = \'Restaurantes\' THEN gasto ELSE 0 END)'],
['EXTRACT(ISODOW FROM fecha)','Día de la semana (1 = lunes)','DIASEM(…;2)','EXTRACT(ISODOW FROM fecha) IN (6, 7)'],
['DATE_TRUNC(\'quarter\', fecha)','Primer día del trimestre (o del mes: \'month\')','—','DATE_TRUNC(\'quarter\', fecha)::date'],
['fecha2 − fecha1','Días entre dos fechas','Resta de fechas','MAX(fecha) - MIN(fecha)'],
['::numeric / ::date','Convertir a otro tipo','VALOR.NUMERO / FECHANUMERO','PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY gasto)::numeric'],
['PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY x)','Mediana (o cualquier percentil)','MEDIANA / PERCENTIL.INC','PERCENTILE_CONT(0.9) WITHIN GROUP (ORDER BY gasto)'],
['STDDEV_SAMP(x)','Desviación típica de una muestra','DESVEST.M','STDDEV_SAMP(gasto)'],
['COPY … FROM … WITH (FORMAT csv, HEADER true)','Cargar un CSV grande de golpe','Abrir un CSV','COPY p2.paysim_raw FROM \'C:/Users/Public/paysim.csv\' WITH (FORMAT csv, HEADER true);'],
['AVG de una columna 0/1','Proporción (tasa)','PROMEDIO de 0 y 1','ROUND(AVG(is_fraud) * 100, 2)'],
['Fraud rate / detection rate / precision','Tasa de fraude / tasa de detección / precisión','—','—']];

// Tarjetas de repaso de cada clase: 5 de datos y 5 de inglés por día, ya hechas.
const TARJETAS={
lun:{datos:[
['¿Qué es una CTE?','Una subconsulta con nombre que se escribe arriba con WITH: <code>WITH gasto_mes AS (SELECT …) SELECT … FROM gasto_mes;</code>'],
['¿Por qué una CTE y no una subconsulta en el FROM?','Hace lo mismo, pero se lee de arriba abajo como una receta y puedes reutilizarla. En entrevistas puntúa más.'],
['Dos CTEs en la misma consulta','Separadas por coma: <code>WITH ingresos AS (…), gastos AS (…) SELECT …</code>'],
['Tasa de ahorro de un mes, en SQL','<code>ROUND((ingresos - gastos) / ingresos * 100, 1)</code>'],
['«relation "gasto_mes" does not exist»','Has ejecutado la consulta sin la parte del WITH: selecciona todo el bloque.']],
en:[
['I broke the query into <b>steps</b> with a CTE.','He dividido la consulta en pasos con una CTE.'],
['Our <b>savings rate</b> was negative in May.','Nuestra tasa de ahorro fue negativa en mayo.'],
['The query is easier to <b>read</b> and to <b>maintain</b>.','La consulta es más fácil de leer y de mantener.'],
['June was the best month thanks to the <b>extra payment</b>.','Junio fue el mejor mes gracias a la paga extra.'],
['Monthly spending was <b>above average</b> from March to July.','El gasto mensual estuvo por encima de la media de marzo a julio.']]},

mar:{datos:[
['CASE WHEN: ¿con qué condición se queda si se cumplen varias?','Con la primera que se cumple, en orden.'],
['Tramos de importe con CASE','<code>CASE WHEN gasto &lt; 20 THEN \'Pequeño\' WHEN gasto &lt;= 100 THEN \'Mediano\' ELSE \'Grande\' END</code>'],
['SUMAR.SI dentro de una consulta','<code>SUM(CASE WHEN categoria = \'Restaurantes\' THEN gasto ELSE 0 END)</code>'],
['Día de la semana con lunes = 1','<code>EXTRACT(ISODOW FROM fecha)</code> (DOW empieza en domingo = 0)'],
['Agrupar por trimestre','<code>DATE_TRUNC(\'quarter\', fecha)::date</code>']],
en:[
['We <b>segmented</b> transactions into small, medium and large.','Hemos segmentado los movimientos en pequeños, medianos y grandes.'],
['Almost half of restaurant spending happens <b>on weekends</b>.','Casi la mitad del gasto en restaurantes es en fin de semana.'],
['Spending by <b>quarter</b>.','Gasto por trimestre.'],
['A <b>handful</b> of large payments accounts for half of the spend.','Un puñado de pagos grandes supone la mitad del gasto.'],
['The <b>date range</b> covers 331 days.','El rango de fechas cubre 331 días.']]},

mie:{datos:[
['Cargar un CSV grande en PostgreSQL','<code>COPY tabla FROM \'C:/Users/Public/archivo.csv\' WITH (FORMAT csv, HEADER true);</code>'],
['COPY: «Permission denied» en Windows','El archivo tiene que estar en una carpeta que PostgreSQL pueda leer, como <code>C:\\Users\\Public</code>.'],
['¿Qué es una tabla «raw»?','El CSV cargado tal cual, sin tocar. Se limpia y modela después, y siempre puedes volver al original.'],
['Tasa de fraude en SQL si is_fraud vale 0 o 1','<code>ROUND(AVG(is_fraud) * 100, 2)</code>: la media de un 0/1 es la proporción.'],
['PaySim: ¿en qué tipos de operación hay fraude?','Solo en TRANSFER y CASH_OUT. Tasa global ≈ 0,13 %.']],
en:[
['I loaded 6.3 million <b>rows</b> with a single COPY command.','He cargado 6,3 millones de filas con un solo COPY.'],
['Before the analysis, I ran some <b>data quality checks</b>.','Antes del análisis, hice controles de calidad de datos.'],
['Fraud only <b>occurs</b> in transfers and cash-outs.','El fraude solo ocurre en transferencias y retiradas de efectivo.'],
['The <b>fraud rate</b> is about 0.13%.','La tasa de fraude es de alrededor del 0,13 %.'],
['I <b>passed</b> the HackerRank SQL Basic certification.','He aprobado la certificación SQL Basic de HackerRank.']]},

jue:{datos:[
['¿Cuándo conviene la mediana en vez de la media?','Cuando hay valores extremos (importes, salarios, precios): la media se deja arrastrar; la mediana no.'],
['Mediana en PostgreSQL','<code>PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY gasto)</code>'],
['«function round(double precision, integer) does not exist»','Convierte antes: <code>ROUND(PERCENTILE_CONT(…)…::numeric, 2)</code>'],
['¿Qué es el percentil 90?','El valor que deja por debajo al 90 % de los datos. Sirve para fijar umbrales («revisar por encima del p99»).'],
['Desviación típica en SQL','<code>STDDEV_SAMP(gasto)</code>: cuánto se separan los datos de la media, en euros.']],
en:[
['The <b>mean</b> is pulled up by a few large values.','La media sube por unos pocos valores grandes.'],
['The <b>median</b> is more robust to outliers.','La mediana resiste mejor los valores atípicos.'],
['Ninety percent of payments are below the <b>90th percentile</b>.','El 90 % de los pagos está por debajo del percentil 90.'],
['The <b>standard deviation</b> measures how spread out the data is.','La desviación típica mide cuánto se dispersan los datos.'],
['An <b>outlier</b> is a value far from the rest.','Un valor atípico es uno muy alejado del resto.']]},

vie:{datos:[
['Las 4 preguntas antes de escribir una consulta','¿De qué tabla? ¿Qué filas (WHERE)? ¿Hay que agrupar (GROUP BY)? ¿Hace falta un paso previo (CTE)?'],
['¿Cómo compruebas que no se te ha colado un filtro?','Con un número que ya conoces: 373 filas, 22884.72 de gasto, 6362620 operaciones…'],
['Meses con tasa de ahorro por encima del 10 %','Dos CTEs (ingresos y gastos), JOIN por mes y <code>WHERE (ingresos - gastos) / ingresos &gt; 0.10</code>'],
['Gasto del segundo trimestre','<code>WHERE fecha BETWEEN \'2026-04-01\' AND \'2026-06-30\'</code> (o DATE_TRUNC)'],
['Mediana del gasto en Transporte','<code>PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY gasto)</code> con <code>WHERE categoria = \'Transporte\'</code>: 23.75']],
en:[
['I <b>double-checked</b> the result against a known total.','He comprobado el resultado con un total conocido.'],
['I ran out of <b>time</b> on question six.','Me quedé sin tiempo en la pregunta seis.'],
['The CTE <b>returns</b> one row per month.','La CTE devuelve una fila por mes.'],
['I <b>keep track</b> of the exercises I solve.','Llevo la cuenta de los ejercicios que resuelvo.'],
['Saturday is the day I <b>spend the most</b> at restaurants.','El sábado es el día que más gasto en restaurantes.']]},

sab:{datos:[
['¿Qué tiene una entrada del diccionario de métricas?','Nombre · definición en una frase · fórmula exacta (SQL) · qué excluye o notas.'],
['¿Por qué la exactitud (accuracy) no sirve en fraude?','Con un 0,13 % de fraude, decir «nada es fraude» acierta el 99,87 %. Hay que medir detección y precisión.'],
['Tasa de detección (recall) de una regla','De los fraudes reales, qué parte marca la regla: marcados que son fraude / total de fraudes.'],
['Precisión de una regla','De lo que marca la regla, qué parte es fraude de verdad: marcados que son fraude / total de marcados.'],
['IA como copiloto en análisis','La IA hace el borrador; tú ejecutas y validas cada fórmula. Lo cuentas así en las entrevistas.']],
en:[
['A <b>metrics dictionary</b> keeps everyone on the same definitions.','Un diccionario de métricas mantiene a todos con las mismas definiciones.'],
['The rule has a very low <b>detection rate</b>.','La regla tiene una tasa de detección muy baja.'],
['<b>Precision</b> tells you how many alerts are real fraud.','La precisión te dice cuántas alertas son fraude real.'],
['I used AI to draft it and <b>validated</b> every formula with SQL.','Usé IA para el borrador y validé cada fórmula con SQL.'],
['<b>Accuracy</b> is misleading when fraud is rare.','La exactitud engaña cuando el fraude es raro.']]}};

export default {
  num: 5,
  titulo: 'CTEs, CASE, fechas y estadística en SQL; arranca el proyecto 2 (fraude en pagos)',
  resumen: 'Unas 8 horas. Lunes, martes y jueves aprendes CTEs (WITH), CASE WHEN, funciones de fecha y estadística (media, mediana, percentiles) con tus movimientos. El miércoles, que es Reyes, haces el certificado HackerRank SQL Basic y cargas los 6,3 millones de operaciones de PaySim con sus controles de calidad. El viernes, reto. El sábado empiezas el diccionario de métricas y el README del proyecto 2.',
  entregables: [
    'Certificado HackerRank SQL (Basic)',
    'Tabla p2.paysim_raw cargada (6.362.620 filas) y controles de calidad documentados',
    'Proyecto 2: sql/01_carga_y_calidad.sql, 02_importes.sql, 03_metricas.sql, metricas.md y README en inglés',
    'Tus consultas en semanas/semana-05/mis-ejercicios',
    'Reto del viernes resuelto (al menos 6 de 8)',
  ],
  archivos: [
    ['p2_paysim_raw.sql', 'datos/semana-05/p2_paysim_raw.sql', 'Plan B del miércoles: el CREATE TABLE y el COPY listos para pegar'],
    ['Tarjetas de cada clase', 'datos/semana-05/anki/tarjetas_semana5.txt', '5 de datos y 5 de inglés por clase, para importar en Anki (Archivo › Importar)'],
    ['Soluciones del reto', 'datos/semana-05/soluciones_reto_viernes.txt', 'No lo abras hasta terminar el reto del viernes'],
  ],
  antes: `<p><b>Vuelve el ritmo normal:</b> 1 hora de lunes a sábado y 3 horas el miércoles. <b>El miércoles 6 es Reyes:</b> si libras, aprovecha el bloque largo; si trabajas, pásalo al sábado.</p>
<p><b>Necesitas:</b> tu tabla <code>movimientos</code> (semana 3) y el archivo <code>C:\\Users\\Public\\paysim.csv</code> que descargaste el miércoles de la semana 4. Si no lo tienes, descárgalo antes del miércoles: tarda un rato.</p>
<p><b>Novedades:</b> CTEs (consultas por pasos), CASE (el SI de SQL), fechas y estadística descriptiva. Con eso ya puedes hacer la mayoría de las preguntas de una prueba técnica de nivel junior.</p>
<p><b>Proyecto 2, primer día:</b> cargas los datos, compruebas su calidad y respondes la primera pregunta: ¿en qué tipo de operación está el fraude? El sábado empiezas su diccionario de métricas, con la IA como copiloto.</p>
<p><b>Certificado:</b> HackerRank SQL (Basic), el miércoles al empezar. 30 minutos, 2 ejercicios, gratis.</p>
<div class="files">
<div><code>p2_paysim_raw.sql</code><br>plan B para crear y cargar la tabla</div>
<div><code>anki/</code><br>las tarjetas de cada clase</div>
<div><code>soluciones_reto_viernes.txt</code><br>no lo abras hasta el viernes</div>
</div>
<p style="margin-top:12px">Al final del cuaderno tienes el <a href="#columnas" data-scroll>mapa de columnas</a> de PaySim.</p>`,
  R,
  dias: DAYS,
  tarjetas: TARJETAS,
  columnas: {
    intro: 'Las 11 columnas de p2.paysim_raw, con los nombres que les das al crear la tabla (en el CSV van en otro formato: nameOrig, oldbalanceOrg…).',
    cabecera: ['Columna', 'Qué guarda', 'Tipo', 'Notas'],
    filas: COLS,
  },
  chuleta: {
    intro: 'Lo nuevo de la semana, con su equivalente en Excel.',
    cabecera: ['SQL', 'Para qué', 'En Excel', 'Ejemplo'],
    filas: CHEAT,
  },
};
