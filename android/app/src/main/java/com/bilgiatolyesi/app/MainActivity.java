package com.bilgiatolyesi.app;

import android.app.Activity;
import android.os.Build;
import android.os.Bundle;
import android.util.Log;
import android.view.View;
import android.view.ViewGroup;
import android.view.ViewParent;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

/**
 * Bilgi Atölyesi: uygulamanın tamamı paketin içindeki assets/index.html dosyasından açılır.
 * İnternet izni yoktur; hesaplar, ilerleme kayıtları ve yönetici şifresinin özeti uygulamanın kendi deposunda (localStorage) tutulur.
 */
public class MainActivity extends Activity {
    private static final String TAG = "BilgiAtolyesi";
    private static final String PAGE = "file:///android_asset/index.html";
    private WebView web;
    private TtsBridge tts;
    private long lastRebuild;
    private int rebuilds;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        buildWeb();
    }

    private void buildWeb() {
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

        web.setWebViewClient(new WebViewClient() {
            /**
             * Sistem bellek darlığında sayfanın içerik sürecini sonlandırabilir. Varsayılan davranış uygulamayı
             * kapatmaktır; burada sayfa yeniden kurulur. Kayıtlar depoda durduğu için kaybolmaz.
             */
            @Override
            public boolean onRenderProcessGone(WebView view, RenderProcessGoneDetail detail) {
                boolean crashed = Build.VERSION.SDK_INT >= 26 && detail != null && detail.didCrash();
                long now = System.currentTimeMillis();
                rebuilds = now - lastRebuild < 30000 ? rebuilds + 1 : 1;
                lastRebuild = now;
                Log.w(TAG, "WebView icerik sureci sonlandi (cokme=" + crashed + ", tekrar=" + rebuilds + ")");
                if (view != web || rebuilds > 3) {
                    return false;
                }
                dropWeb();
                buildWeb();
                return true;
            }
        });
        web.setWebChromeClient(new WebChromeClient());

        tts = new TtsBridge(this, web);
        web.addJavascriptInterface(tts, "BaTTS");

        setContentView(web);
        web.requestFocus();
        web.loadUrl(PAGE);
    }

    private void dropWeb() {
        if (tts != null) {
            tts.shutdown();
            tts = null;
        }
        if (web != null) {
            ViewParent parent = web.getParent();
            if (parent instanceof ViewGroup) {
                ((ViewGroup) parent).removeView(web);
            }
            web.destroy();
            web = null;
        }
    }

    /** Geri tuşu önce sayfaya sorulur (pencereyi kapat, konudan çık...); sayfa "exit" derse uygulama arka plana alınır. */
    @Override
    public void onBackPressed() {
        if (web == null) {
            super.onBackPressed();
            return;
        }
        web.evaluateJavascript(
                "(function(){try{return window.baGeri?window.baGeri():'exit';}catch(e){return 'exit';}})()",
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
            try {
                // Uygulama arka plana geçerken ders ve ses duraklasın: konuşma motoru arka planda sürmesin, dönüşte ses–ekran kaymasın
                web.evaluateJavascript("(function(){try{if(window.baArkaPlan){window.baArkaPlan();}}catch(e){}})()", null);
            } catch (Throwable ignored) {
                // sayfa hazır değilse sessiz geç
            }
            web.onPause();
        }
        if (tts != null) {
            tts.stop();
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
        dropWeb();
        super.onDestroy();
    }
}
