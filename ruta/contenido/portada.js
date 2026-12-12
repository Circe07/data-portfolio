// Texto del plan general. La «Guía de la ruta» (#/guia) muestra cada sección por su id (rutina,
// proyectos, recursos, sector, stack, ingles, movil, empleo, remoto, fuentes) y las cifras (.figs).
// Las partes dinámicas (#cards, #lib, #sal) las rellena js/app.js.

export const HTML = `
<header class="band top">
<div class="wrap">
<h1>Tu ruta a analista de datos en 20 semanas</h1>
<p class="lead">Del lunes 7 de diciembre de 2026 al 25 de abril de 2027, con dos semanas de colchón hasta el 9 de mayo. Foco de portfolio: finanzas (banca, seguros y fintech), donde el junior cobra más que la media y tú ya entiendes el negocio.</p>
<div class="figs">
<div><b>~8 h</b><span>por semana: 1 h al día y 3 h los miércoles</span></div>
<div><b>5</b><span>proyectos de portfolio, todos de finanzas</span></div>
<div><b>6</b><span>hitos, también en tu Google Calendar</span></div>
<div><b>B1+ → B2</b><span>meta de inglés: B1+ para presentar tus proyectos, B2 para el remoto internacional</span></div>
<div><b>28–36k €</b><span>junior en datos financieros, Barcelona</span></div>
</div>
<div class="map"><div class="fig" id="fig"><svg id="metro" role="img" aria-label="Plano de la ruta: 22 semanas en 5 líneas con 6 hitos"></svg></div></div>
<div class="legend" id="legend"></div>
<div class="now" id="now"></div>
<div class="hero-next" id="hero-next"></div>
</div>
</header>
<nav class="scroll" aria-label="Secciones">
<a href="#semana-1">Semana 1</a><a href="#rutina">Rutina semanal</a><a href="#semanas">Semana a semana</a><a href="#proyectos">Proyectos</a><a href="#recursos">Recursos</a><a href="#sector">Sector</a><a href="#stack">Stack</a><a href="#movil">Móvil</a><a href="#ingles">Inglés</a><a href="#empleo">CV y empleo</a><a href="#remoto">Remoto</a><a href="#fuentes">Fuentes</a>
</nav>

<section class="band alt" id="semana-1">
<div class="wrap">
<h2>Semana 1 en detalle: del 7 al 13 de diciembre</h2>
<p>Objetivo de la semana: dejar montado tu entorno y dominar las fórmulas que usa un analista para limpiar y resumir datos. Trabajarás con los movimientos bancarios de 2026 de una cuenta ficticia, con errores a propósito: fechas en dos formatos, categorías escritas de cinco maneras, importes como texto con coma decimal, huecos y 14 filas duplicadas. Es exactamente lo que te vas a encontrar en un trabajo real.</p>
<div class="files">
<div><a href="datos/semana-01/movimientos_2026.csv" download><code>movimientos_2026.csv</code></a><br>387 filas, separado por punto y coma</div>
<div><a href="datos/semana-01/mapa_comercios.csv" download><code>mapa_comercios.csv</code></a><br>tabla para normalizar comercios y categorías</div>
<div><a href="datos/semana-01/anki/anki_datos_semana1.txt" download><code>anki_datos_semana1.txt</code></a> y <a href="datos/semana-01/anki/anki_english_semana1.txt" download><code>anki_english_semana1.txt</code></a><br>25 y 35 tarjetas para importar</div>
<div><a href="datos/semana-01/soluciones_reto_viernes.txt" download><code>soluciones_reto_viernes.txt</code></a><br>no lo abras hasta el viernes</div>
</div>
<div class="btns"><a class="btn" href="#/semana/1">Abrir el cuaderno de la semana 1</a><a class="btn ghost" href="#/hoy">Ir a lo de hoy</a></div>
<p style="margin-top:14px">Resumen de los 7 días. El cuaderno tiene cada paso explicado con clics, fórmulas, qué deberías ver y errores típicos, y guarda tu progreso.</p>
<div class="days" id="days"></div>
<p style="margin-top:16px"><b>La semana está hecha si:</b> tu repo tiene el Excel limpio con su hoja de resumen y un README con 3 hallazgos, aciertas al menos 6 de las 8 preguntas del viernes y has repasado Anki al menos 5 días.</p>
</div>
</section>

<section class="band" id="rutina">
<div class="wrap cols">
<div>
<h2>Una semana tipo: corta, práctica y repetible</h2>
<p>Cada sesión de 1 hora sigue la regla 20/80: 10–12 minutos de teoría (vídeo o lectura) y el resto escribiendo consultas, fórmulas o código. El miércoles es el día de proyecto: ahí se construye lo que va al portfolio.</p>
<p>Si un día falla, no se recupera doblando: se salta y se sigue. La semana se da por buena con 5 de 7 casillas.</p>
</div>
<div class="scroll">
<table>
<thead><tr><th>Día</th><th>Tiempo</th><th>Qué haces</th></tr></thead>
<tbody>
<tr><td class="d">Lun</td><td>1 h PC</td><td>Concepto nuevo de la semana + ejercicios guiados</td></tr>
<tr><td class="d">Mar</td><td>1 h PC</td><td>Ejercicios sin ayuda (la IA solo para revisar después)</td></tr>
<tr><td class="d">Mié</td><td>3 h PC</td><td>Proyecto de portfolio: 2 bloques de 75 min con pausa</td></tr>
<tr><td class="d">Jue</td><td>1 h PC</td><td>Segundo concepto o ampliación del primero</td></tr>
<tr><td class="d">Vie</td><td>1 h PC</td><td>Reto cronometrado (25 min) + apuntes en tu repo</td></tr>
<tr><td class="d">Sáb</td><td>1 h PC</td><td>Repaso, README del proyecto, LinkedIn</td></tr>
<tr><td class="d">Dom</td><td>Libre</td><td>Descanso. Solo móvil si te apetece</td></tr>
<tr><td class="d">Diario</td><td>Trabajo</td><td>Inglés en el móvil en las horas muertas (15–20 min, tarea de la semana)</td></tr>
<tr><td class="d">Diario</td><td>Huecos</td><td>Una tarea de móvil de datos de la lista (5–15 min)</td></tr>
</tbody>
</table>
</div>
</div>
</section>

<section class="band alt" id="semanas">
<div class="wrap">
<h2>Semana a semana</h2>
<p>Pulsa una semana para abrirla. Las que tienen <b>cuaderno</b> traen cada día paso a paso; las demás muestran su esquema mientras se escribe. Marca cada semana al terminarla: se guarda en este navegador.</p>
<div id="weeks"></div>
</div>
</section>

<section class="band" id="proyectos">
<div class="wrap">
<h2>Cinco proyectos que cuentan una sola historia: datos financieros</h2>
<p>Un reclutador de banca o fintech debería ver en 30 segundos que sabes limpiar, consultar, visualizar y explicar datos de su negocio. Cada proyecto va a GitHub con un README que empieza por la conclusión, no por el código.</p>
<div class="cards" id="cards"></div>
</div>
</section>

<section class="band alt" id="recursos">
<div class="wrap">
<h2>Recursos: todos gratuitos y casi todos con práctica en el navegador</h2>
<p>Cada semana del calendario enlaza los suyos. Aquí está la biblioteca completa por fase. Regla 20/80: el recurso es para los 10–12 minutos de teoría y para desatascarte; el resto del tiempo lo pasas en tus datos.</p>
<div class="cards" id="lib"></div>
</div>
</section>

<section class="band" id="sector">
<div class="wrap cols">
<div>
<h2>Recomendación: finanzas como foco, consultoría y tech como puerta de entrada</h2>
<p>En Barcelona, el analista de datos financieros junior se mueve entre 28k y 36k €, por encima del analista BI (25–33k) y de las consultoras (24–30k). En banca, los puestos junior de riesgos con perfil analítico parten de 30–45k más un bonus del 10–15%. Tu mínimo de 25k queda en la parte baja de cualquier rango junior: es realista, y con foco financiero puedes apuntar a 28k o más.</p>
<p>Por volumen, quien más contrata analistas son las consultoras IT y las empresas de software. Muchas consultoras colocan analistas en bancos y aseguradoras, así que un portfolio financiero también te abre esas puertas. Barcelona tiene además grandes centros de banca (CaixaBank, Sabadell), seguros y fintech.</p>
<p>Las palancas que más suben el sueldo son el inglés (entre 5k y 15k de diferencia según la misma fuente) y, más adelante, saltar a product analyst o analytics engineer (45–70k con experiencia).</p>
</div>
<div>
<h3>Salario junior en Barcelona por especialidad (k € brutos/año)</h3>
<div class="rows" id="sal"></div>
<div class="scale"><span></span><div><span>20k</span><span>30k</span><span>40k</span><span>50k</span></div><span></span></div>
<p class="src" style="margin-top:10px">Línea roja discontinua: tu mínimo de 25k. Rangos de Jobrise 2026 (estimaciones) y Michael Page, Estudio de Remuneración 2026.</p>
</div>
</div>
</section>

<section class="band alt" id="stack">
<div class="wrap">
<h2>Tu stack es correcto. Lo ordeno distinto y le añado cinco piezas</h2>
<div class="cols" style="margin-top:12px">
<div>
<h3>Lo que mantengo</h3>
<ul class="k">
<li><b>SQL primero en importancia.</b> Aparece en el 63% de las ofertas analizadas; es lo que te van a examinar en la entrevista técnica.</li>
<li><b>Excel.</b> En el 54% de las ofertas, y el estándar en banca y finanzas. Lo usarás en su versión web, gratis. Como programador lo dominarás rápido: dos semanas.</li>
<li><b>Python con pandas.</b> Ya sabes Python, así que solo aprendes la parte de datos. Es tu diferenciador frente a otros juniors.</li>
<li><b>Power BI en vez de Tableau.</b> En España domina en banca, consultoría y empresas Microsoft. Tableau queda como opcional: lo que aprendas en Power BI se traslada en una semana.</li>
</ul>
</div>
<div>
<h3>Lo que añado</h3>
<ul class="k">
<li><b>Estadística aplicada.</b> Descriptiva, distribuciones, correlación, test de hipótesis y A/B test. Repartida en las semanas, sin bloque teórico.</li>
<li><b>Git, GitHub y una web de portfolio.</b> Eres desarrollador web: un portfolio en GitHub Pages bien hecho te pone por delante de casi todos los candidatos.</li>
<li><b>Métricas de negocio financiero.</b> P&amp;L, márgenes, morosidad, churn, LTV, rentabilidad y volatilidad. Saber qué preguntar vale tanto como saber programar.</li>
<li><b>IA como copiloto, con reglas.</b> Primero lo resuelves tú, luego la IA revisa o propone alternativas, y siempre verificas el resultado contra los datos. Saber contarlo en entrevista suma.</li>
<li><b>El stack de las empresas internacionales.</b> BigQuery (sandbox gratuito) desde la semana 6, y en el proyecto final dbt para modelar con tests y Looker Studio para el dashboard: es lo que piden las ofertas remotas.</li>
</ul>
</div>
</div>
</div>
</section>

<section class="band" id="movil">
<div class="wrap cols">
<div>
<h2>Tareas para los huecos del móvil</h2>
<p>De 5 a 15 minutos, sin teclado. Elige una al día; cuentan como práctica real, no como relleno.</p>
</div>
<ul class="k">
<li><b>Flashcards</b> (Anki u otra app): funciones de Excel, cláusulas SQL, medidas DAX y métodos de pandas. Cada clase trae ya 5 tarjetas de datos y 5 de inglés: se repasan en la web o se importan a Anki.</li>
<li><b>Leer una consulta y predecir el resultado</b> antes de mirarlo: ejercicios de SQLBolt o DataLemur funcionan en el navegador del móvil.</li>
<li><b>Vídeos cortos de estadística</b> (StatQuest, en inglés con subtítulos: cuenta también como práctica de inglés).</li>
<li><b>Una noticia financiera, una pregunta de datos.</b> Lee una noticia y apunta qué dato harías falta para comprobarla. Así salen ideas para proyectos.</li>
<li><b>Radar de ofertas.</b> Desde la semana 8, abre 2 ofertas en LinkedIn e InfoJobs y anota en un Sheet las herramientas que piden. Es tu propio estudio de mercado.</li>
<li><b>Borrador del post semanal</b> de LinkedIn contando lo que has aprendido o construido.</li>
<li><b>Entrevista en voz alta</b> (desde la semana 15): responde una pregunta típica en 2 minutos y grábate.</li>
</ul>
</div>
</section>

<section class="band alt" id="ingles">
<div class="wrap cols">
<div>
<h2>Inglés: 15–20 minutos al día en las horas muertas del trabajo</h2>
<p>Partes de un nivel básico-intermedio. En 20 semanas el objetivo realista no es hablar como nativo, sino tres cosas concretas que se notan en el sueldo y en las entrevistas: leer documentación técnica sin traductor, escribir tus README y tu CV en inglés, y presentar tus proyectos y tu pitch en voz alta.</p>
<p>Cada semana tiene su tarea de inglés en el calendario, ligada a lo que estás aprendiendo de datos, así una práctica refuerza la otra. Desde la semana 8, una conversación semanal (intercambio de idiomas o Tandem) es lo que más acelera. Para el remoto internacional la meta es B2: lo mides con el EF SET (gratis) en la semana 12 y otra vez en la 20.</p>
</div>
<ul class="k">
<li><b>Semanas 1–7, base:</b> app diaria, Anki de vocabulario de datos, podcasts cortos y herramientas configuradas en inglés.</li>
<li><b>Semanas 8–13, escribir, leer y empezar a hablar:</b> desde la semana 7, README, commits y CV en inglés; vocabulario financiero; una conversación a la semana.</li>
<li><b>Semanas 14–20, hablar:</b> pitch de 60 segundos, presentar proyectos en 2 minutos, simulacro de entrevista en inglés.</li>
<li><b>Regla con la IA:</b> primero escribes tú, después te corrige. Al revés no aprendes.</li>
<li><b>Por qué importa:</b> según Jobrise, entre perfiles parecidos el inglés supone entre 5k y 15k al año, y es la llave del remoto para empresas extranjeras (piden B2–C1).</li>
</ul>
</div>
</section>

<section class="band" id="empleo">
<div class="wrap">
<h2>CV, LinkedIn y búsqueda: empieza en la semana 8, aplica desde la 14</h2>
<div class="cols" style="margin-top:12px">
<div>
<h3>CV (una página)</h3>
<ul class="k">
<li>Titular: «Data Analyst · SQL, Python, Power BI · background en desarrollo de software».</li>
<li>Tu experiencia como programador se reescribe en clave de datos: integraciones, automatizaciones, bases de datos, IA en flujos de trabajo.</li>
<li>Sección de proyectos arriba, con una cifra o hallazgo en cada línea y enlace al repo.</li>
<li>Versión principal en inglés: una página, sin foto ni datos personales de más, con tu nivel EF SET. La española, para empresas locales.</li>
</ul>
</div>
<div>
<h3>LinkedIn</h3>
<ul class="k">
<li>Semana 8: perfil en inglés (titular, «About», banner) y «Open to work» visible solo a reclutadores, con trabajo remoto en España y EMEA.</li>
<li>Un post por proyecto terminado, con captura del dashboard y la conclusión principal.</li>
<li>Conecta con 5 analistas o reclutadores de datos a la semana, en Barcelona y de empresas internacionales, con nota corta en inglés.</li>
</ul>
</div>
<div>
<h3>Búsqueda</h3>
<ul class="k">
<li>Semanas 14–17: 5 candidaturas a la semana; desde la 18: 10, priorizando banca, seguros, fintech y consultoras con clientes financieros.</li>
<li>Portales: LinkedIn, InfoJobs, Tecnoempleo y las webs de empleo de las empresas.</li>
<li>La mitad de las candidaturas, a empresas internacionales (en Barcelona o remoto EMEA). Detalle en la pestaña «Remoto».</li>
<li>Seguimiento en un Sheet: empresa, fecha, estado, contacto. Es otro mini proyecto de datos.</li>
</ul>
</div>
</div>
</div>
</section>

<section class="band alt" id="remoto">
<div class="wrap">
<h2>Remoto internacional desde España: lo que piden y cómo te contratan</h2>
<p>Hay ofertas reales abiertas a España, pero el remoto al 100 % para juniors escasea: solo un 2,8 % de las ofertas de analista que analizó 365 Data Science eran remotas. El camino más realista es entrar en una empresa internacional con oficina en Barcelona (remoto o híbrido, y todo en inglés) y dar el salto al remoto puro con 1-2 años de experiencia.</p>
<div class="cols" style="margin-top:12px">
<div>
<h3>Lo que se repite en las ofertas</h3>
<ul class="k">
<li><b>SQL sobre un almacén en la nube:</b> BigQuery o Snowflake (Glovo, Booksy, Deel).</li>
<li><b>Looker</b> o Tableau más que Power BI. Looker Studio es gratis y vale para el portfolio.</li>
<li><b>dbt y git:</b> modelos versionados y con tests. Aquí tu pasado de desarrollador pesa mucho.</li>
<li><b>A/B testing</b> y estadística básica.</li>
<li><b>Inglés B2 como mínimo</b>, y el español suma en empresas que operan en España.</li>
</ul>
</div>
<div>
<h3>Cómo te contratan</h3>
<ul class="k">
<li><b>EOR</b> (Deel, Remote.com, Oyster): la empresa extranjera te hace un contrato español con nómina y Seguridad Social. Es lo más cómodo: pide esto primero.</li>
<li><b>Contractor:</b> te das de alta como autónomo y facturas. Cuota de 80 €/mes el primer año (tarifa plana), luego según ingresos. Pide un 25-35 % más que en nómina para cubrir cuotas, vacaciones y huecos.</li>
<li><b>Empresa con entidad en España:</b> contrato normal, aunque trabajes en remoto.</li>
</ul>
</div>
<div>
<h3>Dónde buscar y qué evitar</h3>
<ul class="k">
<li>LinkedIn (remoto, ubicación España/EMEA), Remote OK, We Work Remotely, Remotive, Wellfound y las webs de empleo de las empresas.</li>
<li>Lee la letra pequeña: «Remote» a menudo significa «remoto dentro de un país» (EE. UU., Reino Unido o Polonia).</li>
<li>Las empresas de EE. UU. casi nunca contratan juniors desde España: apunta antes a empresas europeas y a las que contratan por EOR.</li>
<li>Señales de alarma: te piden pagar algo, una entrevista solo por chat o una oferta sin entrevista técnica.</li>
</ul>
</div>
</div>
<p style="margin-top:12px">Referencia salarial: la mediana de analista de datos en Barcelona es de unos 43k (de 31k a 49k entre el 25 % y el 75 %, Levels.fyi). Una oferta de Barcelona con un 80 % de remoto, dirigida a exdesarrolladores con SQL, Python, Looker y git, ofrecía 35-40k.</p>
</div>
</section>

<section class="band" id="fuentes">
<div class="wrap">
<h2>Fuentes</h2>
<ul class="k src">
<li><a href="https://jobrise.io/es/blog/salario-data-analyst-barcelona-2026/">Jobrise: Salario de Data Analyst en Barcelona 2026</a> (rangos por nivel, tipo de empresa y especialidad; son estimaciones del propio artículo).</li>
<li><a href="https://eiposgrados.com/wp-content/uploads/2026/06/Estudio-de-Remuneracion-2026-Michael-Page-Spain.pdf">Michael Page: Estudio de Remuneración 2026 España</a> (banca, fintech y seguros, perfiles junior).</li>
<li><a href="https://365datascience.com/career-advice/data-analyst-job-outlook/">365 Data Science: Data Analyst Job Outlook 2026</a> (1.000 ofertas de LinkedIn, sobre todo de EE. UU.; útil para el peso relativo de las habilidades).</li>
<li><a href="https://www.wearedevelopers.com/en/jobs/ext/6121694/data-analyst-for-spain">Glovo (Delivery Hero): Data Analyst, remoto o Barcelona</a>, <a href="https://apply.workable.com/booksy-1/jobs/view/AACB8C8A73.md">Booksy: Marketing Data Analyst</a> y <a href="https://remotive.com/remote/jobs/data/data-analyst-4618825">Deel: Data Analyst, remoto en España</a> (ofertas reales: BigQuery, Looker, dbt, A/B testing, inglés B2).</li>
<li><a href="https://www.michaelpage.es/job-detail/data-analyst-80-remote-barcelona/ref/jn-062026-7042696">Michael Page: Data Analyst, 80 % remoto, Barcelona</a> (35-40k, para exdesarrolladores).</li>
<li><a href="https://www.levels.fyi/t/data-analyst/locations/barcelona-esp">Levels.fyi: salarios de Data Analyst en Barcelona</a> y <a href="https://365datascience.com/career-advice/the-data-analyst-job-market/">365 Data Science: The Data Analyst Job Market 2026</a> (cuota de ofertas remotas).</li>
<li><a href="https://vivid.money/en-es/blog/self-employed-contribution-spain-2026/">Vivid: cuota de autónomos 2026</a> (tarifa plana de 80 €/mes el primer año).</li>
<li><a href="https://jobrise.io/es/blog/empleos-data-analyst-remoto-espana-2026/">Jobrise: Empleos de Data Analyst en remoto en España 2026</a> (Power BI frente a Tableau y Looker, nivel de inglés).</li>
</ul>
</div>
</section>
`;

