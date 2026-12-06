// Sınav Değerlendirme — Android (Samsung) uygulaması.
// Telefon sürümünün sayfaları uygulamanın içindedir (assets/site) ve uygulamanın içinden sunulur; internet gerekmez.
// Sınav verisi uygulamanın kendi deposunda (telefonda) kalır.
package com.terrazi.sinavdegerlendirme;

import android.Manifest;
import android.app.Activity;
import android.content.ClipData;
import android.content.ContentValues;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.provider.MediaStore;
import android.util.Base64;
import android.util.Log;
import android.webkit.JavascriptInterface;
import android.webkit.PermissionRequest;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;

import androidx.core.content.FileProvider;
import androidx.webkit.WebViewAssetLoader;

import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.util.HashMap;
import java.util.Map;

public class MainActivity extends Activity {
    private static final String BASE = "https://appassets.androidplatform.net/site/";
    private static final int ISTEK_DOSYA = 11, ISTEK_CEKIM = 12, IZIN_CEKIM = 21, IZIN_CANLI = 22;
    private static final Map<String, String> TURLER = new HashMap<>();

    static {
        TURLER.put("html", "text/html");
        TURLER.put("js", "text/javascript");
        TURLER.put("mjs", "text/javascript");
        TURLER.put("css", "text/css");
        TURLER.put("json", "application/json");
        TURLER.put("wasm", "application/wasm");
        TURLER.put("svg", "image/svg+xml");
        TURLER.put("png", "image/png");
        TURLER.put("jpg", "image/jpeg");
        TURLER.put("zip", "application/zip");
        TURLER.put("whl", "application/zip");
        TURLER.put("webmanifest", "application/manifest+json");
    }

    private WebView web;
    private ValueCallback<Uri[]> dosyaYaniti;
    private Uri cekimAdresi;
    private PermissionRequest bekleyenIzin;
    private final Handler ana = new Handler(Looper.getMainLooper());
    private int sinamaDeneme = 0;

    /** Uygulamanın içindeki site dosyalarını doğru içerik türüyle sunar (.mjs ve .wasm için gerekli). */
    private final class SiteDosyalari implements WebViewAssetLoader.PathHandler {
        @Override
        public WebResourceResponse handle(String path) {
            try {
                if (path.isEmpty() || path.endsWith("/")) path += "index.html";
                InputStream in = getAssets().open("site/" + path);
                int i = path.lastIndexOf('.');
                String tur = TURLER.get(i < 0 ? "" : path.substring(i + 1).toLowerCase());
                boolean metin = tur != null && (tur.startsWith("text/") || tur.endsWith("json") || tur.endsWith("+xml"));
                return new WebResourceResponse(tur == null ? "application/octet-stream" : tur, metin ? "utf-8" : null, in);
            } catch (Exception e) {
                return new WebResourceResponse("text/plain", "utf-8", 404, "Yok", null, null);
            }
        }
    }

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        web = new WebView(this);
        setContentView(web);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setTextZoom(100);

