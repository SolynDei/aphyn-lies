package com.solyndei.aphynlies;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.res.AssetManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.Window;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;

import java.io.ByteArrayInputStream;
import java.io.File;
import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.Locale;
import java.util.Map;

public class MainActivity extends Activity {
    private static final String APP_VERSION = "5.0.0";
    private static final String VIRTUAL_HOST = "appassets.androidplatform.net";
    private static final String OFFLINE_URL = "https://" + VIRTUAL_HOST + "/index.html?native=android";
    private static final String PREFS = "aphyn_native_prefs";
    private static final String KEY_BETA = "beta_enabled";
    private static final String BETA_DENIED_MSG = "no se encontraron permisos para participar en la beta";

    private WebView webView;
    private SharedPreferences prefs;

    @SuppressLint({"SetJavaScriptEnabled", "AddJavascriptInterface"})
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        try { requestWindowFeature(Window.FEATURE_NO_TITLE); } catch (Exception ignored) {}
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
            try {
                WindowManager.LayoutParams lp = getWindow().getAttributes();
                lp.layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
                getWindow().setAttributes(lp);
            } catch (Throwable ignored) {}
        }
        prefs = getSharedPreferences(PREFS, MODE_PRIVATE);

        try {
            webView = new WebView(this);
        } catch (Throwable t) {
            Toast.makeText(this, "Android WebView no disponible.", Toast.LENGTH_LONG).show();
            finish();
            return;
        }
        setContentView(webView);
        // MUST run AFTER setContentView so DecorView / WindowInsetsController exist on Android 11–15!
        webView.post(this::enableImmersiveFullscreen);

        WebSettings s = webView.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setAllowFileAccess(true);
        s.setAllowContentAccess(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setCacheMode(WebSettings.LOAD_DEFAULT);
        s.setUseWideViewPort(true);
        s.setLoadWithOverviewMode(true);
        s.setUserAgentString(s.getUserAgentString() + " AphynLiesNative/" + APP_VERSION + " (Android)");

        webView.setBackgroundColor(0xFF0D1320);
        webView.setWebViewClient(new OfflineAssetWebViewClient());
        webView.setWebChromeClient(new WebChromeClient());
        webView.addJavascriptInterface(new AndroidBridge(), "AphynAndroid");

        loadTargetMode();
    }

    private File getBetaFolder() {
        File ext = getExternalFilesDir(null);
        if (ext == null) return null;
        File betaDir = new File(ext, "beta");
        File idx = new File(betaDir, "index.html");
        File mainJs = new File(betaDir, "js/main.js");
        if (idx.exists() && mainJs.exists()) return betaDir;
        return null;
    }

    private void loadTargetMode() {
        boolean beta = prefs.getBoolean(KEY_BETA, false);
        if (beta) {
            File dir = getBetaFolder();
            if (dir != null) {
                webView.loadUrl("file://" + dir.getAbsolutePath() + "/index.html?native=android&beta=1");
                return;
            }
            prefs.edit().putBoolean(KEY_BETA, false).apply();
            Toast.makeText(this, BETA_DENIED_MSG, Toast.LENGTH_LONG).show();
        }
        // 100% OFFLINE: served from bundled APK assets/www/ over secure HTTPS virtual origin!
        webView.loadUrl(OFFLINE_URL);
    }

    private void enableImmersiveFullscreen() {
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
                WindowInsetsController c = getWindow().getInsetsController();
                if (c != null) {
                    c.hide(WindowInsets.Type.statusBars() | WindowInsets.Type.navigationBars());
                    c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
                }
            } else {
                View decor = getWindow().getDecorView();
                if (decor != null) {
                    decor.setSystemUiVisibility(
                        View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                            | View.SYSTEM_UI_FLAG_FULLSCREEN
                            | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                            | View.SYSTEM_UI_FLAG_LAYOUT_STABLE
                            | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
                            | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                    );
                }
            }
        } catch (Throwable ignored) {}
    }

    private static String getMimeType(String path) {
        String p = path.toLowerCase(Locale.ROOT);
        if (p.endsWith(".html")) return "text/html";
        if (p.endsWith(".js") || p.endsWith(".mjs")) return "application/javascript";
        if (p.endsWith(".css")) return "text/css";
        if (p.endsWith(".json")) return "application/json";
        if (p.endsWith(".png")) return "image/png";
        if (p.endsWith(".jpg") || p.endsWith(".jpeg")) return "image/jpeg";
        if (p.endsWith(".svg")) return "image/svg+xml";
        if (p.endsWith(".ico")) return "image/x-icon";
        if (p.endsWith(".mp3")) return "audio/mpeg";
        if (p.endsWith(".wav")) return "audio/wav";
        if (p.endsWith(".woff2")) return "font/woff2";
        if (p.endsWith(".webp")) return "image/webp";
        return "application/octet-stream";
    }

    private class OfflineAssetWebViewClient extends WebViewClient {
        @Override
        public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
            Uri uri = request.getUrl();
            if (uri == null || !VIRTUAL_HOST.equalsIgnoreCase(uri.getHost())) {
                return super.shouldInterceptRequest(view, request);
            }
            String rawPath = uri.getPath();
            if (rawPath == null || rawPath.isEmpty() || "/".equals(rawPath)) {
                rawPath = "/index.html";
            }
            // Strip leading slashes and block path traversal
            String clean = rawPath.replaceAll("^/+", "");
            if (clean.contains("..")) {
                return new WebResourceResponse(
                    "text/plain", "UTF-8", 403, "Forbidden",
                    new HashMap<>(), new ByteArrayInputStream("Forbidden".getBytes(StandardCharsets.UTF_8))
                );
            }
            String assetPath = "www/" + clean;
            try {
                AssetManager am = getAssets();
                InputStream stream = am.open(assetPath);
                String mime = getMimeType(clean);
                String encoding = (mime.startsWith("text/") || mime.equals("application/javascript") || mime.equals("application/json") || mime.equals("image/svg+xml"))
                    ? "UTF-8"
                    : null;
                Map<String, String> headers = new HashMap<>();
                headers.put("Access-Control-Allow-Origin", "*");
                headers.put("Cache-Control", "no-store");
                return new WebResourceResponse(mime, encoding, 200, "OK", headers, stream);
            } catch (IOException e) {
                return new WebResourceResponse(
                    "text/plain", "UTF-8", 404, "Not Found",
                    new HashMap<>(), new ByteArrayInputStream(("Not found: " + clean).getBytes(StandardCharsets.UTF_8))
                );
            }
        }

        @Override
        public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
            Uri uri = request.getUrl();
            if (uri == null) return false;
            if (VIRTUAL_HOST.equalsIgnoreCase(uri.getHost()) || "file".equalsIgnoreCase(uri.getScheme())) {
                return false;
            }
            try {
                startActivity(new Intent(Intent.ACTION_VIEW, uri));
            } catch (Exception ignored) {}
            return true;
        }
    }

    private class AndroidBridge {
        @JavascriptInterface
        public String getVersion() { return APP_VERSION; }

        @JavascriptInterface
        public boolean isNative() { return true; }

        @JavascriptInterface
        public boolean getBetaMode() {
            return prefs.getBoolean(KEY_BETA, false) && getBetaFolder() != null;
        }

        @JavascriptInterface
        public String setBetaMode(boolean enabled) {
            if (enabled) {
                File dir = getBetaFolder();
                if (dir == null) {
                    return "{\"ok\":false,\"error\":\"" + BETA_DENIED_MSG + "\"}";
                }
                prefs.edit().putBoolean(KEY_BETA, true).apply();
                runOnUiThread(() -> loadTargetMode());
                return "{\"ok\":true}";
            }
            prefs.edit().putBoolean(KEY_BETA, false).apply();
            runOnUiThread(() -> loadTargetMode());
            return "{\"ok\":true}";
        }

        @JavascriptInterface
        public boolean downloadAndInstallUpdate(String apkUrl) {
            if (apkUrl == null || !apkUrl.startsWith("https://")) return false;
            // Opens official release URL in system browser so APK avoids risky REQUEST_INSTALL_PACKAGES flag!
            try {
                Intent i = new Intent(Intent.ACTION_VIEW, Uri.parse(apkUrl));
                i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                startActivity(i);
                return true;
            } catch (Exception e) {
                return false;
            }
        }
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) enableImmersiveFullscreen();
    }

    @Override
    public void onBackPressed() {
        if (webView != null && webView.canGoBack()) {
            webView.goBack();
        } else {
            super.onBackPressed();
        }
    }

    @Override
    protected void onDestroy() {
        if (webView != null) {
            try { webView.destroy(); } catch (Exception ignored) {}
        }
        super.onDestroy();
    }
}
