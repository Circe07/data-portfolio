// Semana 1 · Excel para la web: limpiar y resumir movimientos bancarios.
// Formato de cada día:
//   steps: [minutos, título, subtítulo, H({...})]   → pasos con casilla y desplegable
//   ex:    [título, enunciado, resultado esperado, H({...}) opcional, texto del desplegable opcional]
//   mob:   tareas de móvil (cuentan 5 min cada una)
// En los textos, {{clave}} se convierte en el enlace R[clave].
import { H, M, enlazador } from '../helpers.js';

const R={
regional:['Microsoft: cambiar la configuración regional en Excel para la web','https://support.microsoft.com/es-es/Excel/change-regional-format-settings-in-excel-for-the-web'],
xlookup:['Microsoft: función BUSCARX','https://support.microsoft.com/es-es/office/b7fd680e-6d10-43e6-84f9-88eae8bf5929'],
sumifs:['Microsoft: sumar valores con varias condiciones (SUMAR.SI.CONJUNTO)','https://support.microsoft.com/es-es/excel/sum-values-based-on-multiple-conditions'],
anki:['Anki para escritorio','https://apps.ankiweb.net/'],
bbc:['BBC 6 Minute English','https://www.bbc.co.uk/learningenglish/english/features/6-minute-english']};
const a = enlazador(R);

