// Semana 3 · SQL básico con PostgreSQL y DBeaver (semana suave de Navidad: 24 y 25 libres, unas 4 h).
// Mismo formato que la semana 2:
//   steps: [minutos, título, subtítulo, H({...})]   → pasos con casilla y desplegable
//   ex:    [título, enunciado, resultado esperado, H({...}) opcional, texto del desplegable opcional]
//   mob:   tareas de móvil (cuentan 5 min cada una)
// Todas las cifras de «Deberías ver» salen de ejecutar las consultas en PostgreSQL sobre
// datos/semana-03/movimientos.sql y bancos_ibex.sql (comprobadas con script).
import { H, M, enlazador } from '../helpers.js';

const R={
pg:['PostgreSQL: instaladores para Windows','https://www.postgresql.org/download/windows/'],
dbeaver:['DBeaver Community: descarga','https://dbeaver.io/download/'],
dbimport:['DBeaver: importar datos desde CSV (EN)','https://dbeaver.com/docs/dbeaver/Data-import/'],
tutsel:['PostgreSQL: tutorial de consultas SELECT (EN)','https://www.postgresql.org/docs/current/tutorial-select.html'],
tutagg:['PostgreSQL: tutorial de funciones de agregado, GROUP BY y HAVING (EN)','https://www.postgresql.org/docs/current/tutorial-agg.html'],
sqlbolt:['SQLBolt: lecciones interactivas (EN, funcionan en el móvil)','https://sqlbolt.com/'],
bbc:['BBC 6 Minute English','https://www.bbc.co.uk/learningenglish/english/features/6-minute-english']};
const a = enlazador(R);

const GUARDA = dia => H({p:[
`En DBeaver, en el editor: <kbd>Ctrl</kbd>+<kbd>A</kbd> y <kbd>Ctrl</kbd>+<kbd>C</kbd>.`,
`En VS Code (o el Bloc de notas), crea <code>semanas/semana-03/mis-ejercicios/${dia}.sql</code> y pega.`,
`En la terminal, desde la carpeta del repo: <code>git add .</code>, <code>git commit -m "Semana 3: ${dia}"</code>, <code>git push</code>.`],
ver:`En GitHub ves <code>semanas/semana-03/mis-ejercicios/${dia}.sql</code> con tus consultas.`});

