# El puente JavaScript ↔ Android se llama por reflexión desde la web: no renombrarlo.
-keepclassmembers class es.circe07.rutadatos.PuenteWeb {
    @android.webkit.JavascriptInterface <methods>;
}
