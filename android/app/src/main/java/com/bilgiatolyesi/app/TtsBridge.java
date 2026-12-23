package com.bilgiatolyesi.app;

import android.app.Activity;
import android.content.Intent;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.speech.tts.Voice;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;

import org.json.JSONArray;
import org.json.JSONObject;

import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;

/**
 * Sayfadaki sesli anlatımı cihazın kendi seslendirme motoruna (TextToSpeech) bağlar.
 * Sayfa tarafında window.BaTTS olarak görünür: voices(), speak(metin, ses, hız, ton, kimlik), stop();
 * ayrıca başka dilde okumak için langVoices(dil) ve speakLang(metin, dil, hız, ton, kimlik) (sözlüklerde İngilizce,
 * Kur'an dersinde Arapça okunuşu için). Dil değiştikten sonraki Türkçe cümlede ses yeniden kurulur.
 * Motor hazır olunca sayfada window.__ttsReady(), bir cümle bitince window.__ttsBitti(kimlik) çağrılır.
 * Her karakter kendi sesini (cihazdaki Türkçe seslerden biri), tonunu ve hızını gönderir.
 */
public class TtsBridge implements TextToSpeech.OnInitListener {
    private final Activity act;
    private final WebView web;
    private TextToSpeech tts;
    private volatile boolean ready;
    private String currentVoice = "\u0000";

    TtsBridge(Activity activity, WebView webView) {
        act = activity;
        web = webView;
        try {
            tts = new TextToSpeech(activity.getApplicationContext(), this);
        } catch (Throwable t) {
            tts = null;
        }
    }

    private void callPage(final String js) {
        act.runOnUiThread(new Runnable() {
            @Override
            public void run() {
                try {
                    web.evaluateJavascript(js, null);
                } catch (Throwable ignored) {
                    // sayfa kapanmışsa sessiz geç
                }
            }
        });
    }

    private void started(String id) {
        if (id != null && id.matches("\\d{1,12}")) {
            callPage("window.__ttsBasla&&window.__ttsBasla('" + id + "')");
        }
    }

    private void finished(String id) {
        if (id != null && id.matches("\\d{1,12}")) {
            callPage("window.__ttsBitti&&window.__ttsBitti('" + id + "')");
        }
    }

    @Override
    public void onInit(int status) {
        ready = status == TextToSpeech.SUCCESS && tts != null;
        if (ready) {
            try {
                tts.setLanguage(new Locale("tr", "TR"));
            } catch (Throwable ignored) {
                // Türkçe ses yoksa cihazın varsayılan sesi kalır
            }
            try {
                tts.setOnUtteranceProgressListener(new UtteranceProgressListener() {
                    @Override
                    public void onStart(String utteranceId) {
                        started(utteranceId);   // sayfa karakterin ağzını ses başlayınca oynatır
                    }

                    @Override
                    public void onDone(String utteranceId) {
                        finished(utteranceId);
                    }

                    @Override
                    public void onError(String utteranceId) {
                        finished(utteranceId);
                    }

                    @Override
                    public void onError(String utteranceId, int errorCode) {
                        finished(utteranceId);
                    }
                });
            } catch (Throwable ignored) {
                // dinleyici kurulamazsa sayfa süreyi kendisi tahmin eder
            }
        }
        callPage("window.__ttsReady&&window.__ttsReady()");
    }

    /** Cihazda yüklü, internetsiz çalışan Türkçe sesler: [{name}] (ada göre sıralı) */
    @JavascriptInterface
    public String voices() {
        JSONArray out = new JSONArray();
        if (!ready) {
            return out.toString();
        }
        try {
            Set<Voice> all = tts.getVoices();
            if (all == null) {
                return out.toString();
            }
            List<String> names = new ArrayList<>();
            Map<String, Voice> byName = new HashMap<>();
            for (Voice v : all) {
                Locale l = v.getLocale();
                if (l == null || !"tr".equalsIgnoreCase(l.getLanguage())) {
                    continue;
                }
                Set<String> f = v.getFeatures();
                if (f != null && f.contains(TextToSpeech.Engine.KEY_FEATURE_NOT_INSTALLED)) {
                    continue;
                }
                if (v.isNetworkConnectionRequired()) {
                    continue;
                }
                names.add(v.getName());
                byName.put(v.getName(), v);
            }
            Collections.sort(names);
            for (String n : names) {
                JSONObject o = new JSONObject();
                o.put("name", n);
                out.put(o);
            }
        } catch (Throwable ignored) {
            // ses listesi alınamazsa boş liste döner
        }
        return out.toString();
    }

