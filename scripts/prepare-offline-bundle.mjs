// Builds clean offline playable web bundles for native shells (Android APK & Windows EXE).
// Copies ONLY runtime files (excludes trailer/, .env, docs, tests/, raw drafts & fish_audio_test.mp3).
// Usage: node scripts/prepare-offline-bundle.mjs [--target all|android|desktop]

import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(".");
const args = process.argv.slice(2);
const tIdx = args.indexOf("--target");
const target = (tIdx >= 0 ? args[tIdx + 1] : "all").toLowerCase();

const DESTS = [];
if (target === "all" || target === "android") {
    DESTS.push(path.join(ROOT, "mobile", "android", "app", "src", "main", "assets", "www"));
}
if (target === "all" || target === "desktop") {
    DESTS.push(path.join(ROOT, "desktop", "www"));
}
if (!DESTS.length) {
    console.error("Invalid --target. Use: all | android | desktop");
    process.exit(1);
}

const SKIP_NAMES = new Set(["fish_audio_test.mp3", ".DS_Store", "Thumbs.db"]);
const SKIP_EXTS = new Set([".tmp", ".bak", ".md"]);

function copyDir(src, dst) {
    fs.mkdirSync(dst, { recursive: true });
    let count = 0;
    let bytes = 0;
    for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
        if (SKIP_NAMES.has(entry.name)) continue;
        if (entry.name.includes(".tmp.")) continue;
        const srcPath = path.join(src, entry.name);
        const dstPath = path.join(dst, entry.name);
        if (entry.isDirectory()) {
            const sub = copyDir(srcPath, dstPath);
            count += sub.count;
            bytes += sub.bytes;
        } else {
            const ext = path.extname(entry.name).toLowerCase();
            if (SKIP_EXTS.has(ext)) continue;
            fs.copyFileSync(srcPath, dstPath);
            count += 1;
            bytes += fs.statSync(dstPath).size;
        }
    }
    return { count, bytes };
}

const ROOT_FILES = ["index.html", "version.json"];
const ROOT_DIRS = ["css", "js", "assets"];

for (const dest of DESTS) {
    fs.rmSync(dest, { recursive: true, force: true });
    fs.mkdirSync(dest, { recursive: true });

    let totalFiles = 0;
    let totalBytes = 0;
    for (const file of ROOT_FILES) {
        const src = path.join(ROOT, file);
        if (!fs.existsSync(src)) continue;
        fs.copyFileSync(src, path.join(dest, file));
        totalFiles += 1;
        totalBytes += fs.statSync(src).size;
    }
    for (const dir of ROOT_DIRS) {
        const src = path.join(ROOT, dir);
        if (!fs.existsSync(src)) continue;
        const sub = copyDir(src, path.join(dest, dir));
        totalFiles += sub.count;
        totalBytes += sub.bytes;
    }

    const mb = (totalBytes / (1024 * 1024)).toFixed(2);
    console.log(`OFFLINE BUNDLE READY -> ${path.relative(ROOT, dest)} (${totalFiles} files, ${mb} MB)`);
    if (totalBytes < 5 * 1024 * 1024) {
        console.error(`ERROR: Bundle at ${dest} is unexpectedly small (${mb} MB)!`);
        process.exit(1);
    }
}
