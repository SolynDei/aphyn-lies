import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

test("AndroidManifest.xml does not declare invalid android.content.FileProvider or missing AndroidX classes", () => {
    const manifest = fs.readFileSync("mobile/android/app/src/main/AndroidManifest.xml", "utf8");
    const gradle = fs.readFileSync("mobile/android/app/build.gradle", "utf8");
    assert.ok(
        !manifest.includes("android.content.FileProvider"),
        "android.content.FileProvider does not exist in the Android SDK and crashes before onCreate()"
    );
    const hasAndroidXDeps = /implementation\s+['"]androidx\./.test(gradle);
    if (!hasAndroidXDeps) {
        assert.ok(
            !manifest.includes("androidx."),
            "AndroidManifest.xml references androidx.* without AndroidX dependencies in build.gradle"
        );
    }
    assert.match(manifest, /android:exported="true"/, "MainActivity must declare android:exported='true' for Android 12+");
    assert.match(manifest, /android:name="\.MainActivity"/);
});

test("MainActivity.java uses short-edges cutout mode and matches offline origin", () => {
    const java = fs.readFileSync("mobile/android/app/src/main/java/com/solyndei/aphynlies/MainActivity.java", "utf8");
    assert.ok(java.includes("LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES"));
    assert.ok(java.includes("appassets.androidplatform.net"));
    assert.ok(!java.includes("FileProvider"));
});