const DAYS=[
{id:'lun',n:'Lunes',d:'21 dic',h:'1 h',hito:'SELECT',
goal:'Instalar PostgreSQL y DBeaver, cargar tus 373 movimientos y hacer tus primeras consultas.',
note:`<h3>Apunte: base de datos, tabla y SELECT</h3>
<ul><li><b>Una base de datos es un conjunto de tablas.</b> Cada tabla es como una hoja de Excel, pero con columnas fijas y de un tipo (fecha, número, texto). No hay celdas sueltas ni fórmulas: los cálculos se piden con consultas.</li>
<li><b>PostgreSQL</b> es el servidor: guarda los datos y funciona en segundo plano en tu PC. <b>DBeaver</b> es el programa donde escribes las consultas y ves los resultados.</li>
<li><b><code>SELECT columnas FROM tabla;</code></b> lee datos y no cambia nada. Puedes equivocarte sin miedo.</li>
<li><b>El esqueleto completo de una consulta</b>, que irás llenando esta semana: <code>SELECT … FROM … WHERE … GROUP BY … HAVING … ORDER BY … LIMIT …</code>. Siempre en ese orden.</li>
<li><b>Tú ya diseñaste tablas en MySQL.</b> Lo nuevo aquí no es crear tablas, es preguntarles cosas para analizar.</li></ul>`,
steps:[
[5,'Lee el apunte de arriba','Fíjate en el esqueleto de la consulta: lo vas a rellenar parte a parte.'],
[15,'Instala PostgreSQL','El instalador que descargaste el sábado 19.',H({p:[
`Abre la carpeta Descargas y haz doble clic en el instalador de PostgreSQL (<code>postgresql-…-windows-x64.exe</code>). Acepta el aviso de Windows. Si no lo tienes: ${a('pg')} › «Download the installer». Sirve la versión 18 o la 19.`,
`Pulsa <b>Next</b> en las pantallas de bienvenida y de carpeta de instalación (deja la que viene).`,
`En <b>Select Components</b> deja marcados <b>PostgreSQL Server</b> y <b>Command Line Tools</b>. Desmarca <b>pgAdmin 4</b> y <b>Stack Builder</b>: no los necesitas, DBeaver hace lo mismo.`,
`Deja la carpeta de datos (<b>Data Directory</b>) que viene.`,
`En <b>Password</b> pon una contraseña para el usuario <code>postgres</code> y <b>apúntala</b> (en tu gestor de contraseñas). La vas a usar en el paso siguiente.`,
`<b>Port</b>: deja <code>5432</code>. <b>Locale</b>: deja «Default locale».`,
`Pulsa <b>Next</b> hasta <b>Install</b>. Tarda 2 o 3 minutos. Al final pulsa <b>Finish</b>.`],
ver:`La última pantalla dice «Completing the PostgreSQL Setup Wizard». No se abre ningún programa: PostgreSQL ya está funcionando en segundo plano.`,
err:[`El instalador dice que el puerto 5432 está ocupado: ya tienes otro PostgreSQL instalado. Pon <code>5433</code> y úsalo también en DBeaver.`,
`Si se te olvida la contraseña: desinstala PostgreSQL desde ${M('Configuración › Aplicaciones')}, borra la carpeta <code>C:\\Program Files\\PostgreSQL</code> y vuelve a instalar. Hoy no pierdes nada, la base está vacía.`]})],
[15,'Instala DBeaver y conéctalo a PostgreSQL','La ventana desde la que vas a trabajar toda la fase de SQL.',H({p:[
`Ejecuta el instalador de DBeaver Community (<code>dbeaver-ce-…-x86_64-setup.exe</code>) con todas las opciones por defecto. Si no lo tienes: ${a('dbeaver')}.`,
`Ábrelo. Si te pregunta si quieres crear una base de datos de ejemplo, di que <b>No</b>.`,
`DBeaver está en inglés y lo dejamos así: los tutoriales y las ofertas de trabajo usan esos nombres.`,
`Pulsa el icono del enchufe con un <b>+</b> (arriba a la izquierda) o ${M('Database › New Database Connection')}. Elige <b>PostgreSQL</b> y pulsa <b>Next</b>.`,
`Rellena: Host <code>localhost</code>, Port <code>5432</code>, Database <code>postgres</code>, Username <code>postgres</code> y tu contraseña. Marca <b>Save password</b>.`,
`Pulsa <b>Test Connection</b>. La primera vez te pide descargar el driver: pulsa <b>Download</b>. Después pulsa <b>Finish</b>.`],
ver:`Test Connection dice <b>Connected</b>. En el panel de la izquierda (Database Navigator) aparece <b>postgres localhost:5432</b>. Si lo despliegas: Databases › postgres › Schemas › <b>public</b>.`,
err:[`«Connection refused»: PostgreSQL no está en marcha. Busca «Servicios» en el menú Inicio, localiza <code>postgresql-x64-…</code>, clic derecho › <b>Iniciar</b>.`,
`«password authentication failed»: la contraseña no es la del instalador. Clic derecho en la conexión › <b>Edit Connection</b> (<kbd>F4</kbd>) y corrígela.`,
`El driver no se descarga: comprueba la conexión a internet y vuelve a pulsar Test Connection.`]})],
[5,'Carga tus movimientos en una tabla','Los 373 movimientos limpios de la semana 1, ya preparados.',H({p:[
`Haz clic en la conexión <b>postgres</b> y abre un editor: ${M('SQL Editor › New SQL script')} (o <kbd>Ctrl</kbd>+<kbd>]</kbd>).`,
`Abre <code>ruta/datos/semana-03/movimientos.sql</code> con el Bloc de notas o VS Code, <kbd>Ctrl</kbd>+<kbd>A</kbd>, <kbd>Ctrl</kbd>+<kbd>C</kbd>, y pégalo en el editor de DBeaver.`,
`Ejecuta el script entero con <kbd>Alt</kbd>+<kbd>X</kbd> (Execute SQL Script). Crea la tabla <code>movimientos</code>, mete las filas y al final hace una comprobación.`,
`En el panel de la izquierda, clic derecho en <b>public</b> › <b>Refresh</b> (<kbd>F5</kbd>). Despliega <b>Tables</b>: ahí está <code>movimientos</code>.`],
ver:`Abajo, en los resultados: <b>filas 373</b> y <b>gasto_total 22884.72</b>. Es el mismo gasto total que en tu hoja Resumen de la semana 1 (22.884,72). En SQL los decimales van con punto.`,
err:[`«syntax error» en alguna línea: no se copió el archivo entero. Repite el <kbd>Ctrl</kbd>+<kbd>A</kbd> en el Bloc de notas.`,
`Si lo ejecutas dos veces no pasa nada: el script borra la tabla y la vuelve a crear.`],
xl:`es como el libro de la semana 1, pero con las columnas limpias ya calculadas (fecha_ok, comercio_ok, categoria_ok…) y sin las originales sucias. Tienes el mapa de columnas al final de la semana.`})],
[15,'Tus primeras consultas','Una por una, mirando el resultado de cada una.',H({p:[
`Abre otro editor (<kbd>Ctrl</kbd>+<kbd>]</kbd>). Escribe cada consulta, deja una línea en blanco entre ellas y ejecuta la que tiene el cursor con <kbd>Ctrl</kbd>+<kbd>Intro</kbd>.`,
`<code>SELECT * FROM movimientos LIMIT 10;</code> · las 10 primeras filas, todas las columnas.`,
`<code>SELECT fecha, comercio, gasto FROM movimientos LIMIT 10;</code> · solo tres columnas.`,
`<code>SELECT COUNT(*) FROM movimientos;</code> · cuántas filas hay.`,
`<code>SELECT MIN(fecha), MAX(fecha) FROM movimientos;</code> · primera y última fecha.`,
`<code>SELECT DISTINCT categoria FROM movimientos;</code> · las categorías sin repetir.`],
ver:`COUNT da <b>373</b>. Las fechas van del <b>2026-01-01</b> al <b>2026-11-28</b>. DISTINCT devuelve <b>10</b> categorías: las 9 de gasto más «Ingresos». Debajo de cada resultado, DBeaver dice cuántas filas ha traído («10 row(s) fetched»).`,
err:[`«relation "movimientos" does not exist»: el editor está conectado a otra base. Arriba del editor tiene que poner <b>postgres</b> y <b>public</b>; si no, pulsa ahí y elígelas.`,
`«column "Comercio" does not exist»: en PostgreSQL los nombres van en minúscula y sin comillas dobles.`,
`Se ejecutan varias consultas a la vez o ninguna: deja una línea en blanco entre consultas y pon el cursor dentro de la que quieres.`],
xl:`<code>COUNT(*)</code> es CONTARA, <code>MIN</code>/<code>MAX</code> son MIN y MAX, y <code>DISTINCT</code> es UNICOS.`})],
[5,'Guarda tus consultas e importa las tarjetas','Primero tu archivo .sql al repo; luego Anki.',H({p:[
`Copia tus consultas a <code>semanas/semana-03/mis-ejercicios/lunes.sql</code> y súbelo con <code>git add .</code>, <code>git commit -m "Semana 3: lunes"</code>, <code>git push</code>.`,
`En Anki de escritorio: ${M('Archivo › Importar')} y elige <code>ruta/datos/semana-03/anki/tarjetas_semana3.txt</code> (haz antes <code>git pull</code>). Trae 5 tarjetas de datos y 5 de inglés por clase. Solo pulsa Importar.`,
`Repasa las 10 de hoy (también están al final de este día) y sincroniza.`]})]],
ex:[['Ejercicio 1: escríbelo tú','<ol><li>¿Cuántos comercios distintos hay?</li><li>¿Cuál es el gasto más grande y el más pequeño de la tabla? ¿Por qué el más pequeño es 0?</li><li>¿Cuánto suman todos los importes, con su signo?</li></ol>',
'1: 20. 2: 850 (el alquiler) y 0: los ingresos tienen la columna gasto a 0. 3: 1996.02, lo que ahorraste en los 11 meses (ingresos menos gastos).',
H({p:[`1: <code>SELECT COUNT(DISTINCT comercio) FROM movimientos;</code>`,`2: <code>SELECT MAX(gasto), MIN(gasto) FROM movimientos;</code>`,`3: <code>SELECT SUM(importe) FROM movimientos;</code>`]}),'Ver las consultas']],
mob:['SQLBolt en el móvil: lección 1 («SELECT queries 101»)','Inglés: un episodio de BBC 6 Minute English']},

{id:'mar',n:'Martes',d:'22 dic',h:'1 h',hito:'WHERE y ORDER BY',
goal:'Filtrar y ordenar filas: el FILTRAR y el ORDENAR de Excel, ahora en SQL.',
note:`<h3>Apunte: WHERE, ORDER BY y LIMIT</h3>
<ul><li><b><code>WHERE</code> se queda con las filas que cumplen una condición.</b> Comparadores: <code>=</code>, <code>&lt;&gt;</code> (distinto), <code>&gt;</code>, <code>&lt;</code>, <code>&gt;=</code>, <code>&lt;=</code>.</li>
<li><b>Varias condiciones:</b> <code>AND</code> (las dos), <code>OR</code> (alguna). <code>IN ('A', 'B')</code> es «es A o es B». <code>BETWEEN x AND y</code> incluye los dos extremos.</li>
<li><b>Texto y fechas, entre comillas simples:</b> <code>'Gasto'</code>, <code>'2026-07-01'</code>. Los números, sin comillas y con punto: <code>100.50</code>.</li>
<li><b>Buscar texto:</b> <code>LIKE 'M%'</code> = empieza por M (<code>%</code> es «cualquier cosa»). <code>ILIKE</code> hace lo mismo sin distinguir mayúsculas.</li>
<li><b><code>ORDER BY gasto DESC</code></b> ordena de mayor a menor (<code>ASC</code>, o nada, de menor a mayor). <b><code>LIMIT 5</code></b> se queda con las 5 primeras filas.</li></ul>`,
steps:[
[5,'Lee el apunte','Fíjate en las comillas: simples para texto y fechas, ninguna para números.'],
[15,'Filtros simples con WHERE','Una condición cada vez.',H({p:[
`Abre un editor nuevo (<kbd>Ctrl</kbd>+<kbd>]</kbd>) y ejecuta cada consulta con <kbd>Ctrl</kbd>+<kbd>Intro</kbd>:`,
`<code>SELECT * FROM movimientos WHERE categoria = 'Restaurantes';</code>`,
`<code>SELECT * FROM movimientos WHERE tipo = 'Ingreso';</code>`,
`<code>SELECT * FROM movimientos WHERE categoria IN ('Restaurantes', 'Supermercado');</code>`,
`Mira cada vez el número de filas debajo del resultado.`],
ver:`Restaurantes: <b>70</b> filas. Ingresos: <b>19</b> (11 nóminas y 8 Bizum que te hicieron). Restaurantes o Supermercado: <b>180</b>.`,
err:[`0 filas: revisa mayúsculas y acentos dentro de las comillas. <code>'restaurantes'</code> no es igual que <code>'Restaurantes'</code>.`,
`«column "Restaurantes" does not exist»: pusiste comillas dobles. En SQL el texto va con comillas simples.`],
xl:`es <code>=FILTRAR(A2:O374;L2:L374="Restaurantes")</code>, y <code>IN</code> son dos condiciones sumadas con <code>+</code> («o»).`})],
[15,'Dos condiciones y orden','Los gastos grandes que no son el alquiler, como el martes pasado.',H({p:[
`<code>SELECT fecha, comercio, gasto FROM movimientos WHERE gasto &gt; 100 AND comercio &lt;&gt; 'Alquiler' ORDER BY gasto DESC;</code>`,
`<code>SELECT fecha, comercio, gasto FROM movimientos WHERE tipo = 'Gasto' ORDER BY gasto DESC LIMIT 5;</code>`,
`Cambia el <code>DESC</code> de la segunda por <code>ASC</code> y vuelve a ejecutarla. Fíjate en qué cambia.`],
ver:`La primera da <b>6</b> filas, igual que tu FILTRAR de la semana 2. La primera fila es <b>Endesa</b>, 2026-01-15, <b>146.26</b>. La segunda da 5 filas de Alquiler con 850.00. Con ASC salen los gastos más pequeños.`,
err:[`Sale el alquiler en la primera: falta la parte <code>AND comercio &lt;&gt; 'Alquiler'</code>.`,
`«syntax error at or near ORDER»: el orden de las partes es SELECT, FROM, WHERE, ORDER BY, LIMIT. No se pueden cambiar de sitio.`],
xl:`<code>ORDER BY … DESC</code> es <code>ORDENAR(…;2;-1)</code>, y <code>LIMIT 5</code> sería quedarte con las 5 primeras filas del resultado.`})],
[15,'Fechas y búsquedas de texto','BETWEEN para un periodo y LIKE para buscar un trozo de texto.',H({p:[
`<code>SELECT * FROM movimientos WHERE fecha BETWEEN '2026-07-01' AND '2026-07-31' AND tipo = 'Gasto';</code>`,
`<code>SELECT DISTINCT comercio FROM movimientos WHERE comercio LIKE 'M%';</code>`,
`<code>SELECT * FROM movimientos WHERE comercio ILIKE '%pepe%';</code>`],
ver:`Julio: <b>33</b> gastos. Comercios que empiezan por M: <b>Mercadona</b> y <b>Movistar</b>. Con <code>'%pepe%'</code> salen los <b>35</b> movimientos de Bar Pepe, aunque escribiste pepe en minúscula.`,
err:[`La fecha da error: tiene que ir en formato <code>'aaaa-mm-dd'</code> y entre comillas simples.`,
`<code>LIKE '%pepe%'</code> da 0 filas: LIKE distingue mayúsculas. Usa ILIKE o escribe <code>'%Pepe%'</code>.`]})],
[10,'Guarda y sube','Tu archivo martes.sql al repo.',GUARDA('martes')]],
ex:[['Ejercicio 2: escríbelo tú','<ol><li>¿Cuántos movimientos de Glovo hay?</li><li>¿Cuántos gastos de Supermercado pasan de 50 €?</li><li>Saca los 3 gastos más grandes de la categoría Compras, con fecha, comercio y gasto.</li></ol>',
'1: 35. 2: 52. 3: Zara 2026-04-25 118.48 · Zara 2026-08-10 112.53 · Zara 2026-07-29 105.34.',
H({p:[`1: <code>SELECT COUNT(*) FROM movimientos WHERE comercio = 'Glovo';</code>`,`2: <code>SELECT COUNT(*) FROM movimientos WHERE categoria = 'Supermercado' AND gasto &gt; 50;</code>`,`3: <code>SELECT fecha, comercio, gasto FROM movimientos WHERE categoria = 'Compras' ORDER BY gasto DESC LIMIT 3;</code>`]}),'Ver las consultas']],
mob:['SQLBolt en el móvil: lecciones 2 y 3 («Queries with constraints»)','Inglés: escribe en inglés qué hace tu consulta de los gastos grandes (una frase)']},

{id:'mie',n:'Miércoles',d:'23 dic',h:'1 h 15',hito:'GROUP BY y P1 en SQL',
goal:'Miércoles ligero: resumir con GROUP BY (tu tabla dinámica, en SQL) y meter los datos del proyecto 1 en PostgreSQL.',
note:`<h3>Apunte: GROUP BY, la tabla dinámica de SQL</h3>
<ul><li><b><code>GROUP BY categoria</code></b> junta las filas que tienen la misma categoría. Las <b>funciones de agregado</b> resumen cada grupo: <code>SUM</code>, <code>COUNT</code>, <code>AVG</code> (media), <code>MIN</code> y <code>MAX</code>.</li>
<li><b>La regla de oro:</b> cada columna del SELECT, o está en el GROUP BY, o va dentro de una función de agregado. Si no, PostgreSQL da error.</li>
<li><b><code>ROUND(AVG(gasto), 2)</code></b> redondea a 2 decimales. <b><code>AS total</code></b> pone nombre a la columna, y ese nombre sirve en el ORDER BY.</li>
<li><b>Hoy, ligero:</b> unos 75 minutos en lugar de las 3 horas de otros miércoles. Mañana y pasado, libres.</li></ul>`,
steps:[
[20,'Tu tabla dinámica de la semana 2, en SQL','Gasto por categoría, por mes y medio, con una consulta cada uno.',H({p:[
`<code>SELECT categoria, SUM(gasto) AS total, COUNT(*) AS movimientos FROM movimientos WHERE tipo = 'Gasto' GROUP BY categoria ORDER BY total DESC;</code>`,
`<code>SELECT mes, SUM(gasto) AS gasto FROM movimientos GROUP BY mes ORDER BY mes;</code>`,
`<code>SELECT categoria, ROUND(AVG(gasto), 2) AS media FROM movimientos WHERE tipo = 'Gasto' GROUP BY categoria ORDER BY media DESC;</code>`],
ver:`La primera da <b>9</b> filas, como tu tabla dinámica: Vivienda <b>9350.00</b> (11), Supermercado <b>5168.02</b> (110)… hasta Transferencias <b>223.12</b> (6). La segunda da 11 meses: el de más gasto es <b>2026-05</b>, con <b>2391.41</b>. La tercera empieza por Vivienda 850.00 y Compras <b>65.26</b>.`,
err:[`«column "movimientos.comercio" must appear in the GROUP BY clause»: has puesto en el SELECT una columna que no está agrupada. Quítala o añádela al GROUP BY (regla de oro).`,
`Sale una fila de Ingresos con 0: falta <code>WHERE tipo = 'Gasto'</code>.`],
xl:`es la tabla dinámica del lunes 14: <code>categoria</code> en Filas y <code>gasto</code> en Valores. <code>COUNT(*)</code> es «Cuenta de» y <code>AVG</code> es «Promedio de».`})],
[10,'Crea la tabla del proyecto 1','Esto ya lo sabes hacer de MySQL.',H({p:[
`En un editor nuevo, escribe y ejecuta (<kbd>Ctrl</kbd>+<kbd>Intro</kbd>):<br><code>CREATE TABLE bancos (banco TEXT NOT NULL, ejercicio INTEGER NOT NULL, concepto TEXT NOT NULL, importe_meur NUMERIC(12,0) NOT NULL, PRIMARY KEY (banco, ejercicio, concepto));</code>`,
`Refresca el panel de la izquierda (clic derecho en <b>public</b> › <b>Refresh</b>).`],
ver:`En Tables hay dos tablas: <code>bancos</code> (vacía) y <code>movimientos</code>.`,
err:[`«relation "bancos" already exists»: ya la creaste. Sigue al paso siguiente.`],
xl:`en PostgreSQL <code>TEXT</code> es el VARCHAR sin límite de MySQL, y <code>NUMERIC(12,0)</code> es un número exacto sin decimales.`})],
[20,'Importa bancos_ibex.csv con el asistente de DBeaver','La forma habitual de meter un CSV en una base de datos.',H({p:[
`En el panel de la izquierda: postgres › Schemas › public › Tables › <b>bancos</b>, clic derecho › <b>Import Data</b>.`,
`Elige <b>CSV</b> y pulsa <b>Next</b>. Selecciona el archivo <code>ruta/datos/semana-02/bancos_ibex.csv</code> (si no se abre la ventana para elegirlo, pulsa el botón de la carpeta).`,
`En las opciones del CSV: <b>Encoding</b> <code>UTF-8</code>, <b>Column delimiter</b> <code>;</code> y <b>Header position</b> <code>top</code>. Pulsa <b>Next</b>.`,
`En <b>Tables mapping</b> el destino tiene que ser <code>bancos</code> con mapping <b>existing</b>. Comprueba que las 4 columnas van a las de la tabla con el mismo nombre. <b>Next</b>.`,
`Deja las opciones de carga como vienen, pulsa <b>Next</b> y luego <b>Proceed</b>.`,
`Compruébalo: <code>SELECT COUNT(*) FROM bancos;</code>`],
ver:`<b>45</b> filas. Con <code>SELECT * FROM bancos LIMIT 5;</code> la primera es Santander, 2023, Margen de intereses, <b>43261</b>.`,
err:[`Los acentos salen rotos («explotaciÃ³n»): el encoding no era UTF-8. Ejecuta <code>TRUNCATE bancos;</code> y repite la importación.`,
`«duplicate key value violates unique constraint»: ya habías importado. <code>TRUNCATE bancos;</code> y repite.`,
`Todo va a una sola columna: el delimitador no es <code>;</code>.`,
`Si el asistente se te resiste más de 10 minutos, usa el plan B: abre <code>ruta/datos/semana-03/bancos_ibex.sql</code>, pégalo en un editor y <kbd>Alt</kbd>+<kbd>X</kbd>. Más ayuda: ${a('dbimport')}.`]})],
[20,'Preguntas del proyecto 1 en SQL','Las mismas cifras que en tu dashboard de Excel.',H({p:[
`<code>SELECT banco, ejercicio, importe_meur FROM bancos WHERE concepto = 'Beneficio atribuido' ORDER BY banco, ejercicio;</code>`,
`<code>SELECT ejercicio, SUM(importe_meur) AS beneficio_total FROM bancos WHERE concepto = 'Beneficio atribuido' GROUP BY ejercicio ORDER BY ejercicio;</code>`,
`<code>SELECT banco, importe_meur FROM bancos WHERE concepto = 'Gastos de explotación' AND ejercicio = 2025 ORDER BY importe_meur;</code>`],
ver:`La primera da 9 filas: BBVA <b>8019 · 10054 · 10511</b>, CaixaBank <b>4816 · 5787 · 5891</b> y Santander <b>11076 · 12574 · 14101</b>. La segunda: <b>23911</b>, <b>28415</b> y <b>30503</b>, los totales de tu dashboard. La tercera: CaixaBank <b>6415</b>, BBVA <b>14332</b>, Santander <b>24711</b>.`,
err:[`0 filas: <code>'Gastos de explotación'</code> lleva tilde en la ó. Cópialo de un resultado si dudas.`,
`<code>ejercicio = '2025'</code> con comillas también funciona, pero es un número: mejor sin comillas.`]})],
[5,'Guarda y sube','Tu archivo miercoles.sql al repo.',GUARDA('miercoles')]],
ex:[['Ejercicio 3: escríbelo tú','<ol><li>Gasto total y número de movimientos por comercio, solo gastos, de mayor a menor gasto. ¿Qué comercio queda tercero?</li><li>Suma el margen bruto de los tres años para cada banco. ¿Cuánto da cada uno?</li><li>¿Cuántas filas de la tabla bancos son de 2025?</li></ol>',
'1: Bonpreu, 1501.06 en 37 movimientos (detrás de Alquiler y Mercadona). 2: Santander 174473, BBVA 101954 y CaixaBank 46374. 3: 15.',
H({p:[`1: <code>SELECT comercio, SUM(gasto) AS total, COUNT(*) AS n FROM movimientos WHERE tipo = 'Gasto' GROUP BY comercio ORDER BY total DESC;</code>`,`2: <code>SELECT banco, SUM(importe_meur) FROM bancos WHERE concepto = 'Margen bruto' GROUP BY banco;</code>`,`3: <code>SELECT COUNT(*) FROM bancos WHERE ejercicio = 2025;</code>`]}),'Ver las consultas']],
mob:['SQLBolt en el móvil: lección 4 y el repaso («SQL Review: Simple SELECT Queries»)','Anki: los dos mazos']},

{id:'jue',n:'Jueves',d:'24 dic',h:'Libre',hito:'Nochebuena',
goal:'Libre. Feliz Nochebuena.',
note:'',steps:[],ex:[],mob:['Opcional: Anki 5 minutos, solo si te apetece']},

{id:'vie',n:'Viernes',d:'25 dic',h:'Libre',hito:'Navidad',
goal:'Libre. Feliz Navidad. El reto de la semana pasa al sábado.',
note:'',steps:[],ex:[],mob:['Opcional: Anki 5 minutos, solo si te apetece']},

{id:'sab',n:'Sábado',d:'26 dic',h:'1 h',hito:'Reto SQL superado',
goal:'Filtrar grupos con HAVING y demostrarte con reloj que ya sabes sacar respuestas con SQL.',
note:`<h3>Apunte: HAVING y el orden en que se ejecuta una consulta</h3>
<ul><li><b><code>WHERE</code> filtra filas antes de agrupar. <code>HAVING</code> filtra grupos después de agrupar.</b> «Comercios con 20 movimientos o más» es un HAVING, porque el 20 sale de contar el grupo.</li>
<li><b>Se escribe</b> SELECT · FROM · WHERE · GROUP BY · HAVING · ORDER BY · LIMIT.</li>
<li><b>Se ejecuta</b> FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT. Por eso el alias que pones en el SELECT (<code>AS total</code>) vale en el ORDER BY, pero no en el WHERE ni en el HAVING: ahí todavía no existe.</li>
<li><b>Es una pregunta típica de entrevista:</b> «¿qué diferencia hay entre WHERE y HAVING?».</li></ul>`,
steps:[
[15,'HAVING: filtrar grupos','Comercios frecuentes y meses caros.',H({p:[
`<code>SELECT comercio, COUNT(*) AS n, SUM(gasto) AS total FROM movimientos WHERE tipo = 'Gasto' GROUP BY comercio HAVING COUNT(*) &gt;= 20 ORDER BY n DESC;</code>`,
`<code>SELECT mes, SUM(gasto) AS gasto FROM movimientos GROUP BY mes HAVING SUM(gasto) &gt; 2200 ORDER BY mes;</code>`],
ver:`La primera da <b>5</b> comercios: Mercadona <b>54</b>, Bonpreu <b>37</b>, Bar Pepe <b>35</b>, Glovo <b>35</b> y Renfe <b>26</b>. La segunda da 2 meses: <b>2026-05</b> (2391.41) y <b>2026-07</b> (2350.98).`,
err:[`«column "n" does not exist»: en el HAVING no vale el alias. Escribe <code>COUNT(*)</code> otra vez.`,
`«aggregate functions are not allowed in WHERE»: has puesto <code>SUM(…)</code> en el WHERE. Las condiciones sobre grupos van en HAVING.`],
xl:`sería filtrar la tabla dinámica por valor (Filtros de valor › Mayor o igual que 20).`})],
[25,'Reto cronometrado: ejercicio 4','Sin IA y sin mirar soluciones. Si una pregunta te bloquea más de 4 minutos, pasa a la siguiente.',H({p:[
`Abre un editor nuevo y escribe <code>-- Reto semana 3</code> en la primera línea.`,
`Para cada pregunta, escribe <code>-- 1</code>, <code>-- 2</code>… y debajo tu consulta. Apunta la respuesta en el mismo comentario.`,
`Temporizador de 25 minutos y adelante.`]})],
[10,'Corrige con las soluciones','Entiende cada fallo y vuelve a escribir la consulta sin mirar.',H({p:[
`Abre <code>ruta/datos/semana-03/soluciones_reto_sabado.txt</code>. Tiene la respuesta y la consulta de cada pregunta.`,
`Si tu consulta es distinta pero da el mismo resultado, está bien: en SQL hay varias formas de llegar.`]})],
[10,'Guarda, sube y cierra la semana','Tu reto al repo y la semana marcada.',H({p:[
`Copia tus consultas del reto y de HAVING a <code>semanas/semana-03/mis-ejercicios/sabado.sql</code>.`,
`<code>git add .</code>, <code>git commit -m "Semana 3: reto SQL"</code>, <code>git push</code>.`,
`Marca la semana 3 como completada aquí abajo.`],
ver:`En <code>semanas/semana-03/mis-ejercicios/</code> tienes los archivos del lunes, martes, miércoles y sábado.`})]],
ex:[['Ejercicio 4: reto de 8 consultas en 25 minutos','<ol><li>¿Cuánto se gastó en Transporte en total?</li><li>¿Cuántos Bizum te hicieron (ingresos de Bizum) y cuánto sumaron?</li><li>¿Cuál es el gasto medio por movimiento en Restaurantes, con 2 decimales?</li><li>¿En qué mes se gastó más en Restaurantes y cuánto?</li><li>¿Qué comercios de Transporte pasan de 300 € de gasto?</li><li>Ahorro por mes (suma de importes con signo): ¿qué meses salen en negativo?</li><li>¿Qué categorías de gasto tienen menos de 20 movimientos?</li><li>Proyecto 1: ¿qué bancos tienen un beneficio atribuido máximo (2023-2025) de más de 10.000 M€?</li></ol>',
'Las soluciones están en soluciones_reto_sabado.txt. Objetivo: 6 de 8.',
H({p:[`<b>1, 2 y 3</b>: WHERE y una función de agregado, sin GROUP BY.`,`<b>4</b>: GROUP BY mes, ORDER BY … DESC y LIMIT 1.`,`<b>5, 7 y 8</b>: GROUP BY y HAVING.`,`<b>6</b>: GROUP BY mes con <code>SUM(importe)</code>, y HAVING para quedarte con los negativos.`]}),'Ver pistas (sin soluciones)']],
mob:['SQLBolt en el móvil: lecciones 10 y 11 («Queries with aggregates»)','Inglés: busca en inglés «difference between WHERE and HAVING» y lee la primera respuesta']},

{id:'dom',n:'Domingo',d:'27 dic',h:'Libre',hito:'Descanso',
goal:'Descansar. La semana que viene sigue siendo suave: JOINs.',
note:'',steps:[],ex:[],mob:['Opcional: Anki 5 minutos, solo si te apetece']}];