/** Resumen de la semana 1 que se muestra en la portada (r: recursos de RECURSOS en ruta.js). */
export const RESUMEN_S1=[
{r:['anki','coddy'],d:'Lunes 7',h:'1 h',c:'',b:[['10 min','Teoría: lee la parte de la semana 1 de este plan y mira qué es un CSV y por qué importan el separador y el decimal'],['20 min','Crea en GitHub el repo «data-portfolio» con un README breve y las carpetas 01-excel a 05-final. Clónalo en tu PC'],['25 min','Abre movimientos_2026.xlsx en Excel para la web, ponlo en configuración regional de España y anota cuántas filas tiene y qué problemas ves'],['5 min','Repasa las 10 tarjetas de la clase de hoy']],m:'Importa los dos mazos de Anki en el PC (Archivo > Importar) y sincroniza. Inglés: primeras 10 tarjetas del mazo English.'},
{r:['limpiar','espacios','dupl','dclean'],d:'Martes 8',h:'1 h',c:'',b:[['10 min','Teoría: las funciones de limpieza (ESPACIOS, MINUSC/NOMPROPIO, VALOR, SUSTITUIR, FECHANUMERO)'],['45 min','Limpia en columnas nuevas, sin tocar los datos originales: fecha real, importe numérico y categoría normalizada. Después quita los duplicados y comprueba que quedan 373 filas'],['5 min','Repasa las 10 tarjetas de la clase de hoy']],m:'Anki los dos mazos. Inglés: lee en voz alta las 5 frases en inglés de las tarjetas de hoy.'},
{r:['xlookup','formulas','coddy'],d:'Miércoles 9',h:'3 h',c:'wed',b:[['75 min','Bloque 1. Columnas calculadas: mes (TEXTO aaaa-mm), día de la semana, tipo Ingreso o Gasto con SI, y comercio y categoría limpios con BUSCARX contra mapa_comercios. Las categorías vacías se rellenan desde el mapa'],['20 min','Pausa de verdad, fuera de la pantalla'],['75 min','Bloque 2. Hoja «Resumen»: ingresos, gastos y ahorro por mes con SUMAR.SI.CONJUNTO, gasto por categoría, top 5 comercios y ticket medio con PROMEDIO.SI.CONJUNTO. Un gráfico de barras de gasto mensual'],['10 min','Guarda, sube a GitHub y repasa las tarjetas de hoy']],m:'Inglés: escribe 3 frases sobre lo que has hecho hoy («I cleaned…», «I created…») con palabras de las tarjetas.'},
{r:['formulas','xvsv'],d:'Jueves 10',h:'1 h',c:'',b:[['10 min','Teoría: referencias absolutas ($), búsqueda con dos criterios y funciones de fecha (FIN.MES, DIASEM)'],['40 min','Añade el saldo acumulado fila a fila, el gasto por día de la semana y una validación de datos con la lista de categorías. Comprueba que el gasto total cuadra entre tu tabla y tu resumen'],['10 min','Repasa en la chuleta el nombre en inglés de cada fórmula que has usado (tarea de inglés de la semana)']],m:'Anki los dos mazos. Escucha un episodio de BBC 6 Minute English.'},
{r:[],d:'Viernes 11',h:'1 h',c:'',b:[['25 min','Reto cronometrado: responde con tus fórmulas las 8 preguntas de abajo, sin IA'],['10 min','Corrige con soluciones_reto_viernes.txt y rehaz cada fallo'],['25 min','Escribe el README de la carpeta 01-excel: pregunta, datos, qué limpiaste y 3 hallazgos con cifras']],m:'Inglés: traduce el primer hallazgo de tu README al inglés.'},
{r:['pivot'],d:'Sábado 12',h:'1 h',c:'',b:[['20 min','Repaso: rehaz sin mirar las 3 fórmulas que más te costaron'],['20 min','Pule el README y sube todo a GitHub'],['20 min','Prepara la semana 2: elige 3 bancos del IBEX (por ejemplo Santander, BBVA y CaixaBank) y descarga sus resultados anuales para el proyecto 1']],m:'Anki los dos mazos. Marca la semana 1 como completada en el calendario de abajo.'},
{r:[],d:'Domingo 13',h:'Libre',c:'off',b:[['—','Descanso. Si te apetece, solo Anki en el móvil']],m:''}];

/** Preguntas del reto del viernes de la semana 1. */
export const RETO_S1=['Gasto en Restaurantes en fin de semana','Mes con la tasa de ahorro más baja','Número de compras en Amazon','Gasto medio mensual en Suscripciones','Porcentaje del gasto total que es Vivienda','Mayor gasto individual que no es el alquiler','Bizum recibidos: cuántos y cuánto suman','Gasto en Transporte en el segundo trimestre'];

/** Salario junior en Barcelona por especialidad (k €). h: destacada. */
export const SAL=[
{n:'Datos financieros (banca, seguros, fintech)',lo:28,hi:36,h:1},
{n:'Riesgos en banca, junior (Michael Page)',lo:30,hi:45,h:1},
{n:'Marketing',lo:28,hi:35},
{n:'Operaciones (logística, retail)',lo:27,hi:34},
{n:'BI Analyst',lo:25,hi:33},
{n:'Consultora, junior',lo:24,hi:30},
{n:'Empresa internacional, 80 % remoto (Michael Page)',lo:35,hi:40,h:1}];
