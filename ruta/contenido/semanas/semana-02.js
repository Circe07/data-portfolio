// Semana 2 · Excel para la web: tablas dinámicas, fórmulas de matriz y primer dashboard (proyecto 1: bancos del IBEX).
// Mismo formato que la semana 1:
//   steps: [minutos, título, subtítulo, H({...})]   → pasos con casilla y desplegable
//   ex:    [título, enunciado, resultado esperado, H({...}) opcional, texto del desplegable opcional]
//   mob:   tareas de móvil (cuentan 5 min cada una)
// Las cifras de «Deberías ver» salen de los datos reales (comprobadas con script).
import { H, M, enlazador } from '../helpers.js';

const R={
pivot:['Microsoft: crear una tabla dinámica','https://support.microsoft.com/es-es/Excel/get-started/create-a-pivottable-to-analyze-worksheet-data'],
mostrar:['Microsoft: mostrar porcentajes en una tabla dinámica (Mostrar valores como)','https://support.microsoft.com/es-es/Excel/show-different-calculations-in-pivottable-value-fields'],
segm:['Microsoft: usar segmentaciones para filtrar datos','https://support.microsoft.com/es-es/Excel/get-started/use-slicers-to-filter-data'],
sumifs:['Microsoft: sumar valores con varias condiciones (SUMAR.SI.CONJUNTO)','https://support.microsoft.com/es-es/excel/sum-values-based-on-multiple-conditions'],
san:['Santander: informe financiero 4T 2025 (PDF)','https://www.santander.com/content/dam/santander-com/es/documentos/resultados-trimestrales/2025/4t/rt-4t-2025-informe-financiero-banco-santander-es.pdf'],
bbva:['BBVA: informe enero-diciembre 2025 (PDF)','https://accionistaseinversores.bbva.com/wp-content/uploads/2026/02/Informe-Enero-Diciembre-2025_esp.pdf'],
caixa:['CaixaBank: nota de prensa de resultados 2025 (PDF)','https://www.caixabank.com/StaticFiles/pdfs/260130_OIR_Nota_prensa_2025_es.pdf'],
pg:['PostgreSQL: descargas para Windows','https://www.postgresql.org/download/windows/'],
dbeaver:['DBeaver Community: descarga','https://dbeaver.io/download/'],
bbc:['BBC 6 Minute English','https://www.bbc.co.uk/learningenglish/english/features/6-minute-english'],
saylor:['Saylor Academy: PRDV006 Spreadsheets II (examen final gratis)','https://learn.saylor.org/course/PRDV006']};
const a = enlazador(R);