    /** Dil kodu eşleşmesi: motorlar aynı dili "ar" ya da "ara" diye bildirebiliyor (ISO 639-1 / 639-2). */
    private static boolean dilEsit(Locale l, String istenen) {
        if (l == null || istenen == null) {
            return false;
        }
        String a = istenen.toLowerCase(Locale.ROOT);
        String b = l.getLanguage() == null ? "" : l.getLanguage().toLowerCase(Locale.ROOT);
        if (a.equals(b)) {
            return true;
        }
        String c = "";
        try {
            c = l.getISO3Language().toLowerCase(Locale.ROOT);
        } catch (Throwable ignored) {
            // bazı yerel kodların ISO3 karşılığı yok
        }
        if (a.equals(c)) {
            return true;
        }
        // "ar" ile "ara", "tr" ile "tur" gibi: biri ötekinin başlangıcı ve ikisi de en az iki harf
        return a.length() >= 2 && b.length() >= 2 && (b.startsWith(a) || a.startsWith(b));
    }

    /** Verilen dilde cihazda kurulu, internetsiz çalışan sesler (en uygunu başta). */
    private List<Voice> dilSesleri(String lang) {
        List<Voice> uygun = new ArrayList<>();
        if (!ready || lang == null || lang.length() == 0) {
            return uygun;
        }
        try {
            Set<Voice> all = tts.getVoices();
            if (all == null) {
                return uygun;
            }
            for (Voice v : all) {
                if (!dilEsit(v.getLocale(), lang)) {
                    continue;
                }
                Set<String> f = v.getFeatures();
                if (f != null && f.contains(TextToSpeech.Engine.KEY_FEATURE_NOT_INSTALLED)) {
                    continue;
                }
                if (v.isNetworkConnectionRequired()) {
                    continue;
                }
                uygun.add(v);
            }
            Collections.sort(uygun, new Comparator<Voice>() {
                @Override
                public int compare(Voice x, Voice y) {
                    int q = y.getQuality() - x.getQuality();       // önce kaliteli ses
                    return q != 0 ? q : x.getName().compareTo(y.getName());
                }
            });
        } catch (Throwable ignored) {
            // liste alınamazsa boş döner
        }
        return uygun;
    }

    /** Verilen dilde cihazda yüklü, internetsiz çalışan ses var mı: ses adları listesi */
    @JavascriptInterface
    public String langVoices(String lang) {
        JSONArray out = new JSONArray();
        try {
            for (Voice v : dilSesleri(lang)) {
                JSONObject o = new JSONObject();
                o.put("name", v.getName());
                out.put(o);
            }
        } catch (Throwable ignored) {
            // liste alınamazsa boş döner
        }
        // Bazı motorlar ses listesi bildirmez ama dili okuyabilir: dil kurulu görünüyorsa tek bir varsayılan ses sayılır
        try {
            if (out.length() == 0 && ready && tts != null && lang != null && lang.length() > 0) {
                int d = tts.isLanguageAvailable(new Locale(lang));
                if (d == TextToSpeech.LANG_AVAILABLE || d == TextToSpeech.LANG_COUNTRY_AVAILABLE || d == TextToSpeech.LANG_COUNTRY_VAR_AVAILABLE) {
                    JSONObject o = new JSONObject();
                    o.put("name", lang + "-varsayilan");
                    out.put(o);
                }
            }
        } catch (Throwable ignored) {
            // dil sorgulanamazsa liste boş kalır
        }
        return out.toString();
    }

