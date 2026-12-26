plugins { id("com.android.application") }

android {
    namespace = "com.garagealign.pro"
    compileSdk = 36

    defaultConfig {
        applicationId = "com.garagealign.pro"
        minSdk = 23
        targetSdk = 36
        versionCode = 7
        versionName = "1.2.4"
    }

    buildTypes {
        release {
            isMinifyEnabled = false
            proguardFiles(getDefaultProguardFile("proguard-android-optimize.txt"), "proguard-rules.pro")
        }
    }
}

