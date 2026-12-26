plugins { id("com.android.application") }

android {
    namespace = "com.garagealign.pro"
    compileSdk = 36

    defaultConfig {
        applicationId = "com.garagealign.pro"
        minSdk = 23
        targetSdk = 36
        versionCode = 8
        versionName = "1.2.5"
    }

    buildTypes {
        debug { applicationIdSuffix = ".test125" }
        release {
            isMinifyEnabled = false
            proguardFiles(getDefaultProguardFile("proguard-android-optimize.txt"), "proguard-rules.pro")
        }
    }
}

