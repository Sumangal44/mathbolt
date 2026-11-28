plugins {
    alias(libs.plugins.android.application)
    alias(libs.plugins.jetbrains.kotlin.android)
}

android {
    namespace = "com.aru.mathworkout"
    compileSdk = 35
    buildToolsVersion = "36.0.0"

    defaultConfig {
        applicationId = "com.aru.mathworkout"
        minSdk = 24
        targetSdk = 35
        versionCode = 10001
        versionName = "1.0.1"
    }

    signingConfigs {
        create("release") {
            // Populated by android/scripts/make-keystore.sh (see README).
            // Falls back to a debug-style self-signed key when absent so that
            // `assembleRelease` always produces an installable APK.
            val keystoreFile = rootProject.file("release.keystore")
            if (keystoreFile.exists()) {
                storeFile = keystoreFile
                storePassword = (findProperty("RELEASE_STORE_PASSWORD") as String?) ?: "aru-mathworkout"
                keyAlias = (findProperty("RELEASE_KEY_ALIAS") as String?) ?: "aru"
                keyPassword = (findProperty("RELEASE_KEY_PASSWORD") as String?) ?: "aru-mathworkout"
            }
        }
    }

    buildTypes {
        debug {
            isMinifyEnabled = false
        }
        release {
            isMinifyEnabled = true
            isShrinkResources = true
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro",
            )
            signingConfig = signingConfigs.getByName("release")
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = "17"
    }

    packaging {
        resources {
            excludes += "/META-INF/{AL2.0,LGPL2.1}"
        }
        jniLibs {
            useLegacyPackaging = true
        }
    }
}

dependencies {
    implementation(libs.androidx.core.ktx)
    implementation(libs.androidx.appcompat)

    // Lynx engine (native rendering + JS runtime)
    implementation("org.lynxsdk.lynx:lynx:4.2.0")
    implementation("org.lynxsdk.lynx:lynx-jssdk:4.2.0")
    implementation("org.lynxsdk.lynx:lynx-trace:4.2.0")
    implementation("org.lynxsdk.lynx:primjs:4.2.0")

    // XElement: <svg>, <input>, <overlay>, ... (native implementations)
    implementation("org.lynxsdk.lynx:xelement:4.2.0")
    implementation("org.lynxsdk.lynx:xelement-input:4.2.0")
    implementation("org.lynxsdk.lynx:xelement-overlay:4.2.0")
    implementation("org.lynxsdk.lynx:xelement-svg:4.2.0")
    implementation("org.lynxsdk.lynx:servalsvg:0.0.1-alpha.3")

    // Logging service (console.* -> logcat)
    implementation("org.lynxsdk.lynx:lynx-service-log:4.2.0")

    // DevTool is only wired up for debug builds (see DebugHooks.kt).
    debugImplementation("org.lynxsdk.lynx:lynx-devtool:4.2.0")
    debugImplementation("org.lynxsdk.lynx:lynx-service-devtool:4.2.0")
}