const DAYS=[
{id:'lun',n:'Lunes',d:'14 dic',h:'1 h',hito:'Tabla dinámica',
goal:'Resumir 373 movimientos en una tabla de categorías por mes sin escribir ni una fórmula.',
note:`<h3>Apunte: qué es una tabla dinámica</h3>
<ul><li><b>Es un GROUP BY con ratón.</b> Eliges qué va en filas (por ejemplo la categoría), qué va en columnas (el mes) y qué se suma (el gasto). Excel agrupa y suma por ti.</li>
<li><b>Necesita datos «en largo»:</b> una fila por movimiento y una columna por campo, con cabecera en la fila 1. Tu hoja Datos de la semana 1 ya está así.</li>
<li><b>No modifica los datos.</b> Se crea en una hoja aparte. Si cambian los datos, clic derecho en la tabla › <b>Actualizar</b>. Si algo sale raro, borras la hoja y la vuelves a crear.</li>
<li><b>Cuatro áreas:</b> Filas, Columnas, Valores y Filtros. Casi todo el trabajo es arrastrar campos a esas áreas y elegir cómo se resumen (suma, promedio, recuento).</li>
<li><b>«Mostrar valores como» % del total general</b> convierte importes en pesos: en vez de «9.350 €» ves «40,9 %». En finanzas se usa muchísimo.</li></ul>`,
steps:[
[5,'Baja el material de la semana y abre tu libro de la semana 1','El libro de Excel con los 373 movimientos limpios.',H({p:[
'Abre la terminal en tu carpeta del repo: <code>cd C:\\workspace\\data-portfolio</code>.',
'Escribe <code>git pull</code> y pulsa <kbd>Intro</kbd>.',
'Abre en Excel para la web (desde OneDrive) tu libro <b>Semana 1 · Movimientos 2026</b>.'],
ver:'La carpeta <code>ruta/datos/semana-02/</code> con <code>bancos_ibex.xlsx</code>, <code>bancos_ibex.csv</code> y la carpeta <code>anki</code>. Tu hoja Datos tiene columnas de la A a la R y datos hasta la fila 374.',
err:['Si a tu hoja Datos le faltan columnas (por ejemplo N «tipo» u O «gasto»), créalas ahora con las fórmulas del mapa de columnas de la semana 1. Las necesitas lunes y martes.']})],
[10,'Lee el apunte de arriba','Fíjate en las cuatro áreas: Filas, Columnas, Valores y Filtros.'],
[20,'Crea tu primera tabla dinámica: gasto por categoría','Una fila por categoría, con la suma del gasto.',H({p:[
'En la hoja Datos, haz clic en cualquier celda con datos y pulsa <kbd>Ctrl</kbd>+<kbd>A</kbd> para seleccionar todo (de A1 a R374).',
M('Insertar › Tabla dinámica')+'. Elige que se coloque en una <b>hoja de cálculo nueva</b> y pulsa <b>Aceptar</b>.',
'Se abre una hoja nueva con el panel <b>Campos de tabla dinámica</b> a la derecha. Renombra la hoja a <b>Pivot</b> (doble clic en la pestaña de abajo).',
'Arrastra <code>categoria_ok</code> al área <b>Filas</b>.',
'Arrastra <code>gasto</code> al área <b>Valores</b>. Debe decir «Suma de gasto».',
'Arrastra <code>tipo</code> al área <b>Filtros</b>. Encima de la tabla aparece un desplegable «tipo»: ábrelo, elige <b>Gasto</b> y acepta.',
'Ordena de mayor a menor: clic derecho en cualquier número de la columna «Suma de gasto» › '+M('Ordenar › Ordenar de mayor a menor')+'.'],
ver:'9 categorías, de Vivienda (<b>9.350</b>) a Transferencias (<b>223,12</b>). La fila «Total general» dice <b>22.884,72</b>, el mismo gasto total que en tu hoja Resumen de la semana 1.',
err:['El total no coincide: la selección no llegaba a la fila 374. Borra la hoja Pivot y repite seleccionando con <kbd>Ctrl</kbd>+<kbd>A</kbd> desde una celda de datos.','Sale «Ingresos» con 0: falta el filtro de tipo (paso 6).','No ves el panel: haz clic en una celda de la tabla dinámica; si sigue sin salir, en la pestaña '+M('Tabla dinámica')+' pulsa <b>Lista de campos</b>.','Dice «Cuenta de gasto» en vez de «Suma»: haz clic en el campo dentro de Valores › Configuración de campo de valor › Suma.']})],
[15,'Añade los meses en columnas y los porcentajes','Pasar de una lista a una matriz categoría × mes.',H({p:[
'Arrastra <code>mes</code> al área <b>Columnas</b>.',
'Mira la tabla: ahora cada categoría tiene 11 columnas (de 2026-01 a 2026-11) y un total a la derecha.',
'Para ver pesos en vez de euros: en el área Valores, haz clic en «Suma de gasto» › <b>Configuración de campo de valor</b> › pestaña <b>Mostrar valores como</b> › <b>% del total general</b> › Aceptar. Mira la columna «Total general».',
'Vuelve a ponerlo en <b>Sin cálculo</b> para el ejercicio.'],
ver:'Con «% del total general», el total de Vivienda dice <b>40,9 %</b> y el de Supermercado <b>22,6 %</b>. En euros, la celda Restaurantes / 2026-05 dice <b>233,28</b>.',
err:['Los meses salen desordenados: clic en la flechita de «Etiquetas de columna» › Ordenar de A a Z.','Salen más de 2 decimales: selecciona los números y '+M('Inicio › Formato de número › Número')+'.']})],
[10,'Importa las tarjetas de Anki de la semana','Un solo archivo con las tarjetas de todas las clases.',H({p:[
'En Anki de escritorio: '+M('Archivo › Importar')+' y elige <code>ruta/datos/semana-02/anki/tarjetas_semana2.txt</code>. Trae 5 tarjetas de datos y 5 de inglés por día y ya sabe a qué mazo va cada una (<b>Datos</b> o <b>English</b>): solo pulsa Importar.',
'Repasa las 10 de hoy al final de la clase (también las ves en la web).',
'Sincroniza (botón de arriba) para tenerlas en el móvil.']})]],
ex:[['Ejercicio 1: lee tu tabla dinámica','<ol><li>¿Qué categoría tiene más gasto en marzo (sin contar Vivienda)?</li><li>¿En qué mes se gastó menos en Supermercado? ¿Por qué crees que pasa?</li><li>¿Cuánto se gastó en Restaurantes en mayo?</li><li>¿Qué porcentaje del gasto total es Supermercado?</li></ol>',
'1: Supermercado, 599,28 €. 2: julio, 280,49 € (mes de vacaciones: se compra fuera o se viaja). 3: 233,28 €. 4: 22,6 %.']],
mob:['Anki: primeras 10 tarjetas nuevas del mazo English','Inglés: busca cómo se dice «tabla dinámica» y «segmentación» en inglés (pivot table, slicer) y úsalo en una frase']},

{id:'mar',n:'Martes',d:'15 dic',h:'1 h',hito:'Filtros con fórmulas',
goal:'Hacer la tabla dinámica interactiva y sacar listas filtradas y ordenadas con fórmulas de matriz.',
note:`<h3>Apunte: fórmulas que devuelven tablas enteras</h3>
<ul><li><b>Fórmulas de matriz dinámicas:</b> una sola fórmula devuelve muchas filas y se «derrama» hacia abajo y a la derecha. Ya usaste dos en la semana 1: <code>UNICOS</code> y <code>ORDENAR</code>.</li>
<li><b>FILTRAR(datos; condición)</b> devuelve solo las filas que cumplen la condición. Para dos condiciones a la vez se multiplican: <code>(cond1)*(cond2)</code> significa «y».</li>
<li><b>El operador <code>#</code></b> se refiere a todo lo que ha derramado una celda: <code>A2#</code> es «la lista entera que empieza en A2», crezca o encoja.</li>
<li><b>Es SQL con otra ropa:</b> FILTRAR es el <code>WHERE</code>, UNICOS + SUMAR.SI.CONJUNTO es el <code>GROUP BY</code> y ORDENAR es el <code>ORDER BY</code>. La semana que viene lo escribes en SQL de verdad y verás que ya entiendes la lógica.</li>
<li><b>Segmentación</b> (slicer en inglés): un panel de botones que filtra una tabla dinámica y su gráfico sin tocar los datos. Es lo que hace que un dashboard sea interactivo.</li></ul>`,
steps:[
[15,'Añade una segmentación y un gráfico a tu tabla dinámica','El primer paso hacia un dashboard interactivo.',H({p:[
'En la hoja Pivot, quita <code>mes</code> de Columnas (arrástralo fuera del área, o desmárcalo en la lista de campos) para volver a la lista por categoría.',
'Haz clic en una celda de la tabla dinámica. '+M('Insertar › Barra › Barra agrupada')+'. Excel crea un gráfico conectado a la tabla dinámica (un gráfico dinámico).',
'Con una celda de la tabla dinámica seleccionada: '+M('Insertar › Segmentación de datos')+'. Marca <code>mes</code> y pulsa Aceptar.',
'Coloca la segmentación junto al gráfico. Pulsa el botón <b>2026-07</b>.',
'Para volver a ver todos los meses, pulsa el icono de borrar filtro (embudo con una X) en la esquina de la segmentación.'],
ver:'Con solo julio, la barra de Supermercado baja a <b>280,49</b> y la de Vivienda a <b>850</b>. El gráfico cambia a la vez que la tabla.',
err:['El gráfico no cambia con la segmentación: está hecho a partir de la hoja Datos, no de la tabla dinámica. Bórralo y créalo con una celda de la tabla seleccionada.','No encuentras Segmentación: también está en la pestaña '+M('Tabla dinámica › Insertar segmentación de datos')+'. Más ayuda: {{segm}}.']})],
[10,'Lee el apunte de las fórmulas de matriz','Fíjate en el <code>*</code> para combinar condiciones y en el <code>#</code>.'],
[20,'Gasto por comercio con UNICOS, FILTRAR y ORDENAR','Un GROUP BY … ORDER BY hecho con fórmulas.',H({p:[
'Crea una hoja nueva llamada <b>Consultas</b> (el + de abajo).',
'Cabeceras: A1 <code>comercio</code>, B1 <code>gasto</code>, C1 <code>movimientos</code>.',
'En <b>A2</b>: <code>=UNICOS(FILTRAR(Datos!K2:K374;Datos!N2:N374="Gasto"))</code>. Lista de comercios que tienen algún gasto, sin repetir.',
'En <b>B2</b>: <code>=SUMAR.SI.CONJUNTO(Datos!O2:O374;Datos!K2:K374;A2#)</code>. Fíjate en el <code>A2#</code>: suma para cada comercio de la lista, y la fórmula también se derrama sola.',
'En <b>C2</b>: <code>=CONTAR.SI.CONJUNTO(Datos!K2:K374;A2#;Datos!N2:N374;"Gasto")</code>.',
'En <b>E2</b>: <code>=ORDENAR(A2:C20;2;-1)</code>. Ordena las tres columnas por la 2.ª (el gasto), de mayor a menor.'],
ver:'La lista de A tiene <b>19</b> comercios (A2:A20). En E2:G6, los 5 primeros: Alquiler <b>9.350</b> (11), Mercadona <b>2.699,42</b> (54), Bonpreu <b>1.501,06</b> (37), Amazon <b>1.114,34</b> (19) y Zara <b>1.104,42</b> (15).',
err:['<code>#¡DESBORDAMIENTO!</code>: hay algo escrito en las celdas donde tiene que derramarse el resultado. Borra lo que haya debajo o a la derecha.','<code>#¡CALC!</code> en FILTRAR: ninguna fila cumple la condición. Revisa que en la columna N pone exactamente «Gasto».','B2 da un solo número en vez de una lista: te falta el <code>#</code> detrás de A2.']})],
[10,'FILTRAR con dos condiciones: los gastos grandes','Todos los gastos de más de 100 € que no son el alquiler.',H({p:[
'En la hoja Consultas, en <b>I1</b> escribe <code>gastos_grandes</code>.',
'En <b>I2</b>: <code>=FILTRAR(Datos!H2:O374;(Datos!O2:O374&gt;100)*(Datos!K2:K374&lt;&gt;"Alquiler"))</code>',
'Las fechas saldrán como números (46037…): selecciona la primera columna del resultado y '+M('Inicio › Formato de número › Fecha corta')+'.',
'Cuenta las filas en una celda libre: <code>=FILAS(I2#)</code>.'],
ver:'<b>6</b> filas (facturas de luz y compras grandes). La mayor es la de Endesa del 15/01/2026, <b>146,26</b>, la misma que en el reto de la semana 1.',
err:['Sale <code>#¡VALOR!</code>: los dos rangos de las condiciones tienen que tener el mismo tamaño (de la fila 2 a la 374).']})],
[5,'Guarda y sube','Descarga el libro y súbelo a mis-ejercicios.',H({p:[
M('Archivo › Guardar como › Descargar una copia')+'.',
'Guárdalo en <code>semanas/semana-02/mis-ejercicios/</code> (crea las carpetas si no existen).',
'<code>git add .</code>, <code>git commit -m "Semana 2: tabla dinámica y fórmulas de matriz"</code>, <code>git push</code>.']})]],
ex:[['Ejercicio 2: escríbelo tú','<ol><li>Con UNICOS y FILTRAR, saca la lista de categorías que tienen algún gasto. ¿Cuántas son?</li><li>Con FILTRAR, saca los movimientos de Restaurantes de mayo (columna L = «Restaurantes» y columna M = «2026-05»). ¿Cuántos son y cuánto suman?</li><li>¿Cuántos movimientos de gasto hay en Restaurantes en todo el año?</li></ol>',
'1: 9 categorías. 2: 8 movimientos que suman 233,28 € (el mismo número que en la tabla dinámica del lunes). 3: 70.',
H({p:['1: <code>=UNICOS(FILTRAR(Datos!L2:L374;Datos!N2:N374="Gasto"))</code> y <code>=FILAS(…#)</code> para contarlas.','2: <code>=FILTRAR(Datos!A2:O374;(Datos!L2:L374="Restaurantes")*(Datos!M2:M374="2026-05"))</code>. Para sumar: <code>=SUMA(FILTRAR(Datos!O2:O374;(Datos!L2:L374="Restaurantes")*(Datos!M2:M374="2026-05")))</code>.','3: <code>=CONTAR.SI.CONJUNTO(Datos!L2:L374;"Restaurantes";Datos!N2:N374;"Gasto")</code>']}),'Ver las fórmulas']],
mob:['Anki: los dos mazos','Inglés: un episodio de BBC 6 Minute English']},

{id:'mie',n:'Miércoles',d:'16 dic',h:'3 h',hito:'Ratios calculados',
goal:'Proyecto 1: comparar la cuenta de resultados de Santander, BBVA y CaixaBank en 2023-2025 y calcular sus ratios clave.',
note:`<h3>Apunte: los 4 ratios con los que se compara un banco</h3>
<ul><li><b>Eficiencia = gastos de explotación / margen bruto.</b> De cada 100 € que ingresa, cuántos se van en personal, oficinas y tecnología. <b>Cuanto más baja, mejor.</b> En la gran banca española ronda el 40 %.</li>
<li><b>Peso del margen de intereses = margen de intereses / margen bruto.</b> Cuánto depende el banco de prestar dinero. Si el BCE baja los tipos, los bancos con más peso lo notan más.</li>
<li><b>Provisiones / margen bruto.</b> Qué parte de los ingresos se reserva para préstamos que quizá no se cobren. Es una medida simple del riesgo de la cartera.</li>
<li><b>Margen neto = beneficio atribuido / margen bruto.</b> De cada 100 € de ingresos, cuántos acaban como beneficio para los accionistas.</li>
<li><b>Ojo con las cifras «ordinarias» y las «estatutarias».</b> Los bancos publican dos versiones: la oficial (estatutaria) y una sin efectos extraordinarios (ordinaria). Nuestro CSV usa la estatutaria, salvo las provisiones de Santander, que solo aparecen en la ordinaria. Anotar siempre qué versión usas es parte del trabajo de un analista.</li></ul>`,
steps:[
[15,'Lee el apunte y crea la hoja del proyecto','Una hoja nueva solo para el proyecto 1.',H({p:[
'Sube <code>ruta/datos/semana-02/bancos_ibex.xlsx</code> a OneDrive (+ Agregar nuevo › Carga de archivos) y ábrelo en Excel para la web.',
'Cámbiale el nombre (clic en el nombre, arriba) a <b>P1 Bancos IBEX</b>.',
'Comprueba que la configuración regional es España: escribe <code>=1,5+1</code> en una celda libre y debe dar 2,5. Bórrala.']})],
[10,'Mira la hoja Datos','45 filas: 3 bancos × 3 años × 5 conceptos, en formato largo.',H({p:[
'Fija la cabecera: '+M('Vista › Inmovilizar › Inmovilizar fila superior')+'.',
'Recorre las filas: cada fila es un dato (un banco, un año, un concepto y su importe). Es el mismo formato «en largo» que el lunes.',
'Si tienes curiosidad, abre <code>bancos_ibex.csv</code> con el Bloc de notas: es lo mismo en texto plano.'],
ver:'4 columnas: A <code>banco</code>, B <code>ejercicio</code>, C <code>concepto</code>, D <code>importe_meur</code>. 46 filas contando la cabecera. D2 = <b>43261</b> alineado a la derecha (es un número).'})],
[30,'Comprueba las cifras de 2025 con tus PDF','Lo que haría un analista de verdad: no fiarse de un CSV sin mirar la fuente.',H({p:[
'En E1 escribe <code>mi_cifra</code> y en F1 <code>diferencia</code>.',
'Con '+M('Datos › Filtro')+', filtra la columna B por <b>2025</b> (flechita de la cabecera). Quedan 15 filas.',
'Abre los PDF que guardaste el sábado en <code>semanas/semana-02/</code> (si no los tienes: '+a('san')+', '+a('bbva')+', '+a('caixa')+').',
'Para cada fila, busca la cifra en el PDF con <kbd>Ctrl</kbd>+<kbd>F</kbd> y escríbela en la columna E, en millones y sin signo (los gastos y provisiones salen entre paréntesis en el PDF: escribe el número en positivo).',
'En F2 escribe <code>=SI(E2="";"";E2-D2)</code> y cópiala hasta F46 con doble clic en el cuadradito de la esquina.',
'Quita el filtro (el mismo botón '+M('Datos › Filtro')+').'],
ver:'La columna F da <b>0</b> en casi todas las filas de 2025. Por ejemplo, el beneficio atribuido de BBVA 2025 es <b>10.511</b> y el de CaixaBank <b>5.891</b>.',
err:['Santander te da un margen bruto de 62.390 en vez de 58.670: has cogido la cuenta <b>ordinaria</b>. Busca la tabla «estatutaria» (resultados estatutarios). Las provisiones (12.411) sí son de la ordinaria. Anótalo en tu README como limitación.','CaixaBank, gastos: busca «Gastos de administración y amortización» (6.415).','BBVA, provisiones: es la línea «Deterioro de activos financieros no valorados a valor razonable con cambios en resultados» (6.073).','Si una diferencia no es 0 y no sabes por qué, escribe en una celda G la página del PDF y sigue. Se lo puedes preguntar a la IA después.']})],
[25,'Tabla dinámica banco × año','El mismo truco del lunes, con datos de bancos.',H({p:[
'Selecciona A1:D46. '+M('Insertar › Tabla dinámica')+' › hoja de cálculo nueva › Aceptar. Llama a la hoja <b>Pivot</b>.',
'Filas: <code>banco</code>. Columnas: <code>ejercicio</code>. Valores: <code>importe_meur</code> (Suma).',
'Filtros: <code>concepto</code>. En el desplegable de encima de la tabla elige <b>Beneficio atribuido</b>.',
'Cambia el filtro a <b>Margen bruto</b> y mira cómo cambia la tabla. Vuelve a Beneficio atribuido.'],
ver:'Con Beneficio atribuido: Santander <b>11.076 · 12.574 · 14.101</b>, BBVA <b>8.019 · 10.054 · 10.511</b>, CaixaBank <b>4.816 · 5.787 · 5.891</b>. Total general 2025: <b>30.503</b>.',
err:['Salen cifras enormes (cientos de miles): no has puesto el filtro de concepto y está sumando los 5 conceptos juntos.','Los años salen sumados en Valores (6.069…): has arrastrado <code>ejercicio</code> a Valores en vez de a Columnas. Muévelo.']})],
[50,'Hoja Ratios con SUMAR.SI.CONJUNTO','Una fila por banco y año, con los 4 ratios del apunte.',H({p:[
'Crea una hoja nueva llamada <b>Ratios</b>.',
'Fila 1, de A a K, escribe exactamente: <code>banco</code> · <code>ejercicio</code> · <code>Margen de intereses</code> · <code>Margen bruto</code> · <code>Gastos de explotación</code> · <code>Provisiones</code> · <code>Beneficio atribuido</code> · <code>eficiencia</code> · <code>peso_intereses</code> · <code>provisiones_ingresos</code> · <code>margen_neto</code>. Las cabeceras de C a G tienen que ser <b>idénticas</b> a los conceptos del CSV (con mayúscula inicial y tildes).',
'En A2:B10 escribe las 9 combinaciones: Santander 2023, Santander 2024, Santander 2025, BBVA 2023… hasta CaixaBank 2025.',
'En C2 escribe:<br><code>=SUMAR.SI.CONJUNTO(Datos!$D$2:$D$46;Datos!$A$2:$A$46;$A2;Datos!$B$2:$B$46;$B2;Datos!$C$2:$C$46;C$1)</code>',
'Fíjate en los dólares: <code>$A2</code> fija la columna (el banco siempre está en A) pero deja moverse la fila; <code>C$1</code> fija la fila (el concepto siempre está en la fila 1) pero deja moverse la columna. Por eso la misma fórmula sirve para toda la tabla.',
'Copia C2 y pégala en todo C2:G10 (selecciona C2, <kbd>Ctrl</kbd>+<kbd>C</kbd>, selecciona C2:G10, <kbd>Ctrl</kbd>+<kbd>V</kbd>).',
'Ratios: H2 <code>=E2/D2</code> · I2 <code>=C2/D2</code> · J2 <code>=F2/D2</code> · K2 <code>=G2/D2</code>. Cópialas hasta la fila 10.',
'Selecciona H2:K10 y dale formato porcentaje: '+M('Inicio › Formato de número › Porcentaje')+'. Ajusta a un decimal con '+M('Inicio › Aumentar decimales')+' o Disminuir decimales.'],
ver:'Fila de Santander 2025: C = <b>42.348</b>, D = <b>58.670</b>, eficiencia <b>42,1 %</b>, margen neto <b>24,0 %</b>. BBVA 2025: eficiencia <b>38,8 %</b>. CaixaBank 2025: provisiones / ingresos <b>5,6 %</b> y margen neto <b>36,2 %</b>.',
err:['Sale 0 en una columna entera: la cabecera de esa columna no es idéntica al concepto del CSV. Cópiala de la hoja Datos para no equivocarte.','Sale 0 en una fila: el nombre del banco en A está escrito distinto (por ejemplo «Caixabank» en vez de «CaixaBank»).','Al copiar, las referencias se mueven donde no deben: revisa los $ de la fórmula de C2 y vuelve a copiarla.']})],
[25,'Escribe 3 observaciones','Mirar los números y decir qué significan, que es el trabajo de verdad.',H({p:[
'Crea una hoja <b>Notas</b>. Escribe 3 frases con la estructura del viernes pasado: qué pasa + cifra + por qué importa.',
'Pistas para mirar: ¿qué banco es más eficiente?, ¿cuál reserva más provisiones y por qué puede ser?, ¿qué pasó con el margen de intereses en 2025?, ¿cuál convierte más ingresos en beneficio?'],
ver:'Por ejemplo: «En 2025, el margen de intereses bajó en Santander (−3,3 %) y CaixaBank (−3,9 %), en un año de bajadas de tipos del BCE, pero los dos subieron el beneficio. BBVA, con mucho negocio en México y Turquía, siguió creciendo en intereses (+4,0 %)».'})],
[20,'Repaso y tarjetas','Cierra la sesión fijando lo que has aprendido.',H({p:[
'Escribe de memoria en un papel la fórmula de C2 de la hoja Ratios. Compárala.',
'Repasa las 10 tarjetas de hoy (al final de la clase). Las de $ mixtos y eficiencia, respóndelas en voz alta antes de abrirlas.',
'Descarga una copia de P1 ('+M('Archivo › Guardar como › Descargar una copia')+') y guárdala en <code>proyectos/P1-bancos-ibex/</code>. Commit y push.']})]],
ex:[['Ejercicio 3: compara los tres bancos','<ol><li>¿Qué banco fue el más eficiente en 2025 y con qué ratio?</li><li>¿Qué banco reserva una parte mayor de sus ingresos para provisiones? ¿Cuánto en 2025?</li><li>¿Cuánto creció el beneficio de cada banco entre 2023 y 2025, en %?</li><li>¿Cuál convierte más ingresos en beneficio (margen neto 2025)?</li></ol>',
'1: BBVA, 38,8 % (CaixaBank 39,4 %, Santander 42,1 %). 2: Santander, 21,2 % (BBVA 16,4 %, CaixaBank 5,6 %). 3: Santander +27,3 %, BBVA +31,1 %, CaixaBank +22,3 %. 4: CaixaBank, 36,2 %.',
H({p:['3: crecimiento = <code>valor 2025 / valor 2023 - 1</code>. Por ejemplo, en una celda libre de Ratios: <code>=G4/G2-1</code> para Santander, con formato porcentaje.']}),'Pista para la 3']],
mob:['Anki: los dos mazos','Inglés: aprende «efficiency ratio», «net interest income» y «loan-loss provisions» y di una frase con cada una']},

{id:'jue',n:'Jueves',d:'17 dic',h:'1 h',hito:'Dashboard montado',
goal:'Montar en una sola pantalla un dashboard que responda: ¿qué banco lo hace mejor?',
note:`<h3>Apunte: cómo se diseña un dashboard que se entiende</h3>
<ul><li><b>Una pregunta por dashboard.</b> La de hoy: «¿cuál de los tres grandes bancos lo hace mejor y por qué?». Todo lo que no ayude a contestarla, fuera.</li>
<li><b>Arriba, los números clave (KPI) en grande.</b> Abajo, los gráficos que los explican. Se lee de arriba abajo y de izquierda a derecha.</li>
<li><b>Un gráfico para cada cosa:</b> columnas para comparar categorías (bancos), líneas para la evolución en el tiempo (años). Nada de tartas en 3D.</li>
<li><b>Título que dice la conclusión,</b> no la descripción. «BBVA es el más eficiente desde 2023» mejor que «Eficiencia por banco».</li>
<li><b>Interactivo, pero poco:</b> un desplegable para elegir banco basta. Demasiados filtros confunden.</li></ul>`,
steps:[
[10,'Lee el apunte y prepara la hoja Dashboard','Un lienzo limpio.',H({p:[
'Crea una hoja nueva llamada <b>Dashboard</b> y muévela la primera (arrastra la pestaña a la izquierda).',
'Quita la cuadrícula para que parezca un informe: '+M('Vista › Líneas de cuadrícula')+' (desmárcala).',
'En A1 escribe el título: <b>¿Qué gran banco lo hace mejor? Santander, BBVA y CaixaBank, 2023-2025</b>. Tamaño 18, negrita.']})],
[15,'Desplegable de banco y tarjetas de KPI','El banco que elijas cambia los números grandes.',H({p:[
'En A3 escribe <code>Banco:</code>. Haz clic en B3 y ve a '+M('Datos › Validación de datos')+'. En «Permitir» elige <b>Lista</b> y en «Origen» escribe <code>Santander;BBVA;CaixaBank</code>. Aceptar.',
'Elige <b>BBVA</b> en el desplegable.',
'En A5:D5 escribe las etiquetas: <code>Beneficio 2025 (M€)</code> · <code>Eficiencia 2025</code> · <code>Provisiones / ingresos 2025</code> · <code>Crecimiento beneficio 2023-25</code>.',
'En A6: <code>=SUMAR.SI.CONJUNTO(Ratios!G2:G10;Ratios!A2:A10;B3;Ratios!B2:B10;2025)</code>',
'En B6: la misma con la columna H (<code>Ratios!H2:H10</code>). En C6: con la J.',
'En D6: <code>=A6/SUMAR.SI.CONJUNTO(Ratios!G2:G10;Ratios!A2:A10;B3;Ratios!B2:B10;2023)-1</code>',
'Pon la fila 6 en tamaño 24 y negrita, A6 en formato Número sin decimales y B6:D6 en Porcentaje con un decimal.'],
ver:'Con BBVA: <b>10.511</b> · <b>38,8 %</b> · <b>16,4 %</b> · <b>31,1 %</b>. Cambia a CaixaBank: <b>5.891</b> · <b>39,4 %</b> · <b>5,6 %</b> · <b>22,3 %</b>.',
err:['Sale 0: el nombre del desplegable no es idéntico al de la hoja Ratios (mayúsculas, espacios).','D6 da #¡DIV/0!: falta la fila de 2023 de ese banco en Ratios.']})],
[15,'Gráfico de columnas: beneficio por banco y año','Primero una tablita años × bancos, con la misma fórmula de $ mixtos.',H({p:[
'En la hoja Dashboard, escribe en I3, J3 y K3: <code>Santander</code>, <code>BBVA</code>, <code>CaixaBank</code>. En H4, H5 y H6: <code>2023</code>, <code>2024</code>, <code>2025</code>.',
'En <b>I4</b>: <code>=SUMAR.SI.CONJUNTO(Ratios!$G$2:$G$10;Ratios!$A$2:$A$10;I$3;Ratios!$B$2:$B$10;$H4)</code>',
'Copia I4 y pégala en I4:K6. Los $ hacen el resto, como ayer.',
'Selecciona H3:K6 e '+M('Insertar › Columna › Columna agrupada')+'.',
'Haz clic en el título del gráfico y escribe uno con conclusión, por ejemplo <b>Santander gana más, pero los tres crecen</b>.',
'Arrastra el gráfico debajo de las tarjetas (hacia A8).'],
ver:'La tablita: 2023 → Santander <b>11.076</b>, BBVA <b>8.019</b>, CaixaBank <b>4.816</b>; 2025 → <b>14.101</b>, <b>10.511</b>, <b>5.891</b>. El gráfico tiene 3 grupos (años) de 3 columnas (bancos).',
err:['Los años salen como una serie más en vez de en el eje: borra el contenido de H3 (debe estar vacía) y vuelve a crear el gráfico. O clic derecho en el gráfico › Seleccionar datos › Cambiar fila/columna.','Sale 0: los nombres de I3:K3 no son idénticos a los de la hoja Ratios.']})],
[15,'Gráfico de líneas: eficiencia por año','La evolución en el tiempo va en líneas.',H({p:[
'Copia H3:K6 y pégalo en H9 (queda en H9:K12). Cambia la fórmula de I10 a la columna H de Ratios: <code>=SUMAR.SI.CONJUNTO(Ratios!$H$2:$H$10;Ratios!$A$2:$A$10;I$9;Ratios!$B$2:$B$10;$H10)</code> y cópiala a I10:K12.',
'Formato porcentaje con un decimal en I10:K12.',
'Selecciona H9:K12 e '+M('Insertar › Línea › Línea con marcadores')+'.',
'Título con conclusión: <b>Los tres mejoran su eficiencia; BBVA va por delante</b> (o el que tú veas).'],
ver:'Tres líneas que bajan: Santander de 44,3 % a 42,1 %, BBVA de 41,7 % a 38,8 %, CaixaBank de 40,9 % a 39,4 % (con un mínimo de 38,5 % en 2024).',
err:['Las líneas salen con los bancos en el eje: clic derecho › Seleccionar datos › Cambiar fila/columna.']})],
[5,'Mira el dashboard como lo vería otra persona','Aléjate un paso y revisa.',H({p:[
'Reduce el zoom al 75 % y mira la pantalla entera: ¿se entiende en 10 segundos qué banco lo hace mejor?',
'Si sobran colores o cosas, quítalas. Alinea las tarjetas y los gráficos.',
'Haz una captura de pantalla (<kbd>Windows</kbd>+<kbd>Mayús</kbd>+<kbd>S</kbd>) y guárdala como <code>proyectos/P1-bancos-ibex/dashboard.png</code>. La usarás en el README.']})]],
ex:[['Ejercicio 4: mejora tu dashboard','<ol><li>Añade una quinta tarjeta: «Peso del margen de intereses 2025».</li><li>Añade a la hoja Ratios una columna L con el crecimiento del margen de intereses respecto al año anterior (deja vacía la fila de 2023). ¿Qué bancos bajaron en 2025?</li></ol>',
'1: con BBVA, 71,2 %; con Santander, 72,2 %; con CaixaBank, 65,6 %. 2: Santander −3,3 % y CaixaBank −3,9 %; BBVA +4,0 %.',
H({p:['2: en L3 (Santander 2024) <code>=C3/C2-1</code> y en L4 <code>=C4/C3-1</code>. Repite para cada banco: la fila de 2023 de cada uno se queda vacía porque no hay año anterior en los datos.']}),'Pista']],
mob:['Anki: los dos mazos','Mira un dashboard financiero en la web (busca «Santander resultados infografía») y piensa qué pregunta responde']},

{id:'vie',n:'Viernes',d:'18 dic',h:'1 h',hito:'Reto superado',
goal:'Demostrarte que sabes sacar respuestas nuevas de los dos datasets, con reloj.',
note:`<h3>Apunte: el README de un proyecto de portfolio</h3>
<ul><li><b>Un reclutador le dedica 30 segundos.</b> Lo primero que ve tiene que ser la pregunta, la conclusión y una imagen del dashboard.</li>
<li><b>Estructura:</b> pregunta de negocio · conclusión en 2 líneas · captura del dashboard · datos y fuentes (con enlace) · 3 hallazgos con cifra · cómo está hecho (herramientas y técnicas) · limitaciones · qué harías después.</li>
<li><b>Las limitaciones suman puntos:</b> «las provisiones de Santander son de la cuenta ordinaria» demuestra que entiendes los datos. Nadie espera datos perfectos; esperan que sepas dónde están los fallos.</li></ul>`,
steps:[
[25,'Reto cronometrado: ejercicio 5','Sin IA y sin mirar soluciones. Si una pregunta te bloquea más de 4 minutos, pasa a la siguiente.',H({p:[
'Crea una hoja <b>Reto</b> en P1. Columna A: números del 1 al 8; B: respuesta; C: fórmula o pasos que usaste.',
'Las preguntas 6 a 8 son de tus movimientos de la semana 1: hazlas en tu libro de la semana 1 (tabla dinámica o fórmulas de matriz).',
'Temporizador de 25 minutos y adelante.']})],
[10,'Corrige con soluciones_reto_viernes.txt','Entiende cada fallo y rehaz la fórmula sin mirar.'],
[25,'Escribe el README del proyecto 1','Con la estructura del apunte. Tus hallazgos pueden salir del miércoles y del reto.',H({p:[
'Crea <code>proyectos/P1-bancos-ibex/README.md</code>.',
'Copia este esqueleto y rellénalo:<br><code>## ¿Qué gran banco español lo hace mejor? Santander, BBVA y CaixaBank (2023-2025)</code><br><code>**Conclusión:** …</code><br><code>![Dashboard](dashboard.png)</code><br><code>### Datos y fuentes</code> (informes de resultados 2024 y 2025 de cada banco, enlaces; cifras estatutarias, provisiones de Santander de la cuenta ordinaria)<br><code>### 3 hallazgos</code><br><code>### Cómo está hecho</code> (Excel: tabla dinámica, SUMAR.SI.CONJUNTO con referencias mixtas, validación de datos, gráficos)<br><code>### Limitaciones y siguientes pasos</code>',
'Añade el enlace a tu libro: botón <b>Compartir</b> › <b>Copiar vínculo</b>, con «Cualquier persona con el vínculo puede ver».',
'<code>git add .</code>, <code>git commit -m "P1: README y dashboard"</code>, <code>git push</code>.'],
ver:'En GitHub, la carpeta <code>proyectos/P1-bancos-ibex/</code> muestra el README con la imagen del dashboard.'})]],
ex:[['Ejercicio 5: reto de 8 preguntas en 25 minutos','<ol><li>¿Qué banco tuvo la mejor eficiencia en 2025?</li><li>¿Cuánto beneficio sumaron los tres bancos en 2025?</li><li>¿Qué banco creció más en beneficio entre 2023 y 2025, en %?</li><li>¿En qué bancos bajó el margen de intereses en 2025 respecto a 2024?</li><li>¿Qué porcentaje del margen bruto de Santander se fue a provisiones en 2025?</li><li>(Semana 1) ¿En qué mes se gastó menos en Supermercado?</li><li>(Semana 1) Sin contar el alquiler, ¿qué comercio tiene más movimientos de gasto y cuántos?</li><li>(Semana 1) ¿En qué trimestre se gastó más en Compras y cuánto?</li></ol>',
'Las soluciones están en soluciones_reto_viernes.txt. Objetivo: 6 de 8.',
H({p:['<b>1, 3 y 5</b>: ya los tienes en la hoja Ratios o se calculan con una división.','<b>2</b>: tabla dinámica del miércoles, columna 2025, o <code>SUMAR.SI.CONJUNTO</code> con dos condiciones.','<b>4</b>: compara la columna C de Ratios fila a fila.','<b>6</b>: tabla dinámica del lunes con meses en columnas.','<b>7</b>: la hoja Consultas del martes, ordenando por la columna de movimientos: <code>=ORDENAR(A2:C20;3;-1)</code>.','<b>8</b>: tabla dinámica del lunes con categoria_ok en Filas y mes en Columnas, sumando los meses de cada trimestre; o <code>SUMA(FILTRAR(…))</code> con tres condiciones.']}),'Pistas, por si te atascas']],
mob:['Inglés: escribe en inglés la conclusión de tu README (una frase)']},

{id:'sab',n:'Sábado',d:'19 dic',h:'1 h',hito:'Hito 1: primer dashboard publicado',
goal:'Publicar el proyecto 1, celebrar el primer hito y dejar lista la semana de SQL.',
note:`<h3>Apunte: qué viene la semana que viene</h3>
<ul><li><b>Semana 3: SQL básico,</b> en semana suave por Navidad (24 y 25 libres). Unas 4 horas en total.</li>
<li><b>PostgreSQL</b> es la base de datos donde vivirán tus datos. <b>DBeaver</b> es el programa con el que escribes las consultas y ves los resultados, como un Excel para SQL.</li>
<li><b>Lo que ya sabes te sirve:</b> FILTRAR es el <code>WHERE</code>, UNICOS + SUMAR.SI.CONJUNTO es el <code>GROUP BY</code> y ORDENAR es el <code>ORDER BY</code>. En SQL las columnas se llaman por su nombre (<code>categoria</code>) en vez de por su letra (<code>L</code>).</li>
<li><b>Practicarás con tus propios movimientos de la semana 1,</b> así solo tienes que pensar en el SQL, no en datos nuevos.</li></ul>`,
steps:[
[15,'Repaso activo','Escribe de memoria antes de mirar.',H({p:[
'Abre un libro en blanco y escribe de memoria: la fórmula de FILTRAR con dos condiciones, la fórmula de C2 de Ratios y la de la eficiencia.',
'Compara con tus hojas. Lo que no te salió, rehazlo hasta que salga.']})],
[15,'Pulido final y publicación del proyecto 1','Léelo como si fueras un reclutador.',H({p:[
'Repasa el README: ¿se entiende la conclusión sin abrir la hoja? ¿Las cifras cuadran con el dashboard?',
'Sube la versión final del .xlsx a <code>proyectos/P1-bancos-ibex/</code>.',
'En el README principal del repo, marca la casilla de la semana 2 en Progreso (cambia <code>- [ ]</code> por <code>- [x]</code>).',
'<code>git add .</code>, <code>git commit -m "Hito 1: P1 publicado"</code>, <code>git push</code>.'],
ver:'En la portada de tu repo en GitHub, el enlace de P1 lleva a la carpeta con el README y la imagen del dashboard. 🎉 Hito 1 conseguido.'})],
[25,'Prepara la semana 3: descarga PostgreSQL y DBeaver','Solo descargar; la instalación guiada es el lunes.',H({p:[
'Ve a '+a('pg')+' y pulsa «Download the installer» (el de EDB). Descarga la última versión estable para Windows x86-64.',
'Ve a '+a('dbeaver')+' y descarga <b>DBeaver Community</b> para Windows (Installer).',
'Guarda los dos instaladores en Descargas. No los instales todavía.',
'Comprueba que tienes al menos 2 GB libres en el disco C.'],
ver:'Dos archivos .exe en Descargas: uno de PostgreSQL (unos 300-400 MB) y uno de DBeaver (unos 100-150 MB).'})],
[5,'Marca la semana 2 como completada en la ruta general']],
ex:[],
mob:['Anki: los dos mazos','Celebra el hito 1: cuéntaselo a alguien']},

{id:'dom',n:'Domingo',d:'20 dic',h:'Libre',hito:'Descanso',
goal:'Descansar. La semana que viene es más suave, pero empieza algo nuevo.',
note:`<h3>Opcional: tu primer certificado</h3>
<ul><li><b>Saylor Academy PRDV006 Spreadsheets II</b> evalúa justo lo de las semanas 1 y 2: funciones lógicas, de búsqueda, estadísticas y financieras, referencias absolutas y libros con varias hojas.</li>
<li><b>Es gratis</b> y no obliga a hacer el curso: puedes ir directo al examen final. Se aprueba con un 70 % y, si no sale, se repite a los 7 días.</li>
<li><b>Está en inglés</b> y es para cualquier hoja de cálculo. No hay ningún certificado oficial de Excel gratis (el de Microsoft cuesta unos 104 $), así que este es el que vale la pena.</li>
<li>Si hoy prefieres descansar, hazlo cualquier día de la semana 3 o 4. No corre prisa.</li></ul>`,
steps:[
[60,'Opcional: examen Saylor PRDV006 Spreadsheets II','Solo si te apetece. Si no, descansa.',H({p:[
'Ve a '+a('saylor')+' y crea una cuenta gratis en Saylor Academy (botón «Log in» › crear cuenta).',
'Pulsa «Enroll me» para apuntarte al curso.',
'Antes de empezar, hojea el temario de las unidades (5 minutos) para ver qué preguntan. La mayoría ya lo has hecho estas dos semanas.',
'Abre el apartado del examen final (Final Exam). El examen va supervisado por webcam: sigue las instrucciones de la página para activar la supervisión antes de empezar.',
'Ten a mano una hoja de Excel en blanco para probar fórmulas si una pregunta te hace dudar.',
'Al terminar, descarga el certificado o la insignia y guárdalo en tu repo, en <code>certificaciones/</code>. Sirve para la sección «Certificaciones» del CV (semana 13).'],
ver:'Una nota de 70 % o más y el certificado descargable en tu perfil de Saylor.',
err:['Si no llegas al 70 %, apunta los temas que fallaste y repítelo pasados 7 días.','Si la webcam no funciona en el navegador, prueba con Chrome o Edge y da permiso a la cámara.'],
xl:'las preguntas usan los nombres en inglés: BUSCARV es VLOOKUP, SUMAR.SI es SUMIF y SI es IF. Tienes la chuleta ES/EN al final de esta semana.'})]],
ex:[],mob:['Opcional: Anki 5 minutos, solo si te apetece']}];

