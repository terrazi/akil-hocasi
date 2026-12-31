"""Türkçe seslerin perde yükseltilince anlaşılırlığı: üret -> incelt -> başka bir modelle yazıya çevir -> karşılaştır."""
import sys
import time
import numpy as np
import sherpa_onnx
from ortak import M, ses_motoru, kopek_sesi, temel_frekans, sozcuk_hatasi

CUMLE = [
    "Merhaba, ben geldim! Bugün nasılsın?",
    "Tamam, hemen sağa dönüyorum.",
    "Günaydın Ayşe, seni gördüğüme çok sevindim.",
    "Bahçede küçük bir kedi var, yanına gidiyorum.",
    "Şarjım azalıyor, biraz dinlenmem gerekiyor.",
    "Kapının önünde bir hareket gördüm, bakmaya gidiyorum.",
    "Üzgünüm, bunu anlayamadım. Tekrar söyler misin?",
    "Yağmur yağıyor, bugün dışarı çıkmayalım.",
    "Hoş geldin! Seni çok özledim.",
    "Işığı açtım, artık her yeri görebiliyorum.",
    "Öğrendim, bundan sonra böyle yapacağım.",
    "Çocuklar okuldan geldi mi?",
    "Akşam yemeğinde ne var acaba?",
    "İyi geceler, yarın sabah görüşürüz.",
    "Biraz geri çekiliyorum, önümde bir engel var.",
    "Şimdi sola dönüp mutfağa doğru gidiyorum.",
]
PERDE = [float(x) for x in sys.argv[2].split(",")] if len(sys.argv) > 2 else [1.0, 1.3, 1.45, 1.6, 1.8, 2.0]
SESLER = sys.argv[1].split(",") if len(sys.argv) > 1 else ["dfki", "fahrettin", "fettah"]

w = f"{M}/whisper-small"
tani = sherpa_onnx.OfflineRecognizer.from_whisper(encoder=f"{w}/small-encoder.int8.onnx", decoder=f"{w}/small-decoder.int8.onnx", tokens=f"{w}/small-tokens.txt", language="tr", task="transcribe", num_threads=4)

print("ses\tperde\tF0 Hz\tsözcük hatası\türetim/süre\törnek yanlış")
for ad in SESLER:
    tts = ses_motoru(ad, f"tr_TR-{ad}-medium.onnx")
    for p in PERDE:
        hata = toplam = 0
        f0, oran, yanlis = [], [], ""
        for c in CUMLE:
            pcm, hz, uretim = kopek_sesi(tts, c, 1.0, p)
            f0.append(temel_frekans(pcm, hz))
            oran.append(uretim / (len(pcm) / hz))
            s = tani.create_stream()
            # sona 0,8 sn sessizlik: yazıya çeviren model son sözcüğü yutmasın (ölçümün kusuru, sesin değil)
            s.accept_waveform(hz, np.concatenate([pcm.astype(np.float32) / 32768.0, np.zeros(int(hz * 0.8), dtype=np.float32)]))
            tani.decode_stream(s)
            h, n = sozcuk_hatasi(c, s.result.text)
            hata += h
            toplam += n
            if h:
                yanlis += " | " + s.result.text.strip()
        print(f"{ad}\t{p:.2f}\t{np.median(f0):.0f}\t{hata}/{toplam}\t{np.mean(oran):.2f}\t{yanlis}", flush=True)