const COLS=[
['movimientos.id_movimiento','M00001 …','id_movimiento (A)','PRIMARY KEY'],
['movimientos.fecha','fecha limpia','fecha_ok (H)','DATE'],
['movimientos.concepto','concepto original','concepto (C)','TEXT'],
['movimientos.comercio','comercio limpio','comercio_ok (K)','TEXT'],
['movimientos.categoria','categoría limpia','categoria_ok (L)','TEXT'],
['movimientos.mes','2026-01 …','mes (M)','CHAR(7)'],
['movimientos.tipo','Gasto o Ingreso','tipo (N)','TEXT'],
['movimientos.importe','con signo: negativo = gasto','importe_ok (G)','NUMERIC(10,2)'],
['movimientos.gasto','en positivo; 0 si es ingreso','gasto (O)','NUMERIC(10,2)'],
['bancos.banco','Santander, BBVA o CaixaBank','banco (A) de P1','TEXT'],
['bancos.ejercicio','2023, 2024 o 2025','ejercicio (B) de P1','INTEGER'],
['bancos.concepto','5 conceptos de la cuenta de resultados','concepto (C) de P1','TEXT'],
['bancos.importe_meur','millones de euros','importe_meur (D) de P1','NUMERIC(12,0)']];

const CHEAT=[
['SELECT … FROM …','Leer columnas de una tabla','Mirar la hoja','SELECT fecha, gasto FROM movimientos;'],
['DISTINCT','Sin repetidos','UNICOS','SELECT DISTINCT categoria FROM movimientos;'],
['WHERE','Filtrar filas','FILTRAR','WHERE categoria = \'Restaurantes\''],
['AND / OR / IN','Varias condiciones','(c1)*(c2) / (c1)+(c2)','WHERE categoria IN (\'Restaurantes\', \'Supermercado\')'],
['BETWEEN','Entre dos valores (incluidos)','&gt;= y &lt;=','WHERE fecha BETWEEN \'2026-07-01\' AND \'2026-07-31\''],
['LIKE / ILIKE','Buscar un trozo de texto (% = cualquier cosa)','Comodín * en un filtro','WHERE comercio ILIKE \'%pepe%\''],
['ORDER BY … DESC','Ordenar de mayor a menor','ORDENAR(…;2;-1)','ORDER BY gasto DESC'],
['LIMIT','Quedarse con las primeras filas','—','LIMIT 5'],
['COUNT / SUM / AVG / MIN / MAX','Funciones de agregado','CONTARA / SUMA / PROMEDIO / MIN / MAX','SELECT SUM(gasto) FROM movimientos;'],
['GROUP BY','Resumir por grupos','Tabla dinámica, o UNICOS + SUMAR.SI.CONJUNTO','GROUP BY categoria'],
['HAVING','Filtrar grupos (después de agrupar)','Filtro de valor en la tabla dinámica','HAVING COUNT(*) &gt;= 20'],
['AS','Poner nombre a una columna','Cabecera de columna','SUM(gasto) AS total'],
['ROUND(x, 2)','Redondear','REDONDEAR','ROUND(AVG(gasto), 2)'],
['CREATE TABLE','Crear una tabla con sus tipos','—','CREATE TABLE bancos (…);'],
['Ctrl+Intro / Alt+X','Ejecutar la consulta del cursor / el script entero (DBeaver)','—','—']];