const COLS=[
['Datos A–D','banco · ejercicio · concepto · importe_meur','vienen del CSV, no se tocan','Mié'],
['Datos E','mi_cifra','la escribes tú desde el PDF (solo 2025)','Mié'],
['Datos F','diferencia','=SI(E2="";"";E2-D2)','Mié'],
['Ratios A–B','banco · ejercicio','los escribes tú (9 filas)','Mié'],
['Ratios C–G','Margen de intereses … Beneficio atribuido','=SUMAR.SI.CONJUNTO(Datos!$D$2:$D$46;Datos!$A$2:$A$46;$A2;Datos!$B$2:$B$46;$B2;Datos!$C$2:$C$46;C$1)','Mié'],
['Ratios H','eficiencia','=E2/D2','Mié'],
['Ratios I','peso_intereses','=C2/D2','Mié'],
['Ratios J','provisiones_ingresos','=F2/D2','Mié'],
['Ratios K','margen_neto','=G2/D2','Mié'],
['Dashboard B3','banco elegido','desplegable (validación de datos)','Jue'],
['Dashboard A6','beneficio 2025','=SUMAR.SI.CONJUNTO(Ratios!G2:G10;Ratios!A2:A10;B3;Ratios!B2:B10;2025)','Jue'],
['Dashboard I4:K6','beneficio por año y banco','=SUMAR.SI.CONJUNTO(Ratios!$G$2:$G$10;Ratios!$A$2:$A$10;I$3;Ratios!$B$2:$B$10;$H4)','Jue']];
const CHEAT=[
['Tabla dinámica','Pivot table','Agrupar y resumir sin fórmulas','Insertar › Tabla dinámica'],
['Mostrar valores como % del total general','Show values as % of grand total','Ver pesos en vez de importes','Configuración de campo de valor'],
['Segmentación de datos','Slicer','Filtrar tabla dinámica y gráfico a la vez','Insertar › Segmentación de datos'],
['FILTRAR','FILTER','Filas que cumplen una condición (el WHERE)','=FILTRAR(A2:O374;O2:O374&gt;100)'],
['(cond1)*(cond2)','—','Dos condiciones a la vez («y»)','=FILTRAR(A2:O374;(L2:L374="Restaurantes")*(M2:M374="2026-05"))'],
['UNICOS','UNIQUE','Lista sin repetidos (con SUMAR.SI.CONJUNTO, el GROUP BY)','=UNICOS(K2:K374)'],
['ORDENAR','SORT','Ordenar por una columna (-1 = de mayor a menor)','=ORDENAR(A2:C20;2;-1)'],
['A2#','Spill reference','Toda la lista que derrama A2','=SUMAR.SI.CONJUNTO(O:O;K:K;A2#)'],
['FILAS','ROWS','Contar filas de un resultado','=FILAS(I2#)'],
['SUMAR.SI.CONJUNTO con $ mixtos','SUMIFS','Una fórmula para toda una matriz','=SUMAR.SI.CONJUNTO(D:D;A:A;$A2;C:C;C$1)'],
['$A2 / C$1','Mixed references','Fijar solo la columna o solo la fila','$A2 fija la A · C$1 fija la fila 1'],
['Validación de datos: Lista','Data validation: list','Elegir un valor de un desplegable','Datos › Validación de datos'],
['Eficiencia','Efficiency ratio (cost-to-income)','Gastos / margen bruto. Más bajo, mejor','=E2/D2'],
['Margen de intereses','Net interest income (NII)','Intereses cobrados menos pagados','—'],
['Margen bruto','Gross income / total income','Intereses + comisiones + otros','—'],
['Provisiones','Loan-loss provisions','Reserva para préstamos dudosos','—'],
['Beneficio atribuido','Net attributable profit','Lo que queda para los accionistas','—']];

