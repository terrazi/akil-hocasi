package com.dilprogrami.app;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.util.AtomicFile;
import android.util.Log;
import android.view.View;
import android.view.ViewGroup;
import android.view.ViewParent;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import java.io.ByteArrayInputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.OutputStream;
import java.util.HashMap;
import java.util.Map;

/**
 * Gürcüce ve İngilizce dil programı. Sayfa, resimler ve sesler paketin içindeki assets/program klasöründen verilir; internet izni yoktur.
 * Kayıtlar WebView deposunda (localStorage), bir kopyası da uygulamanın kendi dosyasında (kayit.json) durur.
 */
public class MainActivity extends Activity {
    private static final String TAG = "DilProgrami";
    private static final String KOK = "https://dil.yerel/";
    private static final int DOSYA_AC = 1;
    private static final int DOSYA_YAZ = 2;
    private static final long EKRAN_ACIK = 5 * 60000L;

    private final Handler el = new Handler(Looper.getMainLooper());
    private WebView web;
    private Pak pak;
    private AtomicFile kayit;
    private ValueCallback<Uri[]> secim;
    private volatile String yazilacak;
    private long sonKurulum;
    private int kurulum;
    private final Runnable ekranSonsun = new Runnable() {
        @Override
        public void run() {
            if (web != null) {
                web.setKeepScreenOn(false);
            }
        }
    };

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        kayit = new AtomicFile(new File(getFilesDir(), "kayit.json"));
        kur();
    }

    private void kur() {
        if ((getApplicationInfo().flags & android.content.pm.ApplicationInfo.FLAG_DEBUGGABLE) != 0) {
            WebView.setWebContentsDebuggingEnabled(true);   // yalnız deneme paketinde
        }
        web = new WebView(this);
        web.setBackgroundColor(0xFFF6F3EC);
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setTextZoom(100);
        s.setSupportZoom(false);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        web.setWebViewClient(new Istemci());
        web.setWebChromeClient(new WebChromeClient() {
            /** Yedekten yükle: dosya seçme penceresi */
            @Override
            public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> geri, FileChooserParams p) {
                if (secim != null) {
                    secim.onReceiveValue(null);
                }
                secim = geri;
                // türü .json diye sınırlamak bazı cihazlarda dosyayı gizliyor; doğruluğu sayfa denetler
                Intent i = new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*");
                try {
                    startActivityForResult(i, DOSYA_AC);
                } catch (ActivityNotFoundException e) {
                    secim = null;
                    return false;
                }
                return true;
            }
        });
        web.addJavascriptInterface(new Kopru(), "DilAndroid");
        setContentView(web);
        web.requestFocus();
        web.loadUrl(KOK + "index.html");
        onUserInteraction();
    }

    private void birak() {
        if (web != null) {
            ViewParent u = web.getParent();
            if (u instanceof ViewGroup) {
                ((ViewGroup) u).removeView(web);
            }
            web.destroy();
            web = null;
        }
    }

    private static String tur(String y) {
        return y.endsWith(".html") ? "text/html" : y.endsWith(".js") ? "text/javascript" : y.endsWith(".webp") ? "image/webp" : y.endsWith(".mp3") ? "audio/mpeg" : "application/octet-stream";
    }

    private final class Istemci extends WebViewClient {
        /** Bütün istekler paketten karşılanır (arka plan iş parçacığında çalışır). */
        @Override
        public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
            Uri u = r.getUrl();
            String s = u.getScheme();
            if ("data".equals(s) || "blob".equals(s)) {
                return null;
            }
            byte[] b = null;
            String y = u.getPath() == null ? "" : u.getPath().replaceFirst("^/", "");
            String t = tur(y);
            if ("dil.yerel".equals(u.getHost())) {
                try {
                    synchronized (MainActivity.this) {
                        if (pak == null) {
                            pak = new Pak(getAssets());
                        }
                    }
                    b = pak.al(y);
                    if (b != null) {
                        t = "audio/webm";
                    } else {
                        b = Pak.oku(getAssets().open("program/" + y));
                    }
                } catch (IOException e) {
                    b = null;
                }
            }
            Map<String, String> h = new HashMap<>();
            h.put("Cache-Control", "no-store");
            if (b == null) {
                return new WebResourceResponse("text/plain", "utf-8", 404, "Yok", h, new ByteArrayInputStream(new byte[0]));
            }
            h.put("Content-Length", String.valueOf(b.length));
            return new WebResourceResponse(t, t.startsWith("text/") ? "utf-8" : null, 200, "OK", h, new ByteArrayInputStream(b));
        }

        /** (API 24) */
        public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
            return !r.getUrl().toString().startsWith(KOK);
        }

        /** Bellek darlığında sistem sayfa sürecini kapatabilir: program kapanmasın, sayfa yeniden kurulsun. (API 26; eskisinde hiç çağrılmaz) */
        public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {
            long z = System.currentTimeMillis();
            kurulum = z - sonKurulum < 30000 ? kurulum + 1 : 1;
            sonKurulum = z;
            Log.w(TAG, "sayfa sureci sonlandi (cokme=" + (Build.VERSION.SDK_INT >= 26 && d != null && d.didCrash()) + ", tekrar=" + kurulum + ")");
            if (v != web || kurulum > 3) {
                return false;
            }
            birak();
            kur();
            return true;
        }
    }

    /** Sayfada window.DilAndroid (bkz. program/src/kabuk.js) */
    public final class Kopru {
        @JavascriptInterface
        public String oku() {
            try {
                return new String(kayit.readFully(), "UTF-8");
            } catch (IOException e) {
                return "";
            }
        }

        @JavascriptInterface
        public void kaydet(String m) {
            synchronized (kayit) {
                FileOutputStream f = null;
                try {
                    f = kayit.startWrite();
                    f.write(m.getBytes("UTF-8"));
                    kayit.finishWrite(f);
                } catch (IOException e) {
                    kayit.failWrite(f);
                }
            }
        }

        @JavascriptInterface
        public void dosya(final String ad, final String m) {
            el.post(new Runnable() {
                @Override
                public void run() {
                    yazilacak = m;
                    Intent i = new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("application/json").putExtra(Intent.EXTRA_TITLE, ad);
                    try {
                        startActivityForResult(i, DOSYA_YAZ);
                    } catch (ActivityNotFoundException e) {
                        bitti("hata");
                    }
                }
            });
        }
    }

    private void bitti(String d) {
        yazilacak = null;
        if (web != null) {
            web.evaluateJavascript("window.dilDosyaBitti&&dilDosyaBitti('" + d + "')", null);
        }
    }

    @Override
    protected void onActivityResult(int is, int sonuc, Intent v) {
        Uri u = sonuc == RESULT_OK && v != null ? v.getData() : null;
        if (is == DOSYA_AC && secim != null) {
            secim.onReceiveValue(u == null ? null : new Uri[]{u});
            secim = null;
        } else if (is == DOSYA_YAZ) {
            String m = yazilacak;
            if (u == null || m == null) {
                bitti("vazgec");
                return;
            }
            try {
                OutputStream o = getContentResolver().openOutputStream(u, "wt");
                if (o == null) {
                    throw new IOException("bos");
                }
                try {
                    o.write(m.getBytes("UTF-8"));
                } finally {
                    o.close();
                }
                bitti("tamam");
            } catch (IOException | RuntimeException e) {
                bitti("hata");
            }
        }
    }

    /** Geri düğmesi önce sayfaya sorulur; sayfa en üstteyse program arka plana alınır. */
    @Override
    public void onBackPressed() {
        if (web == null) {
            super.onBackPressed();
            return;
        }
        web.evaluateJavascript("(function(){try{return window.dilGeri?dilGeri():'cik'}catch(e){return 'cik'}})()", new ValueCallback<String>() {
            @Override
            public void onReceiveValue(String v) {
                if (v == null || v.contains("cik")) {
                    moveTaskToBack(true);
                }
            }
        });
    }

    /** Kullanılırken ekran kararmasın; beş dakika dokunulmazsa cihazın kendi süresi geçerli olsun. */
    @Override
    public void onUserInteraction() {
        super.onUserInteraction();
        el.removeCallbacks(ekranSonsun);
        if (web != null) {
            web.setKeepScreenOn(true);
            el.postDelayed(ekranSonsun, EKRAN_ACIK);
        }
    }

    @Override
    protected void onPause() {
        if (web != null) {
            web.evaluateJavascript("window.dilArkaPlan&&dilArkaPlan()", null);   // ses sussun, süre ve kayıtlar yazılsın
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
        el.removeCallbacks(ekranSonsun);
        birak();
        super.onDestroy();
    }
}