// Tarjetas de repaso de cada clase: 5 de datos y 5 de inglés por día, ya hechas.
// Se ven en la web al final de cada día y se descargan para Anki (por día o la semana entera).
//   datos: [pregunta, respuesta]      en: [frase en inglés, traducción]
// Los archivos de datos/semana-NN/anki/ se generan con: node herramientas/anki.mjs
const TARJETAS={
lun:{datos:[
['¿Para qué sirve PostgreSQL y para qué DBeaver?','PostgreSQL es el servidor de base de datos (guarda los datos, va en segundo plano); DBeaver, el programa donde escribes las consultas y ves los resultados.'],
['Esqueleto de una consulta SQL, en orden de escritura','SELECT · FROM · WHERE · GROUP BY · HAVING · ORDER BY · LIMIT'],
['Contar las filas de la tabla movimientos','<code>SELECT COUNT(*) FROM movimientos;</code> · CONTARA'],
['Lista de categorías sin repetir, en SQL','<code>SELECT DISTINCT categoria FROM movimientos;</code> · UNICOS'],
['DBeaver: ejecutar la consulta del cursor / el script entero','<kbd>Ctrl</kbd>+<kbd>Intro</kbd> / <kbd>Alt</kbd>+<kbd>X</kbd>']],
en:[
['A <b>database</b> stores data in <b>tables</b>.','Una base de datos guarda los datos en tablas.'],
['I wrote my first SQL <b>query</b>.','He escrito mi primera consulta SQL.'],
['<b>Run</b> the query and check the <b>output</b>.','Ejecuta la consulta y revisa el resultado.'],
['The table has 373 <b>rows</b> and 9 <b>columns</b>.','La tabla tiene 373 filas y 9 columnas.'],
['I <b>connected</b> DBeaver to the PostgreSQL <b>server</b>.','He conectado DBeaver al servidor de PostgreSQL.']]},

mar:{datos:[
['Los gastos de más de 100 € que no son el alquiler','<code>SELECT * FROM movimientos WHERE gasto &gt; 100 AND comercio &lt;&gt; \'Alquiler\';</code>'],
['En SQL, ¿qué comillas llevan el texto y las fechas? ¿Y los números?','Texto y fechas: comillas simples (<code>\'Gasto\'</code>, <code>\'2026-07-01\'</code>). Números: sin comillas y con punto decimal.'],
['¿Qué significa <code>LIKE \'M%\'</code>? ¿Y ILIKE?','Empieza por M (% = cualquier cosa). ILIKE hace lo mismo sin distinguir mayúsculas.'],
['¿BETWEEN incluye los extremos?','Sí: <code>BETWEEN \'2026-07-01\' AND \'2026-07-31\'</code> incluye el 1 y el 31.'],
['Los 5 gastos más grandes, en SQL','<code>… ORDER BY gasto DESC LIMIT 5;</code> · ORDENAR(…;2;-1)']],
en:[
['<b>Filter</b> the rows <b>where</b> the category is Restaurants.','Filtra las filas en las que la categoría es Restaurantes.'],
['<b>Sort</b> the results <b>in descending order</b>.','Ordena los resultados de mayor a menor.'],
['<b>Limit</b> the output to the <b>top five</b> rows.','Limita el resultado a las cinco primeras filas.'],
['The condition must be true for <b>both</b> columns.','La condición tiene que cumplirse en las dos columnas.'],
['Text values go <b>between single quotes</b>.','Los valores de texto van entre comillas simples.']]},

mie:{datos:[
['Gasto total por categoría, de mayor a menor','<code>SELECT categoria, SUM(gasto) AS total FROM movimientos WHERE tipo = \'Gasto\' GROUP BY categoria ORDER BY total DESC;</code>'],
['La regla de oro del GROUP BY','Cada columna del SELECT, o está en el GROUP BY, o va dentro de una función de agregado (SUM, COUNT, AVG, MIN, MAX).'],
['Media redondeada a 2 decimales, en SQL','<code>ROUND(AVG(gasto), 2)</code> · REDONDEAR(PROMEDIO(…);2)'],
['¿Qué es GROUP BY en Excel?','Una tabla dinámica (o UNICOS + SUMAR.SI.CONJUNTO): agrupa por una columna y resume cada grupo.'],
['DBeaver: meter un CSV en una tabla que ya existe','Clic derecho en la tabla › Import Data › CSV › delimitador, cabecera y UTF-8 › mapping «existing» › Proceed.']],
en:[
['<b>Group</b> the rows <b>by</b> category.','Agrupa las filas por categoría.'],
['<b>Aggregate functions</b> summarise each group.','Las funciones de agregado resumen cada grupo.'],
['I <b>imported</b> the CSV file into a new <b>table</b>.','He importado el archivo CSV en una tabla nueva.'],
['The <b>average</b> spend per transaction is 29.69 euros.','El gasto medio por movimiento es de 29,69 euros.'],
['The <b>total</b> matches my Excel dashboard.','El total coincide con mi dashboard de Excel.']]},

sab:{datos:[
['¿Diferencia entre WHERE y HAVING?','WHERE filtra filas antes de agrupar; HAVING filtra grupos después de agrupar (por ejemplo, <code>HAVING COUNT(*) &gt;= 20</code>).'],
['Orden en que se ejecuta una consulta','FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT'],
['¿Por qué el alias del SELECT no vale en el HAVING?','Porque el HAVING se ejecuta antes que el SELECT: el alias todavía no existe. Sí vale en el ORDER BY.'],
['Comercios con 20 movimientos de gasto o más','<code>SELECT comercio, COUNT(*) FROM movimientos WHERE tipo = \'Gasto\' GROUP BY comercio HAVING COUNT(*) &gt;= 20;</code>'],
['Meses con ahorro negativo','<code>SELECT mes, SUM(importe) FROM movimientos GROUP BY mes HAVING SUM(importe) &lt; 0;</code>']],
en:[
['What is the <b>difference between</b> WHERE and HAVING?','¿Qué diferencia hay entre WHERE y HAVING?'],
['HAVING filters groups <b>after</b> the aggregation.','HAVING filtra grupos después de agregar.'],
['The query <b>returns</b> five merchants.','La consulta devuelve cinco comercios.'],
['I solved six <b>out of</b> eight queries.','Resolví seis de ocho consultas.'],
['I <b>pushed</b> my SQL scripts to GitHub.','He subido mis scripts de SQL a GitHub.']]}};