const DAYS=[
{id:'lun',n:'Lunes',d:'7 dic',h:'1 h',hito:'Entorno listo',
goal:'Montar tu hoja de cálculo, importar los datos y mirarlos antes de tocarlos.',
note:`<h3>Apunte: qué hace un analista y qué es un CSV</h3>
<ul><li><b>El trabajo de un analista tiene 5 pasos:</b> una pregunta de negocio, los datos, la limpieza, el análisis y contarlo. La limpieza suele llevarse más de la mitad del tiempo. Esta semana practicas sobre todo eso.</li>
<li><b>Un CSV es texto plano:</b> una fila por línea y columnas separadas por un carácter. En España suele ser el punto y coma, porque la coma ya se usa para los decimales. Si importas con el separador equivocado, todo acaba en una sola columna.</li>
<li><b>Esta semana los datos llegan ya «como texto».</b> Te doy el CSV y también un archivo de Excel (<code>movimientos_2026.xlsx</code>) donde cada celda está guardada como texto, tal cual venía en el CSV. Es lo mismo que importar sin dejar que Excel adivine los tipos: si Excel adivina, convierte algunas fechas y deja otras como texto sin avisarte. Mejor recibir texto y convertirlo tú: así sabes exactamente qué ha pasado.</li>
<li><b>Primera mirada, siempre:</b> cuántas filas hay, qué columnas, qué tipo debería tener cada una y qué está raro.</li></ul>`,
steps:[
[10,'Lee el apunte de arriba y la sección «Antes de empezar»','Sobre todo cómo copiar una fórmula a toda la columna: lo harás toda la semana.'],
[5,'Actualiza tu repo y localiza los archivos','El repo data-portfolio ya está creado: solo tienes que traer lo último.',H({p:[
'Abre una terminal en la carpeta donde clonaste el repo: <code>cd C:\\workspace\\data-portfolio</code>',
'Trae los cambios: <code>git pull</code>',
'Abre la carpeta <code>semanas/semana-01/datos/</code>.',
'Curiosidad de 1 minuto: haz clic derecho en <code>movimientos_2026.csv</code> › Abrir con › Bloc de notas. Verás el CSV por dentro: texto plano con punto y coma entre columnas. Ciérralo sin guardar.'],
ver:'<code>git pull</code> termina sin errores y en la carpeta datos ves <code>movimientos_2026.xlsx</code>, <code>movimientos_2026.csv</code> y <code>mapa_comercios.csv</code>.',
err:['«not a git repository»: no estás dentro de la carpeta del repo. Haz <code>cd</code> hasta ella y repite.','Si te dice que tienes cambios locales sin guardar, haz <code>git stash</code>, después <code>git pull</code> y luego <code>git stash pop</code>.']})],
[10,'Abre el libro en Excel para la web','Gratis, con tu cuenta Microsoft (la de Outlook o Hotmail sirve).',H({p:[
'Ve a <a href="https://onedrive.live.com">onedrive.live.com</a> e inicia sesión con tu cuenta Microsoft. Si no tienes, pulsa «Crear una» (gratis).',
'Pulsa <b>+ Agregar nuevo</b> (o <b>Cargar</b>) › <b>Carga de archivos</b> y elige <code>semanas/semana-01/datos/movimientos_2026.xlsx</code>.',
'Haz clic en el archivo subido: se abre en Excel para la web, dentro del navegador.',
'Haz clic en el nombre del archivo (arriba del todo) y cámbialo a <b>Semana 1 · Movimientos 2026</b>.'],
ver:'Excel en el navegador con dos pestañas abajo: <b>Datos</b> y <b>Mapa</b>.',
err:['Si te pide comprar Microsoft 365, ciérralo: Excel para la web es gratis. Asegúrate de abrir el archivo desde OneDrive, no desde la app de escritorio.']})],
[5,'Ponlo en configuración regional de España','Imprescindible: decide si los decimales van con coma y si las fórmulas separan con punto y coma.',H({p:[
'Menú '+M('Archivo › Opciones › Configuración regional')+'.',
'En el desplegable elige <b>Español (España)</b> y acepta. La página se recarga.',
'Prueba: en una celda vacía de la hoja Mapa (por ejemplo E1) escribe <code>=1,5+1</code> y pulsa <kbd>Intro</kbd>.'],
ver:'E1 = <b>2,5</b>. Bórrala con <kbd>Supr</kbd>.',
err:['Excel dice que hay un problema con la fórmula: la configuración no es España (con la de Estados Unidos se escribe <code>=1.5+1</code>). Repite el paso 1.','No encuentras la opción: según la versión está en '+M('Archivo › Información')+' o en '+M('Archivo › Opciones')+'. Más ayuda: {{regional}}.']})],
[10,'Mira los datos tal como llegan','Hoja <b>Datos</b>: 387 movimientos, todo como texto.',H({p:[
'Ve a la hoja <b>Datos</b> (pestaña de abajo).',
'Fija la cabecera para que no se vaya al bajar: '+M('Vista › Inmovilizar › Inmovilizar fila superior')+'.',
'Recorre las columnas de la A a la F y fíjate en tres cosas: hacia dónde se alinean los importes, cómo están escritas las fechas y cómo está escrita la categoría.',
'Mira la hoja <b>Mapa</b>: traduce cada nombre de comercio a su nombre limpio y su categoría. La usarás el miércoles.'],
ver:'6 columnas, de A a F: <code>id_movimiento</code>, <code>fecha</code>, <code>concepto</code>, <code>comercio</code>, <code>categoria</code>, <code>importe</code>. Los importes salen <b>pegados a la izquierda</b> (señal de que son texto) y las fechas mezclan <code>02/01/2026</code> y <code>2026-01-01</code>. Algunas celdas tienen un triangulito verde en la esquina: Excel te avisa de que es «un número almacenado como texto».',
err:['Ver triángulos verdes es normal: no pulses «Convertir en número». Mañana lo conviertes tú con una fórmula y así controlas qué pasa.']})],
[10,'Haz la primera mirada: ejercicio 1','Responde las 4 preguntas de abajo. El desplegable del ejercicio te dice dónde escribir cada fórmula.'],
[10,'Instala Anki en el PC e importa los dos mazos','Así los tienes también en AnkiDroid.',H({p:[
'Descarga e instala Anki: '+a('anki')+'.',
'En Anki: '+M('Archivo › Importar')+' y elige <code>anki_datos_semana1.txt</code> (en <code>semanas/semana-01/anki/</code>).',
'El archivo ya trae el mazo y el separador configurados: solo pulsa <b>Importar</b>.',
'Repite con <code>anki_english_semana1.txt</code>.',
'Importa también <code>tarjetas_semana1.txt</code> (en <code>ruta/datos/semana-01/anki/</code>): son las tarjetas de cada clase, 5 de datos y 5 de inglés por día, que también ves al final de cada día en la web.',
'Pulsa <b>Sincronizar</b> (arriba a la derecha) con la misma cuenta de AnkiWeb que usas en AnkiDroid. En el móvil, sincroniza también.'],
ver:'Dos mazos nuevos, <b>Datos</b> y <b>English</b>, en el PC y en el móvil. Si ya los importaste el lunes, Anki no los duplica: puedes saltarte este paso.',
err:['Si te pide iniciar sesión al sincronizar, usa la cuenta de AnkiWeb del móvil. Si no tienes, créala gratis en ankiweb.net.']})]],
ex:[['Ejercicio 1: primera mirada a los datos',`<ol><li>¿Cuántas filas de datos tiene la hoja Datos (sin contar la cabecera)?</li><li>¿Cuántas fechas vienen en formato <code>aaaa-mm-dd</code> en vez de <code>dd/mm/aaaa</code>?</li><li>¿Cuántas filas tienen la categoría vacía?</li><li>¿Cuántas formas distintas de escribir «Supermercado» ves?</li></ol>`,
`1) 387 filas. 2) 31 fechas en formato ISO. 3) 26 categorías vacías. 4) Varias: con mayúsculas, minúsculas y espacios delante o detrás. Una persona ve la misma palabra; Excel ve textos distintos. Por eso mañana normalizamos.`,
H({p:[
'Ve a la hoja Datos. Haz clic en la celda <b>H1</b> (lejos de los datos, es tu zona de pruebas de hoy) y escribe las respuestas en H1, H2, H3. Mañana borrarás esta zona.',
'<b>Pregunta 1.</b> En H1: <code>=CONTARA(A2:A388)</code>. CONTARA cuenta las celdas que no están vacías.',
'<b>Pregunta 2.</b> En H2: <code>=CONTAR.SI(B2:B388;"*-*")</code>. El asterisco es un comodín: «cualquier texto, un guion, cualquier texto». Solo las fechas ISO llevan guion.',
'<b>Pregunta 3.</b> En H3: <code>=CONTAR.BLANCO(E2:E388)</code>. El rango acaba en la fila 388 (387 datos + cabecera); si no, contaría también las filas vacías de abajo.',
'<b>Pregunta 4.</b> Haz clic en cualquier celda de los datos y menú '+M('Datos › Filtro')+'. En cada cabecera aparece una flechita: haz clic en la de <code>categoria</code> y mira la lista de valores.',
'Cuando acabes, quita el filtro con el mismo botón ('+M('Datos › Filtro')+'). Borra H1:H3.'],
ver:'H1 = 387, H2 = 31, H3 = 26. En el filtro, «Supermercado» aparece varias veces escrito distinto. Los espacios no se ven en la lista: fíjate en que hay entradas que parecen repetidas.',
err:['Excel dice «Hay un problema con esta fórmula»: has escrito coma en vez de punto y coma entre argumentos, o la configuración regional no es España.','H3 da un número enorme: el rango no acaba en 388.']})]],
mob:['Anki: primeras 10 tarjetas del mazo English','Lee un titular de economía y piensa qué dato haría falta para comprobarlo']},

{id:'mar',n:'Martes',d:'8 dic',h:'1 h',hito:'Datos limpios',
goal:'Convertir textos en números y fechas de verdad, normalizar categorías y quitar los duplicados.',
note:`<h3>Apunte: los 5 problemas de unos datos sucios</h3>
<ul><li><b>Espacios invisibles:</b> «Mercadona» y «Mercadona␣» no son iguales para Excel. Lo arregla <code>ESPACIOS()</code>.</li>
<li><b>Mayúsculas inconsistentes:</b> <code>NOMPROPIO()</code> deja la primera letra en mayúscula y el resto en minúscula.</li>
<li><b>Números guardados como texto:</b> se alinean a la izquierda y no suman. <code>VALOR.NUMERO(texto;",";".")</code> los convierte diciéndole cuál es la coma decimal y cuál el separador de miles, así no depende de la configuración.</li>
<li><b>Fechas como texto y en dos formatos:</b> para una hoja de cálculo una fecha es un número (los días desde 1899). <code>FECHANUMERO()</code> lee el texto y lo convierte; con la configuración de España entiende tanto <code>02/01/2026</code> (día/mes) como <code>2026-01-02</code>.</li>
<li><b>Duplicados:</b> antes de borrar, cuenta. Si no sabes cuántos había, no sabes si has borrado de más.</li></ul>`,
steps:[
[5,'Escribe las cabeceras de las 4 columnas nuevas','En la fila 1 de la hoja Datos.',H({p:[
'Haz clic en <b>G1</b> y escribe <code>importe_ok</code>. Pulsa <kbd>Tab</kbd> (te mueve a la derecha).',
'En H1 escribe <code>fecha_ok</code>, <kbd>Tab</kbd>, en I1 <code>categoria_txt</code>, <kbd>Tab</kbd>, en J1 <code>veces</code>, <kbd>Intro</kbd>.'],
ver:'La fila 1 va de A a J. Las columnas A a F no las vuelves a tocar nunca.'})],
[10,'Columna G · <code>importe_ok</code>: texto a número','<code>=VALOR.NUMERO(F2;",";".")</code>',H({p:[
'Haz clic en <b>G2</b> y escribe <code>=VALOR.NUMERO(F2;",";".")</code>. Intro.',
'Copia la fórmula a toda la columna: clic en G2 y <b>doble clic en el cuadradito</b> de la esquina inferior derecha de la celda.',
'Selecciona la columna G entera (clic en la letra G) y en '+M('Inicio › Formato de número')+' elige <b>Número</b>. Así salen 2 decimales.'],
ver:'G2 = <b>-850,00</b> alineado a la <b>derecha</b> (ahora es un número). Selecciona G2:G388: en la barra de abajo Excel muestra la «Suma». Con duplicados incluidos todavía no es la cifra final; el ejercicio 2 te da la buena.',
err:['<code>#¡VALOR!</code>: revisa las comillas de <code>","</code> y <code>"."</code>, y que la fórmula apunta a F2.','Sale <b>-85000</b> en vez de -850,00: has cambiado el orden de los dos últimos argumentos. Primero va la coma (decimal) y después el punto (miles).']})],
[15,'Columna H · <code>fecha_ok</code>: texto a fecha','<code>=FECHANUMERO(B2)</code>',H({p:[
'En <b>H2</b>: <code>=FECHANUMERO(B2)</code>. Intro. Sale un número como 46023: es la fecha guardada como «días desde 1899».',
'Doble clic en el cuadradito de la esquina para copiarla hacia abajo.',
'Selecciona la columna H y en '+M('Inicio › Formato de número')+' elige <b>Fecha corta</b>.',
'Comprueba las dos clases de fecha: H2 viene de <code>2026-01-01</code> y H3 de <code>02/01/2026</code>.'],
ver:'H2 = <b>01/01/2026</b> y H3 = <b>02/01/2026</b>, las dos alineadas a la derecha. Con <kbd>Ctrl</kbd>+<kbd>↓</kbd> llegas al final: la última fecha es de noviembre de 2026.',
err:['<code>#¡VALOR!</code> en las fechas con barras: la configuración regional no es España.','H3 sale como <b>01/02/2026</b> (1 de febrero): Excel está en configuración de Estados Unidos y lee mes/día. Cámbiala a España (paso del lunes).','Si quieres el reto de programador, prueba la versión que no depende de la configuración: <code>=SI(ESNUMERO(HALLAR("-";B2));FECHA(IZQUIERDA(B2;4);EXTRAE(B2;6;2);DERECHA(B2;2));FECHA(DERECHA(B2;4);EXTRAE(B2;4;2);IZQUIERDA(B2;2)))</code>. Si el texto tiene guion es año-mes-día; si no, día/mes/año.']})],
[5,'Columna I · <code>categoria_txt</code>: limpiar espacios y mayúsculas','<code>=NOMPROPIO(ESPACIOS(E2))</code>',H({p:[
'En <b>I2</b>: <code>=NOMPROPIO(ESPACIOS(E2))</code>. Se lee de dentro hacia fuera: primero quita espacios, después arregla mayúsculas.',
'Doble clic en el cuadradito de la esquina.',
'Comprueba: '+M('Datos › Filtro')+' y abre la flechita de <code>categoria_txt</code>.'],
ver:'En el filtro de categoria_txt, cada categoría sale <b>una sola vez</b> (Compras, Facturas, Ingresos, Restaurantes…) más «(Vacías)». Compáralo con la flechita de la columna E. Después quita el filtro con el mismo botón.',
err:['Si sigue habiendo dos «Supermercado» iguales, revisa que la fórmula apunta a E2 y no a otra columna.']})],
[15,'Duplicados: ejercicio 2','Primero cuentas (columna J), después borras. Todo el detalle está en el desplegable del ejercicio.'],
[10,'Guarda una copia en tu repo y repasa las tarjetas de hoy','',H({p:[
'Excel para la web guarda solo en OneDrive, pero conviene dejar una copia en GitHub: menú '+M('Archivo › Guardar como › Descargar una copia')+'.',
'Mueve el archivo descargado a <code>data-portfolio/semanas/semana-01/mis-ejercicios/</code> y llámalo <code>movimientos_2026.xlsx</code>.',
'En la terminal, desde la carpeta del repo: <code>git add .</code>, después <code>git commit -m "Semana 1: limpieza martes"</code> y <code>git push</code>.',
'Repasa las 10 tarjetas de hoy (al final de la clase): intenta responder antes de abrir cada una.'],
ver:'En github.com/alejandroperezabreu/data-portfolio aparece el .xlsx dentro de <code>semanas/semana-01/mis-ejercicios/</code>.'})]],
ex:[['Ejercicio 2: contar y quitar duplicados',`<ol><li>Cuenta cuántas veces aparece cada id. ¿Cuántas filas muestran un 2?</li><li>Quita los duplicados. ¿Cuántas filas quedan?</li><li>Suma importe_ok. Apunta el resultado: lo usarás el jueves.</li></ol>`,
`1) 28 filas con un 2: son 14 parejas. 2) Quedan 373 filas de datos (la última fila con datos pasa a ser la 374). 3) La suma debe ser 1.996,02 €, el saldo neto del año. Si te sale otra cifra, hay importes que no se han convertido: filtra la columna G buscando #¡VALOR!.`,
H({p:[
'<b>Contar.</b> En <b>J2</b>: <code>=CONTAR.SI($A$2:$A$388;A2)</code>. Cuenta cuántas veces aparece el id de esta fila en toda la columna A. Los <code>$</code> fijan el rango para que no se mueva al copiar (el jueves lo ves a fondo).',
'Doble clic en el cuadradito de la esquina.',
'Cuenta los 2: en una celda vacía, por ejemplo <b>L1</b>, escribe <code>=CONTAR.SI(J2:J388;2)</code>. Apunta el número y borra L1.',
'<b>Quitar.</b> Haz clic en la celda A1. Pulsa <kbd>Ctrl</kbd>+<kbd>A</kbd> para seleccionar todos los datos.',
'Menú '+M('Datos › Quitar duplicados')+'.',
'Marca «Mis datos tienen encabezados». En la lista de columnas, desmarca todas y marca <b>solo de la A a la F</b> (las columnas originales).',
'Pulsa <b>Aceptar</b>. Apunta lo que dice el mensaje.',
'<b>Sumar.</b> En una celda vacía, por ejemplo <b>L1</b>: <code>=SUMA(G2:G388)</code>. Apunta el resultado y borra L1.'],
ver:'Paso 3: <b>28</b>. Paso 7: un mensaje del tipo «Se encontraron y quitaron 14 valores duplicados; quedan 373 valores únicos». La columna J pasa a tener solo unos. Paso 8: <b>1996,02</b>.',
err:['Si Quitar duplicados dice que no encontró duplicados, habías marcado también las columnas G a J. Deshaz con <kbd>Ctrl</kbd>+<kbd>Z</kbd> y repite marcando solo A a F.','Si eliminó muchas más de 14, no marcaste «Mis datos tienen encabezados» o no seleccionaste todas las columnas: <kbd>Ctrl</kbd>+<kbd>Z</kbd> y repite.']})]],
mob:['Anki: los dos mazos','Inglés: lee en voz alta las 5 frases en inglés de las tarjetas de hoy']},

{id:'mie',n:'Miércoles',d:'9 dic',h:'3 h',hito:'Resumen hecho',
goal:'Enriquecer los datos con el mapa de comercios y construir tu primera hoja de resumen.',
note:`<h3>Apunte: buscar y sumar con condiciones</h3>
<ul><li><b>BUSCARX</b> funciona como un diccionario: <code>=BUSCARX(qué_busco; dónde_lo_busco; qué_devuelvo; "si no existe")</code>. Es como hacer <code>mapa.get(clave, "REVISAR")</code> en Python.</li>
<li><b>Una tabla de mapeo es mejor que corregir a mano:</b> si mañana aparece «MERCADONA S.A.», añades una fila al mapa y todo se recalcula.</li>
<li><b>SUMAR.SI.CONJUNTO</b> lleva primero el rango que se suma y después parejas de rango y condición: <code>=SUMAR.SI.CONJUNTO(qué_sumo; rango1; condición1; rango2; condición2)</code>. Es el <code>SUM … WHERE</code> de SQL que verás en la semana 3.</li>
<li><b>Las columnas auxiliares hacen fáciles las fórmulas difíciles.</b> En vez de pelearte con fechas dentro de cada suma, crea una columna <b>mes</b> con el texto «2026-03» y filtra por ella.</li>
<li><b>Ingresos y gastos se suman por separado.</b> Si sumas todo junto, el alquiler y la nómina se anulan y no ves nada.</li></ul>`,
steps:[
[15,'Bloque 1 · Teoría',`Lee en {{xlookup}} solo la sintaxis y el primer ejemplo, y en {{sumifs}} la sintaxis. Nada más.`],
[20,'Bloque 1 · Columnas K y L: <code>comercio_ok</code> y <code>categoria_ok</code>','Buscar cada comercio en la hoja Mapa.',H({p:[
'En la hoja Datos, escribe las cabeceras: K1 <code>comercio_ok</code>, L1 <code>categoria_ok</code>.',
'En <b>K2</b>: <code>=BUSCARX(ESPACIOS(D2);Mapa!$A$2:$A$100;Mapa!$B$2:$B$100;"REVISAR")</code>',
'Léela así: «busca el comercio de esta fila sin espacios, en la columna A del Mapa, y devuélveme lo que haya en la columna B de esa misma fila; si no está, escribe REVISAR». <code>Mapa!</code> quiere decir «de la hoja Mapa».',
'En <b>L2</b>: la misma fórmula, pero devolviendo la columna C: <code>=BUSCARX(ESPACIOS(D2);Mapa!$A$2:$A$100;Mapa!$C$2:$C$100;"REVISAR")</code>',
'Selecciona K2 y L2 a la vez (clic en K2, <kbd>Mayús</kbd>+clic en L2) y doble clic en el cuadradito de la esquina: copia las dos.',
'Comprueba: en una celda vacía, <code>=CONTAR.SI(K2:L374;"REVISAR")</code>.'],
ver:'K2 = <b>Alquiler</b>, L2 = <b>Vivienda</b>. El contador de REVISAR da <b>0</b>. Borra esa celda.',
err:['Aparece «REVISAR» en alguna fila: mira qué comercio tiene en la columna D. O falta en el Mapa (añádelo en una fila nueva de la hoja Mapa) o tiene algún carácter raro.','«Hay un problema con esta fórmula»: revisa el signo de exclamación después de Mapa y los punto y coma.','Los rangos llegan hasta la fila 100 aunque el Mapa tenga 38 filas: así puedes añadir comercios nuevos sin tocar la fórmula.']})],
[25,'Bloque 1 · Columnas M a P: auxiliares','mes, tipo, gasto y dia_semana.',H({p:[
'Cabeceras: M1 <code>mes</code>, N1 <code>tipo</code>, O1 <code>gasto</code>, P1 <code>dia_semana</code>.',
'<b>M2 · mes</b>: <code>=TEXTO(H2;"aaaa-mm")</code>. Convierte la fecha en el texto «2026-01». Así luego puedes agrupar por mes.',
'<b>N2 · tipo</b>: <code>=SI(G2&gt;0;"Ingreso";"Gasto")</code>.',
'<b>O2 · gasto</b>: <code>=SI(G2&lt;0;-G2;0)</code>. Los gastos en positivo, para sumarlos sin signos. Los ingresos cuentan como 0.',
'<b>P2 · dia_semana</b>: <code>=DIASEM(H2;2)</code>. El 2 hace que el lunes sea 1 y el domingo 7.',
'Antes de copiar, mira las letras de las columnas: si alguna tiene un embudo, hay un filtro puesto. Quítalo con '+M('Datos › Filtro')+'. Con un filtro activo, el doble clic solo rellena las filas visibles y las que estaban ocultas (por ejemplo, las nóminas) se quedan sin fórmula.',
'Selecciona M2:P2 y doble clic en el cuadradito de la esquina para copiar las cuatro de golpe.',
'Comprueba que hay ingresos: en una celda vacía, <code>=CONTAR.SI(N2:N374;"Ingreso")</code>. Borra la celda después.'],
ver:'Fila 2: <b>2026-01</b> · <b>Gasto</b> · <b>850</b> · <b>4</b> (el 1 de enero de 2026 fue jueves). El contador de «Ingreso» da <b>19</b> (11 nóminas y 8 Bizum recibidos). Las nóminas, por ejemplo la fila de M00025 (28/01/2026, 2.155,02), tienen tipo <b>Ingreso</b> y gasto <b>0</b>.',
err:['El contador de «Ingreso» da <b>0</b>: los datos sí tienen nóminas, así que algo en tus columnas las tapa. Mira la fila de una nómina (busca «Nómina» con <kbd>Ctrl</kbd>+<kbd>B</kbd>) y revisa estas tres cosas. 1) Columna G: debe ser <b>2155,02</b> en positivo y alineado a la derecha. Si sale a la izquierda es texto: repite VALOR.NUMERO del martes. 2) Columna N vacía en esa fila: había un filtro al copiar. Quítalo y vuelve a hacer doble clic en el cuadradito. 3) La fórmula de N debe mirar la columna <b>G</b> (el importe con signo), no la O (que siempre es positiva o 0).','M2 sale como <code>aaaa-01</code> o un error (pasa si Excel está en otro idioma): usa <code>=AÑO(H2)&amp;"-"&amp;TEXTO(MES(H2);"00")</code>, que da lo mismo.','P2 da 5 en vez de 4: te falta el <code>;2</code> en DIASEM.']})],
[15,'Bloque 1 · Ejercicio 3: ¿el mapa coincide con la categoría escrita?','Columna Q. Detalle en el desplegable del ejercicio.'],
[20,'Pausa de verdad, lejos de la pantalla'],
[30,'Bloque 2 · Hoja <b>Resumen</b> mensual','Ingresos, gastos, ahorro y tasa de cada mes.',H({p:[
'Crea una hoja nueva: botón <b>+</b> abajo a la izquierda. Renómbrala <b>Resumen</b> (doble clic en la pestaña).',
'Cabeceras en la fila 1: A1 <code>mes</code>, B1 <code>ingresos</code>, C1 <code>gastos</code>, D1 <code>ahorro</code>, E1 <code>tasa_ahorro</code>.',
'En <b>A2</b>: <code>=ORDENAR(UNICOS(Datos!M2:M374))</code>. Una sola fórmula rellena de A2 a A12 con los 11 meses, sin repetidos y en orden.',
'En <b>B2</b>: <code>=SUMAR.SI.CONJUNTO(Datos!$G$2:$G$374;Datos!$M$2:$M$374;A2;Datos!$N$2:$N$374;"Ingreso")</code>. Léela: «suma importe_ok donde el mes sea el de A2 y el tipo sea Ingreso».',
'En <b>C2</b>: <code>=SUMAR.SI.CONJUNTO(Datos!$O$2:$O$374;Datos!$M$2:$M$374;A2)</code>.',
'En <b>D2</b>: <code>=B2-C2</code>. En <b>E2</b>: <code>=D2/B2</code>.',
'Selecciona B2:E2 y doble clic en el cuadradito de la esquina (copia hasta la fila 12, porque la columna A llega hasta ahí).',
'Formato: selecciona B2:D12 y en '+M('Inicio › Formato de número')+' elige <b>Moneda</b>. Selecciona E2:E12 y elige <b>Porcentaje</b>.',
'Totales en la fila 13: A13 <code>Total</code>, B13 <code>=SUMA(B2:B12)</code>, C13 <code>=SUMA(C2:C12)</code>, D13 <code>=B13-C13</code> y E13 <code>=D13/B13</code>. Los usarás para los cuadres del jueves.'],
ver:'Fila 2 (enero): ingresos <b>2.155,02 €</b>, gastos <b>1.998,02 €</b>, ahorro <b>157,00 €</b>, tasa <b>7,3 %</b>. Junio, con la paga extra: tasa <b>35,5 %</b>. Mayo es el peor mes: <b>-11,7 %</b> (marzo, abril, mayo y julio salen en negativo: se gastó más de lo que entró). Totales: B13 = <b>24.880,74 €</b>, C13 = <b>22.884,72 €</b>, D13 = <b>1.996,02 €</b> (igual que la suma de importe_ok del martes) y E13 = <b>8,0 %</b>. Ningún mes tiene ingresos 0: todos tienen nómina.',
err:['La columna A sale con <code>#¡DESBORDAMIENTO!</code>: hay algo escrito debajo de A2 que no deja «derramar» la lista. Bórralo.','<b>B (ingresos) da 0 en todos los meses</b> y por eso el ahorro sale negativo o 0 y la tasa da <code>#¡DIV/0!</code>: los ingresos no se han perdido en los datos, se han quedado fuera de la columna N. Vuelve al paso de las columnas M a P y haz la comprobación de <code>=CONTAR.SI(N2:N374;"Ingreso")</code>: debe dar 19. Revisa también que en B2 pone <code>"Ingreso"</code> exactamente igual que en N (sin «s» final) y que M2:M374 son textos tipo 2026-01, no fechas.','<code>#¡DIV/0!</code> en la columna E: Excel no puede dividir entre 0, y B es 0 ese mes. Con estos datos no debería pasar en ningún mes, así que primero arregla B (punto anterior). Cuando trabajes con datos reales donde un mes sí puede no tener ingresos, protege la fórmula con <code>=SI.ERROR(D2/B2;"")</code> (deja la celda vacía si hay error) o, mejor aún, <code>=SI(B2=0;"";D2/B2)</code>, que solo evita la división entre 0 y no esconde otros errores.','B2 da error: cuenta los punto y coma, deben ser 4.']})],
[25,'Bloque 2 · Gasto por categoría y por comercio','Y ordenado de mayor a menor.',H({p:[
'En la hoja Resumen, cabeceras: G1 <code>categoria</code>, H1 <code>gasto</code>.',
'En <b>G2</b>: <code>=ORDENAR(UNICOS(Datos!L2:L374))</code>. Salen las 10 categorías (G2 a G11).',
'En <b>H2</b>: <code>=SUMAR.SI.CONJUNTO(Datos!$O$2:$O$374;Datos!$L$2:$L$374;G2)</code> y doble clic en el cuadradito de la esquina. En <b>H12</b>: <code>=SUMA(H2:H11)</code>.',
'Ordenado: en <b>J2</b>: <code>=ORDENAR(G2:H11;2;-1)</code>. Ordena el bloque G2:H11 por su 2.ª columna (el gasto), de mayor a menor (-1 = descendente, 1 = ascendente).',
'Lo mismo para comercios: M1 <code>comercio</code>, N1 <code>gasto</code>. M2 <code>=ORDENAR(UNICOS(Datos!K2:K374))</code> (salen 20). N2 <code>=SUMAR.SI.CONJUNTO(Datos!$O$2:$O$374;Datos!$K$2:$K$374;M2)</code> y doble clic. P2 <code>=ORDENAR(M2:N21;2;-1)</code>.',
'Ticket medio del supermercado: en A16 escribe <code>ticket_medio_super</code> y en B16 <code>=PROMEDIO.SI.CONJUNTO(Datos!O2:O374;Datos!L2:L374;"Supermercado")</code>.'],
ver:'En J2:K3: <b>Vivienda 9.350</b> y <b>Supermercado 5.168,02</b>. H12 = <b>22.884,72</b> (igual que C13). B16 = <b>46,98</b>.',
err:['G2 incluye «Ingresos» con gasto 0: es correcto, la nómina es un ingreso, no un gasto.','Si H12 no coincide con C13, alguna fila tiene categoria_ok = REVISAR. Vuelve al paso de BUSCARX.']})],
[15,'Bloque 2 · Gráfico de gasto mensual','Con un título que diga la conclusión.',H({p:[
'En la hoja Resumen, selecciona A1:A12. Mantén pulsado <kbd>Ctrl</kbd> y selecciona también C1:C12.',
'Menú '+M('Insertar › Columna')+' (el icono de gráfico de columnas) › <b>Columna agrupada</b>.',
'Haz clic en el título del gráfico y escribe la conclusión: <b>Mayo fue el mes más caro del año</b>. (También puedes cambiarlo en el panel '+M('Gráfico › Formato')+'.)',
'Arrastra el gráfico para que no tape las tablas (debajo, a partir de la fila 18).'],
ver:'11 columnas, una por mes, y la de mayo es la más alta. El título cuenta qué pasa, no «gastos frente a mes».',
err:['Si salen dos series o los meses como números, revisa que seleccionaste A y C (no B) y que A son textos tipo 2026-01.']})],
[15,'Bloque 2 · Ejercicio 4: comprueba tu Resumen','Compara cada cifra con el resultado esperado.'],
[10,'Sube la versión del miércoles y repasa las tarjetas de hoy','Igual que el martes: Archivo › Guardar como › Descargar una copia, lo guardas en mis-ejercicios (sustituye al anterior) y haces add, commit y push.']],
ex:[['Ejercicio 3: control de calidad del mapa',`Compara la categoría que escribió la persona (limpia, columna I) con la que da el mapa (columna L). ¿Cuántos «NO» hay? ¿Y cuántas «vacía»?`,
`0 «NO» y 26 «vacía». Las categorías escritas a mano coincidían con el mapa una vez limpias, y las vacías quedan rellenadas por el mapa. Este tipo de comprobación cruzada es lo que distingue un análisis fiable de uno que «parece» correcto.`,
H({p:[
'Cabecera Q1: <code>coincide</code>.',
'En <b>Q2</b>: <code>=SI(I2="";"vacía";SI(I2=L2;"sí";"NO"))</code>. Primero mira si la categoría estaba vacía; si no, compara.',
'Doble clic en el cuadradito de la esquina.',
'En una celda vacía: <code>=CONTAR.SI(Q2:Q374;"NO")</code>, y en otra <code>=CONTAR.SI(Q2:Q374;"vacía")</code>. Apunta y bórralas.'],
ver:'0 y 26.'})],
['Ejercicio 4: comprueba tu hoja Resumen',`<ol><li>Ingresos y gastos de enero</li><li>Total de ingresos y de gastos del año</li><li>Mes con más gasto</li><li>Categoría con más gasto y segunda categoría</li><li>Comercio con más gasto sin contar el alquiler</li><li>Ticket medio del supermercado</li><li>¿Qué pasa en junio con los ingresos?</li></ol>`,
`1) Enero: 2.155,02 € de ingresos y 1.998,02 € de gastos. 2) 24.880,74 € de ingresos y 22.884,72 € de gastos. 3) Mayo, con 2.391,41 €. 4) Vivienda (9.350,00 €) y Supermercado (5.168,02 €). 5) Mercadona, con 2.699,42 €. 6) 46,98 € de media en 110 compras. 7) Llegan 3.305,72 € por la paga extra. Esto es un hallazgo: sin ella, la tasa de ahorro media sería bastante menor.`,
H({p:['1, 2, 3 y 7 salen de las columnas A a E y la fila 13.','4 sale de J2:K3, 5 de P2:Q3 (la primera fila es Alquiler, mira la segunda) y 6 de B16.','¿Cuántas compras de supermercado hay? <code>=CONTAR.SI(Datos!L2:L374;"Supermercado")</code>.']})]],
mob:['Inglés: escribe 3 frases sobre lo que hiciste hoy («I cleaned…», «I created…») usando palabras de las tarjetas']},

{id:'jue',n:'Jueves',d:'10 dic',h:'1 h',hito:'Todo cuadra',
goal:'Añadir el saldo acumulado y comprobar que todos tus totales cuadran entre sí.',
note:`<h3>Apunte: referencias y cuadres</h3>
<ul><li><b>Referencias:</b> <code>A1</code> se mueve al copiar la fórmula, <code>$A$1</code> no se mueve nunca y <code>$A1</code> fija solo la columna. Con el cursor dentro de la referencia, <kbd>F4</kbd> va alternando entre ellas.</li>
<li><b>Saldo acumulado:</b> es la suma desde la primera fila hasta la actual. El inicio fijo y el final móvil: <code>=SUMA($G$2:G2)</code>. Al copiarla hacia abajo, en la fila 10 será <code>=SUMA($G$2:G10)</code>. Antes hay que ordenar por fecha.</li>
<li><b>Cuadrar</b> es lo que en finanzas llamarías conciliar: el mismo total, calculado por dos caminos, tiene que dar lo mismo. Si los gastos por mes y los gastos por categoría no suman igual, algo se ha perdido.</li>
<li><b>Validación de datos:</b> impide que alguien escriba «supermercados» en el mapa y rompa las sumas. Es el equivalente a una restricción en una base de datos.</li></ul>`,
steps:[
[10,'Teoría: referencias relativas y absolutas','Prueba en 5 minutos lo que dice el apunte.',H({p:[
'En una hoja nueva de pruebas, escribe 1, 2 y 3 en A1:A3, y 10 en C1.',
'En B1: <code>=A1*C1</code> y arrástrala hasta B3 con el cuadradito de la esquina. B2 y B3 dan 0: la referencia a C1 se ha movido a C2 y C3, que están vacías.',
'Cambia B1 por <code>=A1*$C$1</code> (escribe C1 y pulsa <kbd>F4</kbd>) y vuelve a arrastrar.',
'Borra la hoja de pruebas: clic derecho en la pestaña › Eliminar.'],
ver:'Con <code>$C$1</code>, B1:B3 = 10, 20, 30.'})],
[10,'Ordena Datos por fecha y añade la columna R · <b>saldo</b>','',H({p:[
'En la hoja Datos, haz clic en A1 y pulsa <kbd>Ctrl</kbd>+<kbd>A</kbd>.',
'Menú '+M('Datos › Ordenar personalizado')+'.',
'Marca «Mis datos tienen encabezados». Ordenar por: <code>fecha_ok</code>, criterio <b>De más antiguo a más reciente</b>. Pulsa Aceptar.',
'Cabecera R1 <code>saldo</code>. En <b>R2</b>: <code>=SUMA($G$2:G2)</code>. Doble clic en el cuadradito de la esquina.',
'Pulsa <kbd>Ctrl</kbd>+<kbd>↓</kbd> en la columna R para ir a la última fila.'],
ver:'La primera fila es del 1 de enero (el alquiler) y R2 = <b>-850</b>. La última fila (374) da <b>1.996,02</b>, el mismo número que sumaste el martes.',
err:['El orden sale raro (por ejemplo 01/02 antes que 02/01): ordenaste por la columna B, que es texto. Ordena por fecha_ok.','Si la cabecera se ha ido abajo, no marcaste «Mis datos tienen encabezados»: <kbd>Ctrl</kbd>+<kbd>Z</kbd> y repite.']})],
[15,'Gasto por día de la semana','En la hoja Resumen, columnas S y T.',H({p:[
'En la hoja Resumen: S1 <code>dia_semana</code>, T1 <code>gasto</code>.',
'Escribe 1 en S2 y 2 en S3. Selecciona las dos y arrastra el cuadradito de la esquina hasta S8: Excel sigue la serie hasta 7.',
'En <b>T2</b>: <code>=SUMAR.SI.CONJUNTO(Datos!$O$2:$O$374;Datos!$P$2:$P$374;S2)</code> y doble clic en el cuadradito de la esquina.',
'En <b>T9</b>: <code>=SUMA(T2:T8)</code>.'],
ver:'T8 (domingo) es el más alto: <b>4.798,38</b>. T9 = <b>22.884,72</b>.'})],
[10,'Validación en el mapa','Que solo se puedan escribir las 10 categorías buenas.',H({p:[
'Ve a la hoja Mapa y selecciona C2:C100 (escribe <code>C2:C100</code> en el cuadro de nombres, a la izquierda de la barra de fórmulas, y pulsa <kbd>Intro</kbd>).',
'Menú '+M('Datos › Validación de datos')+'.',
'En «Permitir» elige <b>Lista</b>. En «Origen» escribe: <code>Compras;Facturas;Ingresos;Restaurantes;Salud;Supermercado;Suscripciones;Transferencias;Transporte;Vivienda</code>',
'En la pestaña «Mensaje de error», deja el estilo <b>Detener</b> (es el que rechaza la entrada). Pulsa <b>Aceptar</b>.',
'Prueba: en una celda de C escribe <code>supermercados</code> e Intro.'],
ver:'Excel rechaza el texto y muestra un aviso. Al hacer clic en una celda de la columna C aparece un desplegable con las 10 categorías. Pulsa <kbd>Esc</kbd> o <kbd>Ctrl</kbd>+<kbd>Z</kbd> para dejar la celda como estaba.',
err:['Si deja escribirlo después de un aviso, el estilo de error es «Advertencia» o «Información» en vez de «Detener».']})],
[10,'Ejercicio 5: cuadres','Una celda que te dice sola si todo cuadra.'],
[5,'Repasa las tarjetas de hoy, sobre todo la de referencias absolutas']],
ex:[['Ejercicio 5: tres totales que deben ser iguales',`<ol><li>Gastos sumados por mes (Resumen!C13)</li><li>Gastos sumados por categoría (Resumen!H12)</li><li>Gastos sumados por día de la semana (Resumen!T9)</li><li>Haz una celda de control que diga CUADRA o REVISAR</li><li>¿Qué día de la semana se gasta más y por qué crees que es?</li></ol>`,
`Los tres dan 22.884,72 € y la celda dice «CUADRA». El saldo de la última fila es 1.996,02 €. El domingo es el día con más gasto (4.798,38 €), pero ojo: no es porque se salga más. Es porque varios días 1, cuando se paga el alquiler, cayeron en domingo. Antes de sacar conclusiones, mira qué partidas grandes hay detrás de una cifra.`,
H({p:[
'En la hoja Resumen, A18 <code>control</code>.',
'En <b>B18</b>: <code>=SI(Y(ABS(C13-H12)&lt;0,01;ABS(C13-T9)&lt;0,01);"CUADRA";"REVISAR")</code>. ABS quita el signo de la diferencia; se compara con 0,01 en vez de con 0 por los redondeos de los decimales.',
'Para la pregunta 5, mira qué hay detrás del domingo: en Datos, '+M('Datos › Filtro')+', filtra dia_semana = 7 y ordena gasto de mayor a menor (flechita de la columna O › Ordenar de mayor a menor).'],
ver:'B18 = <b>CUADRA</b>. En el filtro de domingos, arriba del todo salen varios alquileres de 850 €.',
err:['Si dice REVISAR, mira cuál de los tres totales es distinto y busca filas con REVISAR en las columnas K o L.']})]],
mob:['Anki: los dos mazos','Escucha un episodio de {{bbc}}']},

{id:'vie',n:'Viernes',d:'11 dic',h:'1 h',hito:'Reto superado',
goal:'Demostrarte que sabes contestar preguntas nuevas tú solo, con reloj.',
note:`<h3>Apunte: cómo escribir un hallazgo</h3>
<ul><li><b>Un hallazgo tiene tres partes:</b> qué pasa, cuánto (con cifra) y por qué importa. «Vivienda se lleva el 40,9 % del gasto, así que cualquier ahorro real pasa por ahí» es un hallazgo. «Hay muchos gastos» no lo es.</li>
<li><b>El README empieza por la conclusión,</b> no por el código. Quien lo lea (incluido un reclutador) decide en 30 segundos si sigue leyendo.</li>
<li><b>Estructura del README:</b> pregunta, datos y qué limpiaste (con cifras: «14 duplicados, 26 categorías vacías»), 3 hallazgos, cómo está hecho y qué harías después.</li></ul>`,
steps:[
[25,'Reto cronometrado: ejercicio 6','Sin IA y sin mirar soluciones. Si una pregunta te bloquea más de 4 minutos, pasa a la siguiente.',H({p:[
'Crea una hoja nueva llamada <b>Reto</b>. En la columna A escribe los números del 1 al 8, en B la respuesta y en C la fórmula que usaste (cópiala como texto poniendo un apóstrofo delante: <code>\'=SUMAR…</code>).',
'Pon un temporizador de 25 minutos en el móvil.',
'Casi todo se resuelve con SUMAR.SI.CONJUNTO, CONTAR.SI.CONJUNTO o PROMEDIO.SI.CONJUNTO sobre las columnas de Datos. Mira el <a href="#columnas" data-scroll>mapa de columnas</a>.',
'Si te atascas, abre «Pistas» dentro del ejercicio, no las soluciones.']})],
[10,'Corrige con soluciones_reto_viernes.txt','Entiende cada fallo y vuelve a escribir la fórmula correcta sin mirar.'],
[25,'Escribe <code>README.md</code> en mis-ejercicios','Usa la estructura del apunte. Tus 3 hallazgos pueden salir del reto.',H({p:[
'Crea el archivo <code>semanas/semana-01/mis-ejercicios/README.md</code> en tu editor (VS Code o el que uses).',
'Copia este esqueleto y rellénalo:<br><code>## Gastos personales 2026: ¿en qué se va el dinero?</code><br><code>**Conclusión:** …</code><br><code>### Datos y limpieza</code> (373 movimientos únicos de 387, 14 duplicados, 26 categorías vacías, 31 fechas en otro formato…)<br><code>### 3 hallazgos</code> (qué pasa + cifra + por qué importa)<br><code>### Cómo está hecho</code> (Excel: BUSCARX, SUMAR.SI.CONJUNTO…)<br><code>### Qué haría después</code>',
'Añade el enlace a tu libro: en Excel para la web, botón <b>Compartir</b> › <b>Copiar vínculo</b>, con la opción «Cualquier persona con el vínculo puede ver» (sin permiso de edición). Pégalo en el README.',
'<code>git add .</code>, <code>git commit -m "Semana 1: reto y README"</code>, <code>git push</code>.'],
ver:'En GitHub, la carpeta mis-ejercicios muestra el README formateado debajo de la lista de archivos.'})]],
ex:[['Ejercicio 6: reto de 8 preguntas en 25 minutos',`<ol><li>¿Cuánto se gastó en Restaurantes en fin de semana?</li><li>¿Qué mes tuvo la tasa de ahorro más baja?</li><li>¿Cuántas compras hay en Amazon?</li><li>¿Cuál es el gasto medio mensual en Suscripciones?</li><li>¿Qué porcentaje del gasto total es Vivienda?</li><li>¿Cuál es el mayor gasto individual que no es el alquiler? (fecha, comercio e importe)</li><li>¿Cuántos Bizum se recibieron y cuánto suman?</li><li>¿Cuánto se gastó en Transporte en el segundo trimestre?</li></ol>`,
`Las soluciones están en soluciones_reto_viernes.txt. Objetivo: 6 de 8.`,
H({p:[
'<b>1</b>: dos condiciones, categoria_ok (L) = "Restaurantes" y dia_semana (P) mayor o igual que 6. La condición se escribe entre comillas: <code>"&gt;=6"</code>.',
'<b>2</b>: ya lo tienes en la hoja Resumen, columna E.',
'<b>3</b>: CONTAR.SI sobre comercio_ok (K).',
'<b>4</b>: suma de Suscripciones dividida entre 11 meses.',
'<b>5</b>: gasto de Vivienda (Resumen) dividido entre el gasto total (C13), con formato porcentaje.',
'<b>6</b>: <code>MAX.SI.CONJUNTO</code> sobre gasto (O) con la condición comercio_ok distinto de Alquiler: <code>"&lt;&gt;Alquiler"</code>. Después filtra la columna O por ese valor para ver la fecha y el comercio.',
'<b>7</b>: en el concepto (C) pone «Bizum». «Recibido» quiere decir importe_ok (G) positivo: <code>"&gt;0"</code>. Usa CONTAR.SI.CONJUNTO y SUMAR.SI.CONJUNTO.',
'<b>8</b>: dos condiciones sobre fecha_ok (H): <code>"&gt;="&amp;FECHA(2026;4;1)</code> y <code>"&lt;"&amp;FECHA(2026;7;1)</code>. El <code>&amp;</code> pega el operador con la fecha.']}),'Pistas, por si te atascas']],
mob:['Inglés: traduce al inglés el primer hallazgo de tu README']},

{id:'sab',n:'Sábado',d:'12 dic',h:'1 h',hito:'Publicado en GitHub',
goal:'Cerrar la semana publicada y dejar preparada la siguiente.',
note:`<h3>Apunte: cómo se lee la cuenta de resultados de un banco</h3>
<ul><li><b>Margen de intereses:</b> lo que el banco cobra por los préstamos menos lo que paga por los depósitos. Es su negocio principal.</li>
<li><b>Margen bruto:</b> el margen de intereses más las comisiones y otros ingresos.</li>
<li><b>Gastos de explotación:</b> personal, oficinas y tecnología. Divididos entre el margen bruto dan la <b>ratio de eficiencia</b>: cuanto más baja, mejor.</li>
<li><b>Provisiones:</b> el dinero que se reserva para préstamos que quizá no se cobren. Enlaza con el proyecto de riesgo de crédito de la semana 9.</li>
<li><b>Beneficio atribuido:</b> lo que queda para los accionistas. La semana que viene comparas estas cifras en 3 bancos.</li></ul>`,
steps:[
[20,'Repaso activo','Escribir de memoria fija mucho más que releer.',H({p:[
'Abre un libro en blanco en Excel para la web (en OneDrive: + Agregar nuevo › Libro de Excel). No mires el de la semana.',
'Escribe de memoria las 3 fórmulas que más te costaron (por ejemplo BUSCARX, SUMAR.SI.CONJUNTO con dos condiciones y el saldo acumulado).',
'Ahora ábrelas en tu hoja de la semana y compara. Lo que no te salió, rehazlo hasta que salga.']})],
[15,'Pule el README y sube la versión final','Léelo como si fueras un reclutador: ¿se entiende sin abrir la hoja?',H({p:[
'Descarga la versión final (Archivo › Guardar como › Descargar una copia) y sustituye la de mis-ejercicios.',
'Repasa el README: conclusión arriba, cifras concretas, 3 hallazgos.',
'<code>git add .</code>, <code>git commit -m "Semana 1 terminada"</code>, <code>git push</code>.',
'En el README principal del repo, marca la casilla «Semana 1» de la sección Progreso (cambia <code>- [ ]</code> por <code>- [x]</code>), commit y push.']})],
[20,'Prepara la semana 2','Descarga los resultados anuales de 2025 de 3 bancos del IBEX.',H({p:[
'Busca en Google, por ejemplo, «Santander informe anual 2025 accionistas». Haz lo mismo con BBVA y CaixaBank.',
'En la web de accionistas e inversores, busca el informe anual o la presentación de resultados del 4.º trimestre de 2025 (PDF).',
'Guarda los 3 PDF en <code>semanas/semana-02/</code> (créala si no existe).',
'En cada PDF, busca con <kbd>Ctrl</kbd>+<kbd>F</kbd>: «margen de intereses», «margen bruto», «gastos de explotación», «provisiones» y «beneficio atribuido». Apunta la página donde está cada una.'],
ver:'Una nota con 3 bancos × 5 cifras y su página. No hace falta copiar los números todavía.'})],
[5,'Marca la semana 1 como completada en la ruta general']],
ex:[],
mob:['Anki: los dos mazos']},

{id:'dom',n:'Domingo',d:'13 dic',h:'Libre',hito:'Descanso',
goal:'Descansar. El cerebro consolida lo aprendido cuando paras.',
note:'',steps:[],ex:[],mob:['Opcional: Anki 5 minutos, solo si te apetece']}];
const COLS=[
['A–F','columnas originales','no se tocan','Lun'],
['G','importe_ok','=VALOR.NUMERO(F2;",";".")','Mar'],
['H','fecha_ok','=FECHANUMERO(B2)','Mar'],
['I','categoria_txt','=NOMPROPIO(ESPACIOS(E2))','Mar'],
['J','veces','=CONTAR.SI($A$2:$A$388;A2)','Mar'],
['K','comercio_ok','=BUSCARX(ESPACIOS(D2);Mapa!$A$2:$A$100;Mapa!$B$2:$B$100;"REVISAR")','Mié'],
['L','categoria_ok','=BUSCARX(ESPACIOS(D2);Mapa!$A$2:$A$100;Mapa!$C$2:$C$100;"REVISAR")','Mié'],
['M','mes','=TEXTO(H2;"aaaa-mm")','Mié'],
['N','tipo','=SI(G2>0;"Ingreso";"Gasto")','Mié'],
['O','gasto','=SI(G2<0;-G2;0)','Mié'],
['P','dia_semana','=DIASEM(H2;2)','Mié'],
['Q','coincide','=SI(I2="";"vacía";SI(I2=L2;"sí";"NO"))','Mié'],
['R','saldo','=SUMA($G$2:G2)','Jue']];
const CHEAT=[
['BUSCARX','XLOOKUP','Buscar un valor en otra tabla','=BUSCARX(D2;Mapa!A:A;Mapa!C:C;"REVISAR")'],
['SUMAR.SI.CONJUNTO','SUMIFS','Sumar con una o varias condiciones','=SUMAR.SI.CONJUNTO(O2:O374;M2:M374;"2026-05")'],
['CONTAR.SI / CONTAR.SI.CONJUNTO','COUNTIF / COUNTIFS','Contar con condiciones','=CONTAR.SI(K2:K374;"Amazon")'],
['CONTARA / CONTAR.BLANCO','COUNTA / COUNTBLANK','Contar celdas con algo / vacías','=CONTARA(A2:A388)'],
['PROMEDIO.SI.CONJUNTO','AVERAGEIFS','Media con condiciones','=PROMEDIO.SI.CONJUNTO(O2:O374;L2:L374;"Supermercado")'],
['MAX.SI.CONJUNTO','MAXIFS','Máximo con condiciones','=MAX.SI.CONJUNTO(O2:O374;K2:K374;"&lt;&gt;Alquiler")'],
['ESPACIOS','TRIM','Quitar espacios sobrantes','=ESPACIOS(D2)'],
['NOMPROPIO / MAYUSC / MINUSC','PROPER / UPPER / LOWER','Normalizar mayúsculas','=NOMPROPIO(ESPACIOS(E2))'],
['VALOR.NUMERO','NUMBERVALUE','Texto a número, diciendo cuál es la coma decimal','=VALOR.NUMERO("-45,30";",";".")'],
['FECHANUMERO','DATEVALUE','Texto a fecha','=FECHANUMERO("2026-03-15")'],
['FECHA','DATE','Construir una fecha a partir de año, mes y día','=FECHA(2026;4;1)'],
['IZQUIERDA / EXTRAE / DERECHA','LEFT / MID / RIGHT','Recortar texto','=EXTRAE("2026-03-15";6;2) devuelve "03"'],
['TEXTO','TEXT','Dar formato a un número o fecha como texto','=TEXTO(H2;"aaaa-mm")'],
['DIASEM','WEEKDAY','Día de la semana (con 2, el lunes es 1)','=DIASEM(H2;2)'],
['SI / SI.ERROR / Y','IF / IFERROR / AND','Condiciones y control de errores','=SI(G2&gt;0;"Ingreso";"Gasto")'],
['UNICOS / ORDENAR','UNIQUE / SORT','Lista sin repetidos y ordenada (-1 = de mayor a menor)','=ORDENAR(G2:H11;2;-1)'],
['SUMA con $','SUM','Saldo acumulado: inicio fijo, final móvil','=SUMA($G$2:G2)']];