// Tarjetas de repaso de cada clase: 5 de datos y 5 de inglés por día, ya hechas.
// Se ven en la web al final de cada día y se descargan para Anki (por día o la semana entera).
//   datos: [pregunta, respuesta]      en: [frase en inglés, traducción]
// Los archivos de datos/semana-NN/anki/ se generan con: node herramientas/anki.mjs
const TARJETAS={
lun:{datos:[
['¿Qué es una tabla dinámica, en una frase?','Un GROUP BY con ratón: eliges qué va en filas, columnas y valores, y Excel agrupa y resume. · PivotTable'],
['Tabla dinámica: ¿cuáles son sus 4 áreas?','Filas, Columnas, Valores y Filtros.'],
['Tabla dinámica: ver cada importe como peso sobre el total','Valores › Configuración de campo de valor › Mostrar valores como › % del total general.'],
['¿Qué forma tienen que tener los datos para una tabla dinámica?','«En largo»: una fila por movimiento, una columna por campo y la cabecera en la fila 1.'],
['Han cambiado los datos y la tabla dinámica no lo refleja','Clic derecho en la tabla › <b>Actualizar</b>. La tabla no toca los datos: si sale rara, bórrala y créala de nuevo.']],
en:[
['I created a <b>pivot table</b> to summarise the data.','He creado una tabla dinámica para resumir los datos.'],
['Each row is one <b>record</b>; each column is one <b>field</b>.','Cada fila es un registro; cada columna, un campo.'],
['Drag the category to <b>Rows</b> and the month to <b>Columns</b>.','Arrastra la categoría a Filas y el mes a Columnas.'],
['Show the values as a <b>percentage of the grand total</b>.','Muestra los valores como porcentaje del total general.'],
['The <b>grand total</b> matches the summary sheet.','El total general coincide con la hoja de resumen.']]},

mar:{datos:[
['¿Qué es una segmentación de datos?','Un panel de botones que filtra una tabla dinámica y su gráfico a la vez (Insertar › Segmentación de datos). · slicer'],
['FILTRAR con dos condiciones a la vez («y»)','Se multiplican: <code>=FILTRAR(A2:O374;(L2:L374="Restaurantes")*(M2:M374="2026-05"))</code> · FILTER'],
['¿Qué significa A2# en una fórmula?','Toda la lista que derrama la fórmula de A2, crezca o encoja (referencia de desbordamiento).'],
['Ordeno un bloque por su 2.ª columna, de mayor a menor','<code>=ORDENAR(A2:C20;2;-1)</code> · SORT'],
['Equivalente en SQL de FILTRAR / UNICOS + SUMAR.SI.CONJUNTO / ORDENAR','WHERE / GROUP BY / ORDER BY']],
en:[
['Use a <b>slicer</b> to filter the dashboard by month.','Usa una segmentación para filtrar el dashboard por mes.'],
['The formula <b>spills</b> into the cells below.','La fórmula se derrama en las celdas de abajo.'],
['<b>Filter</b> the rows where the amount is greater than 100.','Filtra las filas en las que el importe es mayor que 100.'],
['<b>Sort</b> the results <b>in descending order</b>.','Ordena los resultados de mayor a menor.'],
['I got a <b>#SPILL!</b> error because the cells below weren\'t empty.','Me salió #¡DESBORDAMIENTO! porque las celdas de abajo no estaban vacías.']]},

mie:{datos:[
['¿Qué fija $A2? ¿Y C$1?','$A2 fija la columna A (la fila se mueve). C$1 fija la fila 1 (la columna se mueve). Así una sola fórmula rellena toda una tabla.'],
['Ratio de eficiencia de un banco','Gastos de explotación / margen bruto. Cuanto más baja, mejor (gran banca española ≈ 40 %).'],
['Peso del margen de intereses','Margen de intereses / margen bruto: cuánto depende el banco de prestar dinero. Si el BCE baja los tipos, lo nota más.'],
['Margen neto de un banco','Beneficio atribuido / margen bruto: de cada 100 € de ingresos, cuántos acaban como beneficio.'],
['Cifras «estatutarias» frente a «ordinarias»','Estatutarias = las oficiales. Ordinarias = sin efectos extraordinarios. Anota siempre cuál usas.']],
en:[
['<b>Net interest income</b> fell at some banks in 2025.','El margen de intereses bajó en algunos bancos en 2025.'],
['<b>Gross income</b> grew <b>year over year</b>.','El margen bruto creció interanualmente.'],
['<b>Operating expenses</b> include staff and IT costs.','Los gastos de explotación incluyen personal y tecnología.'],
['The bank sets aside <b>loan-loss provisions</b>.','El banco reserva provisiones para insolvencias.'],
['I <b>double-checked</b> the figures against the annual report.','He comprobado las cifras con el informe anual.']]},

jue:{datos:[
['Dashboard: ¿cuántas preguntas responde?','Una. Todo lo que no ayude a contestarla, fuera.'],
['Dashboard: ¿qué va arriba y qué abajo?','Arriba los KPI en grande; debajo, los gráficos que los explican. Se lee de arriba abajo y de izquierda a derecha.'],
['¿Gráfico de columnas o de líneas?','Columnas para comparar categorías (bancos); líneas para la evolución en el tiempo (años).'],
['Título de un gráfico','La conclusión, no la descripción: «BBVA es el más eficiente desde 2023» mejor que «Eficiencia por banco».'],
['Crecimiento respecto al año anterior (2024 en C3, 2023 en C2)','<code>=C3/C2-1</code> con formato %. El primer año se deja vacío.']],
en:[
['Which bank <b>performs best</b>?','¿Qué banco lo hace mejor?'],
['<b>KPI</b> stands for key performance indicator.','KPI significa indicador clave de rendimiento.'],
['Pick a bank from the <b>drop-down list</b>.','Elige un banco en la lista desplegable.'],
['Use a <b>line chart</b> to show the <b>trend</b> over time.','Usa un gráfico de líneas para mostrar la evolución en el tiempo.'],
['The chart <b>title</b> should state the <b>key takeaway</b>.','El título del gráfico debe decir la conclusión principal.']]},

vie:{datos:[
['¿Qué tiene que ver primero un reclutador en tu README?','La pregunta, la conclusión y una captura del dashboard. Le dedica unos 30 segundos.'],
['Estructura del README de un proyecto de portfolio','Pregunta · conclusión en 2 líneas · captura · datos y fuentes · 3 hallazgos con cifra · cómo está hecho · limitaciones · qué harías después.'],
['¿Por qué poner limitaciones en el README?','Demuestran que entiendes los datos: nadie espera datos perfectos, esperan que sepas dónde fallan.'],
['Crecimiento del beneficio entre 2023 (G2) y 2025 (G4), en %','<code>=G4/G2-1</code> con formato %.'],
['¿Cuántos elementos tiene la lista que derrama I2?','<code>=FILAS(I2#)</code> · ROWS']],
en:[
['This is a <b>limitation</b> of the dataset.','Esta es una limitación del dataset.'],
['The <b>bottom line</b> is that BBVA is the most efficient bank.','La conclusión es que BBVA es el banco más eficiente.'],
['The data <b>comes from</b> the banks\' annual reports.','Los datos salen de los informes anuales de los bancos.'],
['<b>Net attributable profit</b> reached a record high.','El beneficio atribuido alcanzó un récord.'],
['In <b>next steps</b>, I explain what I would do with more time.','En «próximos pasos» explico qué haría con más tiempo.']]},

sab:{datos:[
['¿Para qué sirve PostgreSQL y para qué DBeaver?','PostgreSQL es la base de datos donde viven los datos; DBeaver, el programa donde escribes las consultas y ves los resultados.'],
['En SQL, ¿cómo te refieres a una columna?','Por su nombre (<code>categoria</code>), no por su letra (L).'],
['FILTRAR los movimientos de Restaurantes, en SQL','<code>SELECT * FROM movimientos WHERE categoria = \'Restaurantes\';</code>'],
['Gasto por categoría (UNICOS + SUMAR.SI.CONJUNTO), en SQL','<code>SELECT categoria, SUM(gasto) FROM movimientos GROUP BY categoria;</code>'],
['Gasto por categoría de mayor a menor, en SQL','<code>SELECT categoria, SUM(gasto) AS total FROM movimientos GROUP BY categoria ORDER BY total DESC;</code>']],
en:[
['I <b>published</b> my first dashboard on GitHub.','He publicado mi primer dashboard en GitHub.'],
['I <b>reached</b> my first <b>milestone</b>.','He alcanzado mi primer hito.'],
['A <b>database</b> stores data in <b>tables</b>.','Una base de datos guarda los datos en tablas.'],
['Next week I will write my first SQL <b>query</b>.','La semana que viene escribiré mi primera consulta SQL.'],
['The ECB <b>cut interest rates</b> in 2025.','El BCE bajó los tipos de interés en 2025.']]}};