export default {
  num: 3,
  titulo: 'SQL básico con PostgreSQL: tus movimientos y el proyecto 1, en consultas',
  resumen: 'Semana suave de Navidad: unas 4 horas, con el jueves 24 y el viernes 25 libres. Instalas PostgreSQL y DBeaver, cargas tus 373 movimientos de la semana 1 y aprendes SELECT, WHERE, ORDER BY, GROUP BY y HAVING con datos que ya conoces. El miércoles, ligero, metes los datos del proyecto 1 en PostgreSQL. El reto de 8 consultas pasa al sábado.',
  entregables: [
    'PostgreSQL y DBeaver instalados y conectados',
    'Tablas movimientos y bancos cargadas en PostgreSQL',
    'Tus consultas en semanas/semana-03/mis-ejercicios (lunes, martes, miércoles y sábado)',
    'Reto del sábado resuelto (al menos 6 de 8)',
  ],
  archivos: [
    ['movimientos.sql', 'datos/semana-03/movimientos.sql', 'Crea la tabla movimientos con tus 373 movimientos limpios de la semana 1. Se ejecuta en DBeaver con Alt+X'],
    ['movimientos_limpios.csv', 'datos/semana-03/movimientos_limpios.csv', 'Los mismos datos en CSV (separador ;, fechas aaaa-mm-dd, decimales con punto)'],
    ['bancos_ibex.csv', 'datos/semana-02/bancos_ibex.csv', 'Los datos del proyecto 1: los importas el miércoles con el asistente de DBeaver'],
    ['bancos_ibex.sql', 'datos/semana-03/bancos_ibex.sql', 'Plan B del miércoles, si el asistente de importación te da problemas'],
    ['Tarjetas de cada clase', 'datos/semana-03/anki/tarjetas_semana3.txt', '5 de datos y 5 de inglés por clase, para importar en Anki (Archivo › Importar)'],
    ['Soluciones del reto', 'datos/semana-03/soluciones_reto_sabado.txt', 'No lo abras hasta terminar el reto del sábado'],
  ],
  antes: `<p><b>Semana suave:</b> lunes, martes, miércoles (ligero, 75 minutos) y sábado. <b>El jueves 24 y el viernes 25 son libres</b>, así que el reto de la semana pasa al sábado.</p>
<p><b>Programas:</b> PostgreSQL (la base de datos) y DBeaver (donde escribes las consultas). Los instaladores los descargaste el sábado 19. Si no, el lunes tienes los enlaces.</p>
<p><b>Datos:</b> no hay datos nuevos. Usas <b>tus 373 movimientos de la semana 1</b>, ya limpios, y los <b>datos del proyecto 1</b>. Así solo tienes que pensar en el SQL, y puedes comprobar cada resultado con lo que ya sacaste en Excel.</p>
<p><b>Lo que ya sabes te sirve:</b> FILTRAR es el <code>WHERE</code>, ORDENAR es el <code>ORDER BY</code>, UNICOS es el <code>DISTINCT</code> y la tabla dinámica es el <code>GROUP BY</code>. Cada paso te dice su equivalente en Excel.</p>
<div class="files">
<div><code>movimientos.sql</code><br>tu tabla de movimientos, lista para cargar</div>
<div><code>bancos_ibex.csv</code><br>los datos del proyecto 1, para importar el miércoles</div>
<div><code>anki/</code><br>las tarjetas de cada clase</div>
<div><code>soluciones_reto_sabado.txt</code><br>no lo abras hasta el sábado</div>
</div>
<p style="margin-top:12px"><b>Las reglas siguen:</b> primero lo intentas tú y luego la IA, y si te atascas más de 10 minutos abre «Si algo falla». Tus consultas se guardan en <code>semanas/semana-03/mis-ejercicios/</code>.</p>
<p>Al final del cuaderno tienes el <a href="#columnas" data-scroll>mapa de columnas</a> de las dos tablas, con la columna de Excel de la que sale cada una.</p>`,
  R,
  dias: DAYS,
  tarjetas: TARJETAS,
  columnas: {
    intro: 'Las dos tablas de PostgreSQL de esta semana. La columna «Viene de» dice de qué columna de tus libros de Excel sale cada una.',
    cabecera: ['Tabla.columna', 'Qué guarda', 'Viene de', 'Tipo'],
    filas: COLS,
  },
  chuleta: {
    intro: 'Lo nuevo de la semana. SQL se escribe en inglés: al lado tienes qué hace y su equivalente en Excel.',
    cabecera: ['SQL', 'Para qué', 'En Excel', 'Ejemplo'],
    filas: CHEAT,
  },
};
