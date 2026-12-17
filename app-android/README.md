# App Android «Ruta datos»

App mínima que abre la web de la ruta (<https://alejandroperezabreu.github.io/data-portfolio/>) a pantalla completa.
Todo el contenido viene de la web, así que **cada cambio publicado en la web aparece en la app sin reinstalar**.

## Qué añade frente a abrir la web en Chrome

- **Sin conexión**: al abrirse con internet guarda en segundo plano todas las semanas publicadas y sus archivos
  (como mucho cada 6 h), así que luego funciona en el metro o sin datos.
- **Descargas**: los `.xlsx`, `.csv` y mazos Anki de cada semana, y la copia de tu progreso (Ajustes › Exportar),
  se guardan en *Descargas › Ruta datos* y se pueden abrir directamente con Excel.
- **Importar progreso** desde un archivo del móvil.
- Botón atrás del móvil, deslizar hacia abajo para recargar, barra de estado verde, modo oscuro del sistema.
- Los enlaces externos (Microsoft Learn, YouTube, documentación…) se abren en el navegador.
- Los enlaces a la web de la ruta (por ejemplo, desde WhatsApp) se pueden abrir con la app.

## Instalar

1. En el móvil, abre <https://github.com/alejandroperezabreu/data-portfolio/releases/latest/download/ruta-datos.apk>.
2. Abre el archivo descargado. Si Android avisa, permite *Instalar apps desconocidas* para Chrome (o tu navegador).
3. Pulsa *Instalar* y abre **Ruta datos**.

Para actualizar la app, repite los pasos: se instala encima y conservas el progreso.

## El progreso

El progreso se guarda en el móvil, dentro de la app. Para tenerlo igual que en el PC o el navegador,
entra en *Ajustes › Tu cuenta* con el mismo correo en todos: se sincroniza solo.
Sin cuenta sigue funcionando *Ajustes › Exportar* en uno e *Importar* en el otro.

## Compilar

GitHub Actions (`.github/workflows/app-android.yml`) compila el APK en cada PR (artefacto descargable)
y publica una Release al llegar a `main`. En local: abrir `app-android/` con Android Studio, o `./gradlew assembleRelease`.

**Firma**: el APK se firma con una clave que vive solo en los secretos del repo
(*Settings › Secrets and variables › Actions*), nunca en el código:

| Secreto | Qué es |
|---|---|
| `ANDROID_KEYSTORE_BASE64` | El archivo `.jks` en base64 |
| `ANDROID_KEYSTORE_PASSWORD` | Contraseña del almacén |
| `ANDROID_KEY_ALIAS` | Alias de la clave (`ruta`) |
| `ANDROID_KEY_PASSWORD` | Contraseña de la clave (la misma que la del almacén) |

Guarda una copia de esos valores en un gestor de contraseñas: Android solo deja actualizar una app firmada
con la misma clave. Si se pierde, habría que desinstalar (y se perdería el progreso guardado en la app).