export default {
  num: 2,
  titulo: 'Tablas dinámicas, fórmulas de matriz y primer dashboard: los tres grandes bancos',
  resumen: 'Unas 8 horas en total. Lunes y martes aprendes a resumir datos con tablas dinámicas y fórmulas de matriz (FILTRAR, UNICOS, ORDENAR) sobre tus movimientos de la semana 1. De miércoles a sábado haces el proyecto 1: comparar Santander, BBVA y CaixaBank con sus cifras reales de 2023 a 2025 y montar tu primer dashboard. El sábado es el hito 1.',
  entregables: [
    'Tabla dinámica con segmentación y hoja Consultas sobre tus movimientos de la semana 1',
    'Libro «P1 Bancos IBEX» con Datos comprobados, Ratios y Dashboard',
    'Reto del viernes resuelto (al menos 6 de 8)',
    'Proyecto 1 publicado en proyectos/P1-bancos-ibex con README y captura del dashboard',
  ],
  archivos: [
    ['bancos_ibex.xlsx', 'datos/semana-02/bancos_ibex.xlsx', 'El libro con el que trabajas: 45 filas, Santander, BBVA y CaixaBank, 2023-2025, 5 conceptos de la cuenta de resultados, en millones de euros'],
    ['bancos_ibex.csv', 'datos/semana-02/bancos_ibex.csv', 'Los mismos datos en CSV (separador ;)'],
    ['Tarjetas de cada clase', 'datos/semana-02/anki/tarjetas_semana2.txt', '5 de datos y 5 de inglés por día, para importar en Anki (Archivo › Importar)'],
    ['Fuentes de las cifras', 'datos/semana-02/fuentes.txt', 'De qué informe sale cada cifra'],
    ['Soluciones del reto', 'datos/semana-02/soluciones_reto_viernes.txt', 'No lo abras hasta terminar el reto del viernes'],
  ],
  antes: `<p><b>Programa: Excel para la web</b>, como la semana pasada. Lunes y martes trabajas sobre <b>tu libro de la semana 1</b> (la hoja Datos con los 373 movimientos y las columnas de la A a la R). De miércoles a sábado, en el libro del proyecto 1.</p>
<p><b>Si no terminaste la semana 1:</b> necesitas al menos las columnas K (comercio_ok), L (categoria_ok), M (mes), N (tipo) y O (gasto). Si te faltan, créalas con el mapa de columnas de la semana 1 antes de empezar. Son 15 minutos.</p>
<p><b>El proyecto 1, en una frase:</b> ¿cuál de los tres grandes bancos españoles lo hace mejor? Con las cifras reales de sus informes de resultados de 2023, 2024 y 2025. El miércoles compruebas las de 2025 tú mismo en los PDF que descargaste el sábado.</p>
<p><b>Novedad de la semana: tablas dinámicas y fórmulas que devuelven tablas enteras</b> (FILTRAR, UNICOS, ORDENAR). Son la versión Excel del SQL que empiezas la semana que viene.</p>
<div class="files">
<div><code>bancos_ibex.xlsx</code><br>3 bancos × 3 años × 5 conceptos, en millones de euros (también en .csv)</div>
<div><code>fuentes.txt</code><br>de qué informe sale cada cifra</div>
<div><code>anki/</code><br>las tarjetas de cada clase, para importar en Anki</div>
<div><code>soluciones_reto_viernes.txt</code><br>no lo abras hasta el viernes</div>
</div>
<p style="margin-top:12px"><b>Las tres reglas siguen:</b> no toques las columnas originales, primero lo intentas tú y luego la IA, y si te atascas más de 10 minutos abre «Si algo falla».</p>
<p>Al final del cuaderno tienes el <a href="#columnas" data-scroll>mapa de columnas</a> de las hojas Datos, Ratios y Dashboard del proyecto.</p>`,
  R,
  dias: DAYS,
  tarjetas: TARJETAS,
  columnas: {
    intro: 'Hojas del proyecto 1 (P1 Bancos IBEX). Las fórmulas del cuaderno usan estas letras: si una columna tuya acaba en otra letra, cámbiala en la fórmula.',
    cabecera: ['Hoja y col.', 'Nombre (fila 1)', 'Fórmula en la fila 2', 'Día'],
    filas: COLS,
  },
  chuleta: {
    intro: 'Lo nuevo de la semana, con su nombre en inglés: el de Excel, el de los informes de los bancos y el que oirás en entrevistas.',
    cabecera: ['En español', 'Inglés', 'Para qué', 'Ejemplo'],
    filas: CHEAT,
  },
};
