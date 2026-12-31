#!/usr/bin/env python3
"""Telefon yerine geçen uyum sınaması: benzetimi başlatır, telefonun yapacağı her şeyi
gerçek ağ kapıları üzerinden dener (keşif, komut, mikrofon, hoparlör, kamera, ayarlar)."""
import io, json, math, os, socket, struct, subprocess, sys, time, urllib.request, wave

KOK = os.path.dirname(os.path.abspath(__file__))
GOVDE, GOZ, AKIS = 18080, 18081, 18082
hata = adet = 0

def bekle(kosul, ne):
    global hata, adet
    adet += 1
    if not kosul:
        hata += 1
        print("  HATA:", ne)

def al(kapi, yol, ham=False, sure=3):
    with urllib.request.urlopen(f"http://127.0.0.1:{kapi}{yol}", timeout=sure) as r:
        v = r.read()
    return v if ham else json.loads(v)

def al_hatali(kapi, yol):
    try:
        return 200, al(kapi, yol)
    except urllib.error.HTTPError as e:
        return e.code, json.loads(e.read())

def komut(metin):
    s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    s.sendto(metin.encode(), ("127.0.0.1", 5001))
    return s

for f in ("/tmp/benzetim-govde-ayar.txt", "/tmp/benzetim-goz-ayar.txt"):
    if os.path.exists(f):
        os.remove(f)
duyuru = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
duyuru.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
duyuru.bind(("", 5000))
duyuru.settimeout(4)
b = subprocess.Popen([sys.argv[1], "--govde", str(GOVDE), "--goz", str(GOZ), "--akis", str(AKIS), "--kareler", os.path.join(KOK, "kareler")],
                     stdout=subprocess.PIPE, text=True)
