plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

// El número de versión lo pone GitHub Actions (número de ejecución), para que cada APK
// nuevo se instale encima del anterior sin desinstalar (y sin perder el progreso).
val codigoVersion = (findProperty("versionCode") as String?)?.toIntOrNull() ?: 1

// Firma del APK de release: la clave vive en los secretos de GitHub (nunca en el repo).
// GitHub Actions la escribe en un archivo temporal y pasa su ruta y contraseñas por variables
// de entorno. Importante: firmar SIEMPRE con la misma clave, o Android no deja actualizar la app.
val ficheroClave: String? = System.getenv("ANDROID_KEYSTORE_PATH")
val claveAlmacen: String? = System.getenv("ANDROID_KEYSTORE_PASSWORD")
val aliasClave: String = System.getenv("ANDROID_KEY_ALIAS") ?: "ruta"
val claveAlias: String? = System.getenv("ANDROID_KEY_PASSWORD") ?: claveAlmacen

android {
    namespace = "es.circe07.rutadatos"
    compileSdk = 35

    defaultConfig {
        applicationId = "es.circe07.rutadatos"
        minSdk = 23
        targetSdk = 35
        versionCode = codigoVersion
        versionName = "1.0.$codigoVersion"
    }

    signingConfigs {
        if (ficheroClave != null) {
            create("ruta") {
                storeFile = file(ficheroClave)
                storePassword = claveAlmacen
                keyAlias = aliasClave
                keyPassword = claveAlias
            }
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = true
            isShrinkResources = true
            proguardFiles(getDefaultProguardFile("proguard-android-optimize.txt"), "proguard-rules.pro")
            // Sin clave (por ejemplo, compilando en local) sale un APK de release sin firmar.
            signingConfig = signingConfigs.findByName("ruta")
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    kotlinOptions {
        jvmTarget = "17"
    }
}

dependencies {
    implementation("androidx.core:core-ktx:1.13.1")
    implementation("androidx.swiperefreshlayout:swiperefreshlayout:1.1.0")
}
