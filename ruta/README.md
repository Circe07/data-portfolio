# Web de la ruta de analista de datos

Web estática (sin backend ni build) con toda la ruta: portada con el plano de las 22 semanas,
una página por semana y una por día, con casillas de progreso que se guardan en el navegador.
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
  css/estilos.css          estilos (claro/oscuro, móvil primero)
  js/app.js                router por hash, páginas y progreso (localStorage)
  contenido/
    ruta.js                calendario: líneas, 22 semanas, proyectos, recursos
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

`#/` ruta completa · `#/hoy` lo que toca hoy · `#/semana/N` · `#/semana/N/lun` (lun, mar, mie, jue, vie, sab, dom) · `#/recursos` · `#/ajustes`

## Publicarla

La Action `.github/workflows/pages-ruta.yml` publica esta carpeta en GitHub Pages en cada push a `main`
que la toque. Solo hay que activar una vez **Settings › Pages › Source: GitHub Actions**.
