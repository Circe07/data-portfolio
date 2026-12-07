plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

// El número de versión lo pone GitHub Actions (número de ejecución), para que cada APK
// nuevo se instale encima del anterior sin desinstalar (y sin perder el progreso).
val codigoVersion = (findProperty("versionCode") as String?)?.toIntOrNull() ?: 1

// Firma: si hay secretos en GitHub (ANDROID_KEYSTORE_*), se usan; si no, la clave del repo.
// Importante: firmar SIEMPRE con la misma clave, o Android no deja actualizar la app.
val ficheroClave = System.getenv("ANDROID_KEYSTORE_PATH") ?: "${rootDir}/firma/ruta-datos.jks"
val claveAlmacen = System.getenv("ANDROID_KEYSTORE_PASSWORD") ?: "rutadatos"
val aliasClave = System.getenv("ANDROID_KEY_ALIAS") ?: "ruta"
val claveAlias = System.getenv("ANDROID_KEY_PASSWORD") ?: "rutadatos"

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
        create("ruta") {
            storeFile = file(ficheroClave)
            storePassword = claveAlmacen
            keyAlias = aliasClave
            keyPassword = claveAlias
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = true
            isShrinkResources = true
            proguardFiles(getDefaultProguardFile("proguard-android-optimize.txt"), "proguard-rules.pro")
            signingConfig = signingConfigs.getByName("ruta")
        }
        debug {
            signingConfig = signingConfigs.getByName("ruta")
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
