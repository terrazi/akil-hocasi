package com.zekaatolyesi.bilsem;

import android.app.Activity;
import android.speech.tts.TextToSpeech;
import android.speech.tts.Voice;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;

import org.json.JSONArray;
import org.json.JSONObject;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Locale;
import java.util.Set;

/**
 * Sayfadaki sesli okumayı cihazın kendi seslendirme motoruna (TextToSpeech) bağlar.
 * Sayfa tarafında window.ZaTTS olarak görünür: voices(), speak(metin, ses, hız), stop().
 */
public class TtsBridge implements TextToSpeech.OnInitListener {
    private final Activity act;
    private final WebView web;
    private TextToSpeech tts;
    private volatile boolean ready;
    private String currentVoice = "\u0000";
    private int seq;

    TtsBridge(Activity activity, WebView webView) {
        act = activity;
        web = webView;
        try {
            tts = new TextToSpeech(activity.getApplicationContext(), this);
        } catch (Throwable t) {
            tts = null;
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
        }
        act.runOnUiThread(new Runnable() {
            @Override
            public void run() {
                try {
                    web.evaluateJavascript("window.__ttsReady&&window.__ttsReady()", null);
                } catch (Throwable ignored) {
                    // sayfa henüz hazır değilse sessiz geç
                }
            }
        });
    }

    /** Cihazda yüklü Türkçe sesler: [{name, lang}] */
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
            java.util.Map<String, Voice> byName = new java.util.HashMap<>();
            for (Voice v : all) {
                Locale l = v.getLocale();
                if (l == null || !"tr".equalsIgnoreCase(l.getLanguage())) {
                    continue;
                }
                Set<String> f = v.getFeatures();
                if (f != null && f.contains(TextToSpeech.Engine.KEY_FEATURE_NOT_INSTALLED)) {
                    continue;
                }
                names.add(v.getName());
                byName.put(v.getName(), v);
            }
            Collections.sort(names);
            for (String n : names) {
                Voice v = byName.get(n);
                JSONObject o = new JSONObject();
                o.put("name", n);
                o.put("lang", v.getLocale().toLanguageTag() + (v.isNetworkConnectionRequired() ? ", internet gerekir" : ""));
                out.put(o);
            }
        } catch (Throwable ignored) {
            // ses listesi alınamazsa boş liste döner
        }
        return out.toString();
    }

    @JavascriptInterface
    public void speak(String text, String voice, String rate) {
        if (!ready || text == null || text.length() == 0) {
            return;
        }
        try {
            float r = 1f;
            try {
                r = Float.parseFloat(rate);
            } catch (Throwable ignored) {
                // hız okunamazsa normal hız
            }
            tts.setSpeechRate(Math.max(0.5f, Math.min(1.5f, r)));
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
            tts.speak(text, TextToSpeech.QUEUE_ADD, null, "za" + (seq++));
        } catch (Throwable ignored) {
            // seslendirme hatası sınavı durdurmaz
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
