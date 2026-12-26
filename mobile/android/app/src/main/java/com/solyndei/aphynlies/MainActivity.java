package com.solyndei.aphynlies;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.app.DownloadManager;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.SharedPreferences;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;

import java.io.File;

public class MainActivity extends Activity {
    private static final String APP_VERSION = "3.9.2";
    private static final String PAGES_URL = "https://solyndei.github.io/aphyn-lies/?native=android";
    private static final String PREFS = "aphyn_native_prefs";
    private static final String KEY_BETA = "beta_enabled";
    private static final String BETA_DENIED_MSG = "no se encontraron permisos para participar en la beta";

    private WebView webView;
    private SharedPreferences prefs;
    private long activeDownloadId = -1L;
    private BroadcastReceiver downloadReceiver;

    @SuppressLint({"SetJavaScriptEnabled", "AddJavascriptInterface"})
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        prefs = getSharedPreferences(PREFS, MODE_PRIVATE);
        enableImmersiveFullscreen();

        webView = new WebView(this);
        setContentView(webView);

        WebSettings s = webView.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setAllowFileAccess(true);
        s.setAllowFileAccessFromFileURLs(true);
        s.setAllowUniversalAccessFromFileURLs(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setCacheMode(WebSettings.LOAD_DEFAULT);
        s.setUserAgentString(s.getUserAgentString() + " AphynLiesNative/" + APP_VERSION + " (Android)");

        webView.setBackgroundColor(0xFF08090C);
        webView.setWebViewClient(new WebViewClient());
        webView.setWebChromeClient(new WebChromeClient());
        webView.addJavascriptInterface(new AndroidBridge(), "AphynAndroid");

        registerUpdateReceiver();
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
        webView.loadUrl(PAGES_URL);
    }

    private void enableImmersiveFullscreen() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            WindowInsetsController c = getWindow().getInsetsController();
            if (c != null) {
                c.hide(WindowInsets.Type.statusBars() | WindowInsets.Type.navigationBars());
                c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
            }
        } else {
            getWindow().getDecorView().setSystemUiVisibility(
                View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                    | View.SYSTEM_UI_FLAG_FULLSCREEN
                    | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                    | View.SYSTEM_UI_FLAG_LAYOUT_STABLE
                    | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
                    | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
            );
        }
    }

    private void registerUpdateReceiver() {
        downloadReceiver = new BroadcastReceiver() {
            @Override
            public void onReceive(Context context, Intent intent) {
                long id = intent.getLongExtra(DownloadManager.EXTRA_DOWNLOAD_ID, -1);
                if (id != activeDownloadId) return;
                DownloadManager dm = (DownloadManager) getSystemService(Context.DOWNLOAD_SERVICE);
                Uri uri = dm.getUriForDownloadedFile(id);
                if (uri != null) {
                    Intent install = new Intent(Intent.ACTION_VIEW);
                    install.setDataAndType(uri, "application/vnd.android.package-archive");
                    install.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_GRANT_READ_URI_PERMISSION);
                    try { startActivity(install); } catch (Exception ignored) {}
                }
            }
        };
        IntentFilter f = new IntentFilter(DownloadManager.ACTION_DOWNLOAD_COMPLETE);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            registerReceiver(downloadReceiver, f, Context.RECEIVER_EXPORTED);
        } else {
            registerReceiver(downloadReceiver, f);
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
            try {
                DownloadManager.Request req = new DownloadManager.Request(Uri.parse(apkUrl));
                req.setTitle("APHYN LIES Update");
                req.setDescription("Descargando nueva versión...");
                req.setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED);
                req.setDestinationInExternalFilesDir(MainActivity.this, Environment.DIRECTORY_DOWNLOADS, "APHYN-LIES-Update.apk");
                DownloadManager dm = (DownloadManager) getSystemService(Context.DOWNLOAD_SERVICE);
                activeDownloadId = dm.enqueue(req);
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
        if (downloadReceiver != null) {
            try { unregisterReceiver(downloadReceiver); } catch (Exception ignored) {}
        }
        if (webView != null) webView.destroy();
        super.onDestroy();
    }
}