// Tarjetas de repaso de cada clase: 5 de datos y 5 de inglés por día, ya hechas.
// Se ven en la web al final de cada día y se descargan para Anki (por día o la semana entera).
//   datos: [pregunta, respuesta]      en: [frase en inglés, traducción]
// Los archivos de datos/semana-NN/anki/ se generan con: node herramientas/anki.mjs
const TARJETAS={
lun:{datos:[
['¿Cuáles son los 5 pasos del trabajo de un analista?','Pregunta de negocio › datos › limpieza › análisis › contarlo. La limpieza suele llevarse más de la mitad del tiempo.'],
['¿Por qué en España los CSV suelen ir separados por punto y coma?','Porque la coma ya se usa para los decimales (<code>-45,30</code>). Con el separador equivocado, todo acaba en una sola columna.'],
['Un importe sale pegado a la izquierda de la celda y con un triangulito verde. ¿Qué pasa?','Excel lo trata como <b>texto</b>, no como número: no suma. Es un «número almacenado como texto».'],
['Cuento las celdas que no están vacías en A2:A388','<code>=CONTARA(A2:A388)</code> · COUNTA'],
['Cuento cuántas fechas de B2:B388 llevan guion (formato aaaa-mm-dd)','<code>=CONTAR.SI(B2:B388;"*-*")</code> · COUNTIF. El <code>*</code> es un comodín: «cualquier texto».']],
en:[
['Let\'s take a <b>first look</b> at the data before we <b>clean</b> it.','Echemos un primer vistazo a los datos antes de limpiarlos.'],
['A CSV file is <b>plain text</b>: one <b>row</b> per line.','Un CSV es texto plano: una fila por línea.'],
['The columns are separated by a <b>semicolon</b>, not a <b>comma</b>.','Las columnas van separadas por punto y coma, no por coma.'],
['This number is <b>stored as text</b>, so SUM ignores it.','Este número está guardado como texto, así que SUMA no lo tiene en cuenta.'],
['How many <b>blank cells</b> are there in this column?','¿Cuántas celdas vacías hay en esta columna?']]},

mar:{datos:[
['Convierto el texto <code>-850,00</code> de F2 en número, sin depender de la configuración regional','<code>=VALOR.NUMERO(F2;",";".")</code> · NUMBERVALUE. Primero el separador decimal, después el de miles.'],
['Convierto la fecha escrita como texto en B2 en una fecha real','<code>=FECHANUMERO(B2)</code> · DATEVALUE. Para Excel una fecha es un número: los días desde 1899.'],
['Quito los espacios sobrantes de E2 y dejo la primera letra en mayúscula','<code>=NOMPROPIO(ESPACIOS(E2))</code> · PROPER(TRIM()). Se lee de dentro hacia fuera.'],
['Cuento cuántas veces aparece el id de esta fila en toda la columna A','<code>=CONTAR.SI($A$2:$A$388;A2)</code> · COUNTIF. Si da 2, la fila está duplicada.'],
['¿Qué haces siempre antes de quitar duplicados?','<b>Contarlos.</b> Si no sabes cuántos había, no sabes si has borrado de más. Luego Datos › Quitar duplicados, marcando solo las columnas originales.']],
en:[
['I <b>converted</b> the text into a real <b>date</b>.','Convertí el texto en una fecha real.'],
['There are <b>leading and trailing spaces</b> in this column.','Hay espacios al principio y al final en esta columna.'],
['I <b>removed</b> 14 <b>duplicate rows</b>.','Eliminé 14 filas duplicadas.'],
['Never <b>overwrite</b> the <b>raw data</b>: work in new columns.','Nunca sobrescribas los datos originales: trabaja en columnas nuevas.'],
['The category names are <b>inconsistent</b>: some are <b>upper case</b> and some <b>lower case</b>.','Los nombres de categoría son incoherentes: unos en mayúsculas y otros en minúsculas.']]},

mie:{datos:[
['Busco el nombre limpio del comercio de D2 en la hoja Mapa y pongo «REVISAR» si no está','<code>=BUSCARX(ESPACIOS(D2);Mapa!$A$2:$A$100;Mapa!$B$2:$B$100;"REVISAR")</code> · XLOOKUP. Como <code>mapa.get(clave, "REVISAR")</code> en Python.'],
['¿En qué orden van los argumentos de SUMAR.SI.CONJUNTO?','Primero el rango que se suma y después parejas de rango y condición: <code>=SUMAR.SI.CONJUNTO(qué_sumo; rango1; cond1; rango2; cond2)</code> · SUMIFS'],
['Saco el mes de la fecha de H2 como texto ordenable («2026-03»)','<code>=TEXTO(H2;"aaaa-mm")</code> · TEXT. Una columna auxiliar de mes simplifica todas las sumas por mes.'],
['Calculo el ticket medio del supermercado','<code>=PROMEDIO.SI.CONJUNTO(Datos!O2:O374;Datos!L2:L374;"Supermercado")</code> · AVERAGEIFS'],
['¿Por qué se suman ingresos y gastos por separado?','Porque juntos se anulan (la nómina y el alquiler) y no ves nada. Columna tipo: <code>=SI(G2&gt;0;"Ingreso";"Gasto")</code>.']],
en:[
['I used a <b>lookup</b> to bring the category from the <b>mapping table</b>.','Usé una búsqueda para traer la categoría desde la tabla de mapeo.'],
['I built a <b>summary sheet</b> with monthly <b>totals</b>.','Hice una hoja de resumen con totales mensuales.'],
['What is the <b>average ticket</b> at the supermarket?','¿Cuál es el ticket medio en el supermercado?'],
['<b>Housing</b> is the category with the <b>highest spending</b>.','Vivienda es la categoría con más gasto.'],
['The chart <b>title</b> should state the <b>conclusion</b>.','El título del gráfico debería decir la conclusión.']]},

jue:{datos:[
['¿Qué diferencia hay entre A1, $A$1 y $A1?','A1 se mueve al copiar, $A$1 no se mueve nunca y $A1 fija solo la columna. <kbd>F4</kbd> alterna entre ellas.'],
['Calculo el saldo acumulado fila a fila','<code>=SUMA($G$2:G2)</code> · SUM. Inicio fijo, final móvil. Antes, ordena por fecha.'],
['¿Qué es «cuadrar» (conciliar) unos totales?','Calcular el mismo total por dos caminos y comprobar que da lo mismo. Si no coincide, algo se ha perdido.'],
['Celda de control que dice si tres totales coinciden','<code>=SI(Y(ABS(C13-H12)&lt;0,01;ABS(C13-T9)&lt;0,01);"CUADRA";"REVISAR")</code> · IF, AND, ABS. Se deja un margen por los decimales.'],
['¿Para qué sirve la validación de datos en el mapa?','Para que solo se puedan escribir las categorías buenas (Datos › Validación de datos › Lista). Es como una restricción en una base de datos.']],
en:[
['The <b>running balance</b> is the sum from the first row to the current one.','El saldo acumulado es la suma desde la primera fila hasta la actual.'],
['Use an <b>absolute reference</b> so the range doesn\'t move.','Usa una referencia absoluta para que el rango no se mueva.'],
['The totals <b>match</b>: everything <b>reconciles</b>.','Los totales coinciden: todo cuadra.'],
['I added <b>data validation</b> to the category column.','Añadí validación de datos a la columna de categoría.'],
['On which <b>day of the week</b> do we spend the most?','¿Qué día de la semana gastamos más?']]},

vie:{datos:[
['¿Cuáles son las 3 partes de un hallazgo?','Qué pasa, cuánto (con cifra) y por qué importa. «Vivienda se lleva el 40,9 % del gasto, así que cualquier ahorro real pasa por ahí».'],
['¿Por dónde empieza el README de un análisis?','Por la conclusión, no por el código: quien lo lee decide en 30 segundos si sigue.'],
['Estructura del README de la semana 1','Pregunta · datos y qué limpiaste (con cifras) · 3 hallazgos · cómo está hecho · qué harías después.'],
['Sumo el gasto de Restaurantes solo en fin de semana (dia_semana con DIASEM(fecha;2))','<code>=SUMAR.SI.CONJUNTO(gasto;categoria;"Restaurantes";dia_semana;"&gt;=6")</code> · SUMIFS. Con el 2, sábado es 6 y domingo 7.'],
['¿Qué porcentaje del gasto total es Vivienda?','Gasto de la categoría entre gasto total, con formato %: <code>=SUMAR.SI.CONJUNTO(gasto;categoria;"Vivienda")/SUMA(gasto)</code>']],
en:[
['Our <b>key finding</b> is that housing takes 41% of spending.','Nuestro hallazgo principal es que la vivienda se lleva el 41 % del gasto.'],
['The <b>README</b> starts with the <b>conclusion</b>.','El README empieza por la conclusión.'],
['I answered six out of eight questions <b>against the clock</b>.','Respondí seis de ocho preguntas contrarreloj.'],
['What is the <b>largest single expense</b> apart from rent?','¿Cuál es el mayor gasto individual aparte del alquiler?'],
['Which month had the lowest <b>savings rate</b>?','¿Qué mes tuvo la tasa de ahorro más baja?']]},

sab:{datos:[
['Margen de intereses de un banco','Lo que cobra por los préstamos menos lo que paga por los depósitos. Su negocio principal. · net interest income'],
['Margen bruto','Margen de intereses + comisiones + otros ingresos. · gross income'],
['Ratio de eficiencia','Gastos de explotación / margen bruto. Cuanto más baja, mejor. · efficiency ratio'],
['Provisiones','El dinero que el banco reserva para préstamos que quizá no se cobren. · loan-loss provisions'],
['Beneficio atribuido','Lo que queda para los accionistas. · attributable profit']],
en:[
['<b>Net interest income</b> is the bank\'s main business.','El margen de intereses es el negocio principal del banco.'],
['A lower <b>efficiency ratio</b> means a more efficient bank.','Una ratio de eficiencia más baja significa un banco más eficiente.'],
['The bank <b>set aside</b> provisions for <b>bad loans</b>.','El banco reservó provisiones para préstamos dudosos.'],
['<b>Attributable profit</b> is what is left for <b>shareholders</b>.','El beneficio atribuido es lo que queda para los accionistas.'],
['I <b>pushed</b> the final version to GitHub.','Subí la versión final a GitHub.']]}};