    /** Metni verilen dilde okur (örnek: "en" İngilizce). Dil yoksa okumaz, sayfa yazıyı kendi gösterir. */
    @JavascriptInterface
    public void speakLang(String text, String lang, String rate, String pitch, String id) {
        if (!ready || text == null || text.length() == 0 || lang == null || lang.length() == 0) {
            finished(id);
            return;
        }
        try {
            tts.setSpeechRate(number(rate, 1f, 0.5f, 1.6f));
            tts.setPitch(number(pitch, 1f, 0.5f, 2f));
            currentVoice = "\u0000";   // sonraki Türkçe cümlede ses yeniden kurulsun
            List<Voice> bulunan = dilSesleri(lang);
            if (!bulunan.isEmpty()) {
                tts.setVoice(bulunan.get(0));          // sesi doğrudan kur: setLanguage bazı motorlarda Arapçayı bulamıyor
            } else {
                int d = tts.setLanguage(new Locale(lang));
                if (d == TextToSpeech.LANG_MISSING_DATA || d == TextToSpeech.LANG_NOT_SUPPORTED) {
                    tts.setLanguage(new Locale("tr", "TR"));
                    finished(id);
                    return;
                }
            }
            String uid = id != null && id.matches("\\d{1,12}") ? id : "0";
            if (tts.speak(text, TextToSpeech.QUEUE_FLUSH, null, uid) != TextToSpeech.SUCCESS) {
                finished(uid);
            }
        } catch (Throwable ignored) {
            finished(id);
        }
    }

    private static float number(String s, float fallback, float lo, float hi) {
        float v = fallback;
        try {
            v = Float.parseFloat(s);
        } catch (Throwable ignored) {
            // okunamazsa varsayılan
        }
        if (Float.isNaN(v)) {
            v = fallback;
        }
        return Math.max(lo, Math.min(hi, v));
    }

    @JavascriptInterface
    public void speak(String text, String voice, String rate, String pitch, String id) {
        if (!ready || text == null || text.length() == 0) {
            finished(id);
            return;
        }
        try {
            tts.setSpeechRate(number(rate, 1f, 0.5f, 1.6f));
            tts.setPitch(number(pitch, 1f, 0.5f, 2f));
            String want = voice == null ? "" : voice;
            if (!want.equals(currentVoice)) {
                boolean set = false;
                if (want.length() > 0) {
                    Set<Voice> all = tts.getVoices();
                    if (all != null) {
                        for (Voice v : all) {
                            if (want.equals(v.getName())) {
                                tts.setVoice(v);
                                set = true;
                                break;
                            }
                        }
                    }
                }
                if (!set) {
                    tts.setLanguage(new Locale("tr", "TR"));
                }
                currentVoice = want;
            }
            String uid = id != null && id.matches("\\d{1,12}") ? id : "0";
            if (tts.speak(text, TextToSpeech.QUEUE_FLUSH, null, uid) != TextToSpeech.SUCCESS) {
                finished(uid);
            }
        } catch (Throwable ignored) {
            // seslendirme hatası dersi durdurmaz
            finished(id);
        }
    }

    /** Cihazın seslendirme (TTS) ayarlarını açar: yönetici buradan Arapça dilini kurabilir. */
    @JavascriptInterface
    public boolean openTtsSettings() {
        try {
            Intent i = new Intent("com.android.settings.TTS_SETTINGS");
            i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            act.startActivity(i);
            return true;
        } catch (Throwable ignored) {
            try {
                Intent i = new Intent(android.provider.Settings.ACTION_ACCESSIBILITY_SETTINGS);
                i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                act.startActivity(i);
                return true;
            } catch (Throwable ignored2) {
                return false;
            }
        }
    }

    /** Eksik dil verisini kurma ekranını açar (motorun kendi indirme ekranı). */
    @JavascriptInterface
    public boolean installVoiceData() {
        try {
            Intent i = new Intent(TextToSpeech.Engine.ACTION_INSTALL_TTS_DATA);
            i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            act.startActivity(i);
            return true;
        } catch (Throwable ignored) {
            return false;
        }
    }

    @JavascriptInterface
    public void stop() {
        try {
            if (tts != null) {
                tts.stop();
            }
        } catch (Throwable ignored) {
            // yoksay
        }
    }

    void shutdown() {
        try {
            if (tts != null) {
                tts.stop();
                tts.shutdown();
            }
        } catch (Throwable ignored) {
            // yoksay
        }
        ready = false;
    }
}