        final WebViewAssetLoader loader = new WebViewAssetLoader.Builder().addPathHandler("/site/", new SiteDosyalari()).build();
        web.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                return loader.shouldInterceptRequest(request.getUrl());
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri u = request.getUrl();
                if (u.toString().startsWith(BASE) || "blob".equals(u.getScheme())) return false;
                try { startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (Exception e) { /* açacak uygulama yok */ }
                return true;                      // dış bağlantılar tarayıcıda açılır
            }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback, FileChooserParams params) {
                if (dosyaYaniti != null) dosyaYaniti.onReceiveValue(null);
                dosyaYaniti = callback;
                if (params.isCaptureEnabled()) {
                    if (checkSelfPermission(Manifest.permission.CAMERA) == PackageManager.PERMISSION_GRANTED) kameraAc();
                    else requestPermissions(new String[]{Manifest.permission.CAMERA}, IZIN_CEKIM);
                    return true;
                }
                try {
                    Intent sec = new Intent(Intent.ACTION_GET_CONTENT);
                    sec.addCategory(Intent.CATEGORY_OPENABLE);
                    sec.setType("*/*");
                    if (params.getMode() == FileChooserParams.MODE_OPEN_MULTIPLE) sec.putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true);
                    startActivityForResult(Intent.createChooser(sec, "Dosya seçin"), ISTEK_DOSYA);
                } catch (Exception e) {
                    dosyaYaniti = null;
                    callback.onReceiveValue(null);
                }
                return true;
            }

            @Override
            public void onPermissionRequest(PermissionRequest request) {      // canlı kamera (sayfanın kamera isteği)
                if (checkSelfPermission(Manifest.permission.CAMERA) == PackageManager.PERMISSION_GRANTED) {
                    request.grant(request.getResources());
                } else {
                    bekleyenIzin = request;
                    requestPermissions(new String[]{Manifest.permission.CAMERA}, IZIN_CANLI);
                }
            }
        });
        web.addJavascriptInterface(new Kopru(), "SDNative");
        if (state != null) web.restoreState(state);
        else web.loadUrl(BASE + "index.html");
        if (getIntent().getBooleanExtra("sdSelfTest", false)) ana.postDelayed(this::sinamaAdimi, 4000);
    }

    @Override
    protected void onSaveInstanceState(Bundle out) {
        super.onSaveInstanceState(out);
        web.saveState(out);
    }

    @Override
    public void onBackPressed() {
        moveTaskToBack(true);                     // geri tuşu uygulamayı kapatmaz, arka plana alır
    }

    // ------------------------------------------------------------ kamera ve dosya seçimi
    private void kameraAc() {
        try {
            File klasor = new File(getCacheDir(), "cekim");
            klasor.mkdirs();
            File dosya = new File(klasor, "kagit-" + System.currentTimeMillis() + ".jpg");
            cekimAdresi = FileProvider.getUriForFile(this, getPackageName() + ".dosya", dosya);
            Intent cek = new Intent(MediaStore.ACTION_IMAGE_CAPTURE);
            cek.putExtra(MediaStore.EXTRA_OUTPUT, cekimAdresi);
            cek.addFlags(Intent.FLAG_GRANT_WRITE_URI_PERMISSION | Intent.FLAG_GRANT_READ_URI_PERMISSION);
            startActivityForResult(cek, ISTEK_CEKIM);
        } catch (Exception e) {
            Toast.makeText(this, "Kamera açılamadı.", Toast.LENGTH_LONG).show();
            dosyaBitir(null);
        }
    }

    private void dosyaBitir(Uri[] sonuc) {
        if (dosyaYaniti != null) dosyaYaniti.onReceiveValue(sonuc);
        dosyaYaniti = null;
    }

    @Override
    public void onRequestPermissionsResult(int code, String[] permissions, int[] results) {
        boolean verildi = results.length > 0 && results[0] == PackageManager.PERMISSION_GRANTED;
        if (code == IZIN_CEKIM) {
            if (verildi) kameraAc();
            else {
                Toast.makeText(this, "Kamera izni verilmedi.", Toast.LENGTH_LONG).show();
                dosyaBitir(null);
            }
        } else if (code == IZIN_CANLI && bekleyenIzin != null) {
            if (verildi) bekleyenIzin.grant(bekleyenIzin.getResources());
            else bekleyenIzin.deny();
            bekleyenIzin = null;
        }
    }

    @Override
    protected void onActivityResult(int code, int result, Intent data) {
        if (code == ISTEK_CEKIM) {
            dosyaBitir(result == RESULT_OK && cekimAdresi != null ? new Uri[]{cekimAdresi} : null);
        } else if (code == ISTEK_DOSYA) {
            Uri[] sonuc = null;
            if (result == RESULT_OK && data != null) {
                ClipData cok = data.getClipData();
                if (cok != null && cok.getItemCount() > 0) {
                    sonuc = new Uri[cok.getItemCount()];
                    for (int i = 0; i < sonuc.length; i++) sonuc[i] = cok.getItemAt(i).getUri();
                } else if (data.getData() != null) {
                    sonuc = new Uri[]{data.getData()};
                }
            }
            dosyaBitir(sonuc);
        }
    }

    // ------------------------------------------------------------ sayfadan gelen dosyalar (Excel, PDF, yedek)
    private final class Kopru {
        private File yaz(String ad, String veri) throws Exception {
            File klasor = new File(getCacheDir(), "paylas");
            klasor.mkdirs();
            File dosya = new File(klasor, ad.replace('/', '-').replace('\\', '-'));
            try (FileOutputStream out = new FileOutputStream(dosya)) {
                out.write(Base64.decode(veri, Base64.DEFAULT));
            }
            return dosya;
        }

        @JavascriptInterface
        public void shareFile(String ad, String tur, String veri) {
            try {
                Uri adres = FileProvider.getUriForFile(MainActivity.this, getPackageName() + ".dosya", yaz(ad, veri));
                Intent gonder = new Intent(Intent.ACTION_SEND);
                gonder.setType(tur == null || tur.isEmpty() ? "application/octet-stream" : tur);
                gonder.putExtra(Intent.EXTRA_STREAM, adres);
                gonder.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                gonder.setClipData(ClipData.newRawUri(ad, adres));
                startActivity(Intent.createChooser(gonder, ad));
            } catch (Exception e) {
                bildir("Dosya paylaşılamadı.");
            }
        }

        @JavascriptInterface
        public void saveFile(String ad, String tur, String veri) {
            try {
                if (Build.VERSION.SDK_INT < Build.VERSION_CODES.Q) {       // eski Android: paylaşım penceresinden kaydedilir
                    shareFile(ad, tur, veri);
                    return;
                }
                ContentValues kayit = new ContentValues();
                kayit.put(MediaStore.Downloads.DISPLAY_NAME, ad.replace('/', '-'));
                kayit.put(MediaStore.Downloads.MIME_TYPE, tur == null || tur.isEmpty() ? "application/octet-stream" : tur);
                kayit.put(MediaStore.Downloads.RELATIVE_PATH, "Download/Sınav Değerlendirme");
                Uri hedef = getContentResolver().insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, kayit);
                try (OutputStream out = getContentResolver().openOutputStream(hedef)) {
                    out.write(Base64.decode(veri, Base64.DEFAULT));
                }
                bildir("İndirilenler / Sınav Değerlendirme klasörüne kaydedildi.");
            } catch (Exception e) {
                bildir("Dosya kaydedilemedi.");
            }
        }

        private void bildir(String metin) {
            ana.post(() -> Toast.makeText(MainActivity.this, metin, Toast.LENGTH_LONG).show());
        }
    }

    // ------------------------------------------------------------ derleme sonrası otomatik sınama
    // "am start ... --ez sdSelfTest true" ile başlatılınca: uygulama açılır, sınav tanımlar, form PDF'i üretir,
    // sonucu SDSINAMA etiketiyle günlüğe yazar.
    private void sinamaAdimi() {
        sinamaDeneme++;
        web.evaluateJavascript("(window.SD_BACKEND && document.querySelector('.home')) ? 'hazir' : (document.body ? document.body.innerText.slice(0, 300) : '')", (v) -> {
            if (v != null && v.contains("hazir")) {
                sinamaCalistir();
            } else if (sinamaDeneme > 80) {
                Log.i("SDSINAMA", "FAIL acilmadi: " + v);
            } else {
                ana.postDelayed(this::sinamaAdimi, 3000);
            }
        });
    }

    private void sinamaCalistir() {
        String js = "(async () => { try { const B = window.SD_BACKEND;"
                + "const made = await B.api('POST', '/api/exams', { info: { ders_kodu: 'SNM1', ders_adi: 'Sinama' }, n_questions: 20, booklets: 4 });"
                + "const pdf = await B.raw('/api/exams/' + made.id + '/form.pdf?kind=student');"
                + "const head = new Uint8Array(await pdf.blob.slice(0, 4).arrayBuffer());"
                + "await B.flush(); const list = await B.api('GET', '/api/exams');"
                + "window.SD_SINAMA = 'OK surum=' + B.info.version + ' python=' + B.info.python + ' pdf=' + pdf.blob.size + ' imza=' + Array.from(head).join('.') + ' sinav=' + list.exams.length + ' kitapcik=' + made.booklets;"
                + "} catch (e) { window.SD_SINAMA = 'FAIL ' + e.message; } })()";
        web.evaluateJavascript(js, null);
        ana.postDelayed(this::sinamaSonuc, 2000);
    }

    private void sinamaSonuc() {
        web.evaluateJavascript("window.SD_SINAMA || ''", (v) -> {
            if (v != null && v.length() > 4) Log.i("SDSINAMA", v);
            else if (++sinamaDeneme > 160) Log.i("SDSINAMA", "FAIL sonuc gelmedi");
            else ana.postDelayed(this::sinamaSonuc, 2000);
        });
    }
}
