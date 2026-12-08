# Web de la ruta de analista de datos

Web estática (sin backend ni build) con toda la ruta: portada con el plano de las 22 semanas,
una página por semana y una por día, con casillas de progreso que se guardan en el navegador
y, si creas una cuenta en *Ajustes*, también en la nube para verlas igual en todos tus dispositivos.
Se puede instalar en el móvil como app y funciona sin conexión.

## Verla en local

Los módulos de JavaScript no cargan abriendo el archivo con doble clic; hace falta un servidor:

```bash
cd ruta
python -m http.server 8000
# abre http://localhost:8000
```

## Estructura

```
ruta/
  index.html               esqueleto de la página
  css/base.css             colores, tipografía y barra de la app
  css/plan.css             diseño del plan general (portada, recursos, ajustes)
  css/cuaderno.css         diseño del cuaderno semanal (semana y día)
  css/extra.css            añadidos de la web y ajustes para móvil y tablet
  js/app.js                router por hash, páginas y progreso (localStorage + sincronización)
  js/nube.js               cuenta y progreso en Supabase (solo fetch, sin librerías)
  contenido/
    ruta.js                calendario: líneas, 22 semanas, proyectos, recursos
    portada.js             texto de la portada (plan general) y resumen de la semana 1
    helpers.js             H() para los desplegables «Cómo hacerlo», M() para menús
    semanas/semana-01.js   cuaderno día a día de la semana 1
  datos/semana-01/         CSV, mazos de Anki y soluciones de la semana 1
  manifest.webmanifest, sw.js, icons/   para instalarla como app
```

## Añadir el cuaderno de una semana

1. Copia `contenido/semanas/semana-01.js` como `semana-NN.js` y cambia `num`, `titulo`, días, pasos y ejercicios.
2. Pon sus archivos en `datos/semana-NN/`.
3. Añade `NN` a `SEMANAS_DETALLADAS` en `contenido/ruta.js`.

Las semanas que no están en `SEMANAS_DETALLADAS` se muestran como esquema con lo que dice `ruta.js`.

## Rutas

`#/` ruta (progreso y semanas) · `#/hoy` lo que toca hoy, en modo foco · `#/semana/N` (días plegados) · `#/semana/N/lun` (modo foco) · `#/guia/pestaña` (rutina, proyectos, recursos, sector, stack, ingles, movil, empleo, fuentes) · `#/ajustes`

## Publicarla

La Action `.github/workflows/pages-ruta.yml` publica esta carpeta en GitHub Pages en cada push a `main`
que la toque. Solo hay que activar una vez **Settings › Pages › Source: GitHub Actions**.

## Cuenta y sincronización

- Proyecto de Supabase `ruta-analista` (plan gratuito). Tabla `public.progreso` con una fila por usuario
  (`user_id`, `datos` jsonb, `actualizado`) y Row Level Security: cada cuenta solo ve y cambia su fila.
- En `js/nube.js` solo va la clave *publishable* (pública por diseño). Ninguna clave secreta en el repo.
- Login con correo y contraseña (funciona igual en el navegador y en la app Android).
- `localStorage` sigue siendo la copia de trabajo y la caché sin conexión. Cada cambio guarda `editado`
  (hora) y se sube a los 1,5 s. Al abrir, al volver a la pestaña o al recuperar conexión se compara con la
  nube y gana lo más reciente. Al iniciar sesión en un dispositivo se **fusionan** los dos progresos
  (casillas, actividad y logros de ambos), así no se pierde nada.
- Para que el enlace del correo de confirmación vuelva a la web: Supabase › Authentication ›
  URL Configuration › *Site URL* = `https://circe07.github.io/data-portfolio/`.