try:
    print(" ", b.stdout.readline().strip())

    print("1. Keşif (duyuru yayını)")
    gorulen = {}
    t0 = time.time()
    while len(gorulen) < 2 and time.time() - t0 < 5:
        try:
            m = duyuru.recv(200).decode().split()
        except socket.timeout:
            break
        if m[0] == "KOPEK1":
            gorulen[m[1]] = m[2]
    bekle(gorulen.get("govde") == f"127.0.0.1:{GOVDE}" and gorulen.get("goz") == f"127.0.0.1:{GOZ}", f"duyuru: {gorulen}")

    print("2. Durum ve hızlı komut kapısı")
    d = al(GOVDE, "/api/durum")
    bekle(d["tamam"] and d["surum"] == "1.0.0" and d["goz"]["ip"] == f"127.0.0.1:{GOZ}", "durum alanları")
    bekle(all(k in d for k in ("motor", "servo", "ses", "mik", "isik", "don", "ag", "sistem")), "durum bölümleri")
    time.sleep(2.5)
    komut("/api/sur?sol=60&sag=60&ms=800")
    time.sleep(0.35)
    h = al(GOVDE, "/benzetim/durum")
    bekle(h["motor"][0] > 150 and h["motor"][1] > 150, f"sürüş başladı: {h['motor']}")
    time.sleep(0.9)
    bekle(al(GOVDE, "/benzetim/durum")["motor"] == [0, 0], "süre dolunca durdu")
    s = komut("/api/don?derece=90&y=1")
    s.settimeout(1)
    bekle(json.loads(s.recv(500))["ms"] == 450, "UDP komutuna cevap")
    time.sleep(0.7)
    # telefon 250 ms'de bir komut yenilerken kesintisiz sürüş, bırakınca durma
    for i in range(8):
        komut("/api/sur?sol=40&sag=-40&ms=500")
        time.sleep(0.25)
        if i == 5:
            h = al(GOVDE, "/benzetim/durum")
            bekle(h["motor"][0] > 0 and h["motor"][1] < 0, "yenilenen komutla dönüş sürüyor")
    komut("/api/dur")
    time.sleep(0.1)
    bekle(al(GOVDE, "/benzetim/durum")["motor"] == [0, 0], "dur komutu")
    kod, c = al_hatali(GOVDE, "/api/sur?sol=abc")
    bekle(kod == 400 and c["tamam"] is False and "hata" in c, "hatalı istek 400 döner")

    print("3. Servo, hazır hareket, ışık")
    al(GOVDE, "/api/servo?pan=30&tilt=10&hiz=200")
    time.sleep(0.6)
    d = al(GOVDE, "/api/durum")
    bekle(abs(d["servo"]["pan"] - 30) < 0.2 and abs(d["servo"]["tilt"] - 10) < 0.2, "baş hedefe vardı")
    bekle(al(GOVDE, "/benzetim/durum")["servo"][0] == 1809, "servo darbe süresi")
    hl = al(GOVDE, "/api/hareket?liste=1")["hareketler"]
    bekle(len(hl) == 15 and all("ad" in x and "baslik" in x for x in hl), "hareket listesi")
    al(GOVDE, "/api/hareket?ad=selam")
    bekle(al(GOVDE, "/api/durum")["hareket"] == "selam", "hareket başladı")
    t0 = time.time()
    while al(GOVDE, "/api/durum")["hareket"] and time.time() - t0 < 6:
        time.sleep(0.2)
    bekle(time.time() - t0 < 6, "hareket bitti")
    al(GOVDE, "/api/isik?kip=sabit&maske=7&ms=1500")
    time.sleep(0.15)
    bekle(al(GOVDE, "/benzetim/durum")["isik"] == [255, 255, 255], "lambalar yandı")

    print("4. Robot mikrofonları → telefon")
    mik = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    mik.bind(("127.0.0.1", 5005))
    mik.settimeout(1)
    al(GOVDE, "/api/mik?ac=1")
    paketler = []
    t0 = time.time()
    while time.time() - t0 < 2.0:
        paketler.append(mik.recv(2000))
    bekle(90 <= len(paketler) <= 110, f"2 saniyede {len(paketler)} paket (beklenen ~100)")
    bekle(all(len(p) == 1288 and p[:2] == b"KM" and p[3] == 2 for p in paketler), "paket biçimi")
    sira = [struct.unpack_from("<H", p, 4)[0] for p in paketler]
    bekle(all((sira[i + 1] - sira[i]) & 0xFFFF == 1 for i in range(len(sira) - 1)), "sıra numaraları kesintisiz")
    sol, sag = [], []
    for p in paketler:
        o = struct.unpack_from("<640h", p, 8)
        sol += o[0::2]; sag += o[1::2]
    def frekans(x):  # sıfır geçişlerinden
        g = sum(1 for i in range(1, len(x)) if x[i - 1] < 0 <= x[i])
        return g * 16000 / len(x)
    bekle(abs(frekans(sol) - 440) < 6 and abs(frekans(sag) - 660) < 6, f"kulak sesleri {frekans(sol):.0f} / {frekans(sag):.0f} Hz")
    bekle(max(sol) > 1.8 * max(sag), "sol kulak daha yüksek (yön bilgisi korunuyor)")
    al(GOVDE, "/api/ayar?mik.kazanc=6&kaydet=0")
    time.sleep(0.3)
    while True:
        try: son = mik.recv(2000)
        except socket.timeout: break
        if time.time() - t0 > 3: break
    bekle(max(struct.unpack_from("<640h", son, 8)[0::2]) > 3 * max(sol), "kazanç ayarı akış sürerken uygulandı")
    al(GOVDE, "/api/mik?ac=0")
    time.sleep(0.2)
    mik.settimeout(0.4)
    try:
        while True: mik.recv(2000)
    except socket.timeout:
        pass
    try:
        mik.recv(2000); bekle(False, "mikrofon kapanınca paket gelmemeli")
    except socket.timeout:
        bekle(True, "")

    print("5. Telefon sesi → robot hoparlörü")
    al(GOVDE, "/benzetim/hoparlor?sil=1", ham=True)
    al(GOVDE, "/api/ayar?ses.duzey=100&kaydet=0")
    N = 16000 * 2
    ses = [int(12000 * math.sin(2 * math.pi * 1000 * i / 16000) * (0.5 + 0.5 * math.sin(2 * math.pi * 2 * i / 16000))) for i in range(N)]
    hop = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    t0 = time.time()
    arada = None
    for k in range(N // 320):
        parca = ses[k * 320:(k + 1) * 320]
        hop.sendto(b"KH" + bytes([1 if k == 0 else 0, 0]) + struct.pack("<HH", k, 320) + struct.pack("<320h", *parca), ("127.0.0.1", 5006))
        if k == 50:
            arada = al(GOVDE, "/api/durum")
        bekleme = t0 + (k + 1) * 0.02 - time.time()   # gerçek hızda gönder
        if bekleme > 0: time.sleep(bekleme)
    bekle(0 < arada["ses"]["bekleyenMs"] < 400, f"çalarken tamponda {arada['ses']['bekleyenMs']} ms")
    time.sleep(0.5)
    w = wave.open(io.BytesIO(al(GOVDE, "/benzetim/hoparlor", ham=True)))
    cal = w.readframes(w.getnframes())
    bekle(w.getframerate() == 16000 and len(cal) == N, f"çalınan örnek sayısı {len(cal)} (gönderilen {N})")
    beklenen = bytes(max(0, min(255, 128 + (v >> 8))) for v in ses)
    bekle(cal == beklenen, "çalınan ses gönderilenle birebir aynı")
    bekle(al(GOVDE, "/benzetim/durum")["hoparlorTasan"] == 0, "tampon taşmadı")
    # köpek sesi ve ses düzeyi
    al(GOVDE, "/benzetim/hoparlor?sil=1", ham=True)
    al(GOVDE, "/api/ses?tur=hav&adet=2")
    time.sleep(0.9)
    w = wave.open(io.BytesIO(al(GOVDE, "/benzetim/hoparlor", ham=True)))
    cal = w.readframes(w.getnframes())
    bekle(abs(len(cal) - (2 * 0.17 + 0.09) * 16000) < 700 and max(cal) > 200, f"hav hav çalındı ({len(cal)} örnek)")
    # yeni söz gelince eskisi atılır
    al(GOVDE, "/api/ses?tur=uluma")
    time.sleep(0.3)
    hop.sendto(b"KH" + bytes([1, 0]) + struct.pack("<HH", 0, 320) + struct.pack("<320h", *ses[:320]), ("127.0.0.1", 5006))
    time.sleep(0.1)
    bekle(al(GOVDE, "/api/durum")["ses"]["bekleyenMs"] <= 220, "yeni söz bekleyeni attı")
    al(GOVDE, "/api/dur?hepsi=1")

    print("6. Kamera (göz kartı)")
    z = al(GOZ, "/api/durum")
    bekle(z["tur"] == "goz" and z["kamera"]["akisKapisi"] == AKIS and z["govde"]["ip"] == f"127.0.0.1:{GOVDE}", "göz durumu")
    from PIL import Image
    f = al(GOZ, "/foto", ham=True)
    bekle(f[:2] == b"\xff\xd8" and f[-2:] == b"\xff\xd9" and Image.open(io.BytesIO(f)).size == (640, 480), "fotoğraf 640x480")
    al(GOZ, "/api/ayar?kamera.boyut=1&kamera.fps=15&kaydet=0")
    bekle(Image.open(io.BytesIO(al(GOZ, "/foto", ham=True))).size == (320, 240), "boyut ayarı uygulandı")
    akis = socket.create_connection(("127.0.0.1", AKIS), timeout=2)
    akis.sendall(b"GET /stream HTTP/1.1\r\nHost: x\r\n\r\n")
    veri = b""
    t0 = time.time()
    while time.time() - t0 < 2.0:
        veri += akis.recv(65536)
    bekle(b"multipart/x-mixed-replace;boundary=kare" in veri[:200], "yayın başlığı")
    kareler = []
    i = veri.find(b"\r\n--kare\r\n")
    while i >= 0:
        bas = veri.find(b"\r\n\r\n", i)
        if bas < 0: break
        uz = int(veri[i:bas].split(b"Content-Length: ")[1].split(b"\r\n")[0])
        if bas + 4 + uz > len(veri): break
        kareler.append(veri[bas + 4:bas + 4 + uz])
        i = veri.find(b"\r\n--kare\r\n", bas + 4 + uz)
    bekle(25 <= len(kareler) <= 33, f"2 saniyede {len(kareler)} kare (beklenen ~30)")
    bekle(all(k[:2] == b"\xff\xd8" and k[-2:] == b"\xff\xd9" for k in kareler) and Image.open(io.BytesIO(kareler[3])).size == (320, 240), "kareler sağlam")
    z = al(GOZ, "/api/durum")
    bekle(z["kamera"]["izleyici"] == 1 and 13 <= z["kamera"]["fps"] <= 16, f"ölçülen kare hızı {z['kamera']['fps']}")
    akis.close()
    al(GOZ, "/api/flas?duzey=100&ms=400")
    bekle(al(GOVDE, "/benzetim/durum")["flas"] == 153, "flaş yandı")
    time.sleep(0.6)
    bekle(al(GOVDE, "/benzetim/durum")["flas"] == 0 and al(GOZ, "/api/durum")["kamera"]["izleyici"] == 0, "flaş söndü, izleyici ayrıldı")

    print("7. Ayarlar (uygulamanın ayar ekranı bu listeden üretilir)")
    for kapi, enaz in ((GOVDE, 49), (GOZ, 23)):
        l = al(kapi, "/api/ayar?liste=1")["ayarlar"]
        bekle(len(l) == enaz and all(set(a) == {"a", "g", "b", "mn", "mx", "v", "d"} and a["mn"] <= a["d"] <= a["mx"] for a in l), f"ayar listesi ({len(l)})")
    al(GOVDE, "/api/ayar?motor.min=110&ad=" + urllib.parse.quote("Karabaş"))
    d = al(GOVDE, "/api/durum")
    bekle(d["ad"] == "Karabaş" and al(GOVDE, "/api/ayar")["ayar"]["motor.min"] == 110, "ayar kaydı ve Türkçe ad")
    kod, c = al_hatali(GOVDE, "/api/ayar?motor.min=5000")
    bekle(kod == 400, "aralık dışı ayar reddedildi")
    w = al(GOVDE, "/api/wifi?ssid=EvAgi&sifre=12345678&sira=1")
    bekle(w["kayitli"] == ["", "EvAgi", ""] and len(al(GOVDE, "/api/wifi?tara=1")["aglar"]) == 2, "Wi-Fi kaydı ve tarama")

    print("8. Yük altında tepki süresi")
    al(GOVDE, "/api/mik?ac=1")
    akis = socket.create_connection(("127.0.0.1", AKIS), timeout=2)
    akis.sendall(b"GET /stream HTTP/1.1\r\n\r\n")
    sureler = []
    for i in range(300):
        komut(f"/api/sur?sol={i % 100}&sag={-(i % 100)}&ms=300")
        t0 = time.time()
        al(GOVDE if i % 3 else GOZ, "/api/durum")
        sureler.append((time.time() - t0) * 1000)
        if i % 10 == 0: akis.recv(65536)
    sureler.sort()
    print(f"   300 istek: ortanca {sureler[150]:.1f} ms, en yavaş {sureler[-1]:.1f} ms")
    bekle(sureler[-1] < 500, "hiçbir istek yarım saniyeyi geçmedi")
    komut("/api/dur?hepsi=1")
    al(GOVDE, "/api/mik?ac=0")
    bekle(b.poll() is None, "benzetim hâlâ çalışıyor")
finally:
    b.kill()

print(f"\n{adet} denetimden {hata} hata")
sys.exit(1 if hata else 0)
