const fs = require("fs");
const p = "android/app/build.gradle";
let g = fs.readFileSync(p, "utf8");
g = g.replace(/versionCode\s+\d+/, "versionCode 3");
g = g.replace(/versionName\s+"[^"]+"/, 'versionName "1.1"');
const signCfg = `signingConfigs {
        release {
            storeFile file("release.jks")
            storePassword System.getenv("KEYSTORE_PASSWORD")
            keyAlias System.getenv("KEY_ALIAS")
            keyPassword System.getenv("KEY_PASSWORD")
        }
    }
    buildTypes {`;
g = g.replace("buildTypes {", signCfg);
g = g.replace(/(buildTypes\s*\{[\s\S]*?release\s*\{)/, "$1\n            signingConfig signingConfigs.release");
fs.writeFileSync(p, g);
console.log("Gradle release signing configured!");
