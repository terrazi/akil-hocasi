package com.zekaatolyesi.bilsem;

import android.app.Activity;
import android.os.Bundle;
import android.view.View;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import java.io.IOException;
import java.io.InputStream;

/**
 * Zeka Atölyesi: uygulamanın tamamı paketin içindeki assets/index.html dosyasından açılır.
 * İnternet izni yoktur; hesaplar ve sonuçlar uygulamanın kendi deposunda (localStorage) tutulur.
 */
public class MainActivity extends Activity {
    private WebView web;
    private TtsBridge tts;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        web = new WebView(this);
        web.setKeepScreenOn(true);
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setTextZoom(100);
        s.setSupportZoom(false);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);

        web.setWebViewClient(new WebViewClient());
        web.setWebChromeClient(new WebChromeClient());

        tts = new TtsBridge(this, web);
        web.addJavascriptInterface(tts, "ZaTTS");

        setContentView(web);
        web.loadUrl("file:///android_asset/" + startPage());
    }

    /** Uygulama dosyası (index.html) pakete sonradan eklenir; yoksa kabuğun kendi deneme sayfası açılır. */
    private String startPage() {
        try {
            InputStream in = getAssets().open("index.html");
            in.close();
            return "index.html";
        } catch (IOException e) {
            return "selftest.html";
        }
    }

    /** Geri tuşu önce sayfaya sorulur (pencereyi kapat, sınavdan çık...); sayfa "exit" derse uygulama arka plana alınır. */
    @Override
    public void onBackPressed() {
        if (web == null) {
            super.onBackPressed();
            return;
        }
        web.evaluateJavascript(
                "(function(){try{return window.zaBack?window.zaBack():'exit';}catch(e){return 'exit';}})()",
                new ValueCallback<String>() {
                    @Override
                    public void onReceiveValue(String v) {
                        if (v == null || v.contains("exit")) {
                            moveTaskToBack(true);
                        }
                    }
                });
    }

    @Override
    protected void onPause() {
        if (web != null) {
            web.onPause();
        }
        super.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (web != null) {
            web.onResume();
        }
    }

    @Override
    protected void onDestroy() {
        if (tts != null) {
            tts.shutdown();
        }
        if (web != null) {
            web.destroy();
            web = null;
        }
        super.onDestroy();
    }
}