export default {
  num: 1,
  titulo: 'Limpiar y resumir datos bancarios con Excel',
  resumen: 'Unas 8 horas en total, en Excel para la web (gratis). Marca cada paso al terminarlo: el porcentaje y la línea avanzan solos. Cada paso tiene un desplegable «Cómo hacerlo, paso a paso» con los clics exactos, la fórmula, lo que deberías ver y los errores típicos.',
  entregables: [
    'Hoja limpia con los 373 movimientos únicos',
    'Hoja «Resumen» con SUMAR.SI.CONJUNTO y gráfico',
    'Reto del viernes resuelto (al menos 6 de 8)',
    'README con 3 hallazgos subido a GitHub',
  ],
  archivos: [
    ['movimientos_2026.xlsx', 'datos/semana-01/movimientos_2026.xlsx', 'El libro con el que trabajas: hojas Datos (387 filas, todo como texto) y Mapa'],
    ['movimientos_2026.csv', 'datos/semana-01/movimientos_2026.csv', 'Los mismos datos en CSV, para verlo por dentro (separador ;, decimales con coma)'],
    ['mapa_comercios.csv', 'datos/semana-01/mapa_comercios.csv', 'Traduce cada comercio a su nombre limpio y su categoría'],
    ['Mazo Anki «Datos»', 'datos/semana-01/anki/anki_datos_semana1.txt', 'Para importar en Anki (Archivo › Importar)'],
    ['Mazo Anki «English»', 'datos/semana-01/anki/anki_english_semana1.txt', 'Vocabulario de datos en inglés'],
    ['Tarjetas de cada clase', 'datos/semana-01/anki/tarjetas_semana1.txt', '5 de datos y 5 de inglés por día, para importar en Anki (van a los mazos Datos y English)'],
    ['Soluciones del reto', 'datos/semana-01/soluciones_reto_viernes.txt', 'No lo abras hasta terminar el reto del viernes'],
  ],
  antes: `<p><b>Programa: Excel para la web</b> (gratis, en el navegador, con tu cuenta Microsoft). Es el estándar en banca y finanzas. Todo el cuaderno está escrito para Excel para la web con los menús en español; si tienes Excel de escritorio, los pasos son los mismos.</p>
<p><b>La regla de oro de Excel en español: punto y coma.</b> Con la configuración regional de España, los argumentos se separan con <code>;</code> y los decimales llevan coma: <code>=SI(G2&gt;0;"Ingreso";"Gasto")</code>. Si escribes comas entre argumentos, Excel dirá que hay un problema con la fórmula.</p>
<p><b>Cómo escribir una fórmula y copiarla a toda la columna</b> (lo harás muchas veces):</p>
<ol>
<li>Haz clic en la celda de la fila 2 de la columna nueva, escribe la fórmula empezando por <code>=</code> y pulsa <kbd>Intro</kbd>.</li>
<li>Vuelve a hacer clic en esa celda. En su esquina inferior derecha verás un <b>cuadradito</b> (el controlador de relleno).</li>
<li><b>Haz doble clic en el cuadradito.</b> La fórmula se copia sola hasta la última fila con datos.</li>
<li>Comprueba: pulsa <kbd>Ctrl</kbd>+<kbd>↓</kbd> para saltar a la última fila y mira que también tiene resultado.</li>
<li>Si el doble clic no copia, plan B: copia la celda (<kbd>Ctrl</kbd>+<kbd>C</kbd>), selecciona de la fila 3 a la última (clic en la primera, <kbd>Mayús</kbd>+clic en la última) y pega (<kbd>Ctrl</kbd>+<kbd>V</kbd>).</li>
</ol>
<p><b>Archivos de la semana</b> (en tu repo, en <code>semanas/semana-01/</code>):</p>
<div class="files">
<div><code>datos/movimientos_2026.xlsx</code><br>el libro con el que trabajas: 387 movimientos de una cuenta ficticia, con errores a propósito, y la hoja Mapa</div>
<div><code>datos/movimientos_2026.csv</code> y <code>mapa_comercios.csv</code><br>los mismos datos en texto plano, para ver cómo es un CSV por dentro</div>
<div><code>anki/</code><br>dos mazos base y las tarjetas de cada clase, para importar en Anki</div>
<div><code>soluciones_reto_viernes.txt</code><br>no lo abras hasta el viernes</div>
</div>
<p style="margin-top:12px"><b>Tres reglas para esta semana.</b> Nunca toques las columnas originales (A a F): trabaja en columnas nuevas a la derecha. Primero lo intentas tú y solo después preguntas a la IA. Si te atascas más de 10 minutos, abre «Si algo falla» y luego el resultado esperado, entiende el porqué y sigue.</p>
<p><b>Si ya empezaste esta semana en Google Sheets:</b> empieza de nuevo aquí en Excel desde el lunes. Irás más rápido porque ya conoces los datos.</p>
<p>Al final del cuaderno tienes un <a href="#columnas" data-scroll>mapa de columnas</a>: qué letra es cada columna que vas a crear. Tenlo a mano, todas las fórmulas lo usan.</p>`,
  R,
  dias: DAYS,
  tarjetas: TARJETAS,
  columnas: {
    intro: 'Las fórmulas del cuaderno usan estas letras. Si una columna tuya acaba en otra letra, cambia la letra en la fórmula.',
    cabecera: ['Col.', 'Nombre (fila 1)', 'Fórmula en la fila 2', 'Día'],
    filas: COLS,
  },
  chuleta: {
    intro: 'Las funciones que vas a usar, con su nombre en inglés (el que verás en ofertas, tutoriales y entrevistas). Tu Excel en español solo entiende el nombre en español.',
    cabecera: ['Excel en español', 'Inglés', 'Para qué', 'Ejemplo'],
    filas: CHEAT,
  },
};
