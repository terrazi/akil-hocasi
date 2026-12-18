# Kabuk denetimi: ilk kurulum, hesap açma, giriş, ana ekran, ders sayfası, konu, ünite testi, kayıt, şifremi unuttum, yönetici paneli, grafikler
from playwright.sync_api import sync_playwright
import tempfile, json, sys
out = '/home/claude/ders/shots/'; errs = []
MOCK = """window.__perdeYok = true; window.__hiz = 60; window.__adHep = true; window.__soz = [];
window.SpeechSynthesisUtterance = function (t) { this.text = t; };
(function(){ let tm=0; const V = ['Yelda','Cem'].map(function (n) { return { name: n, lang: 'tr-TR', voiceURI: 'uri:' + n }; });
  const ss = { speaking:false, pending:false, getVoices(){ return V; },
    speak(u){ window.__soz.push({ ses: u.voice ? u.voice.name : null, perde: u.pitch, metin: u.text }); ss.speaking=true; clearTimeout(tm); tm=setTimeout(function(){ ss.speaking=false; if(u.onend) u.onend({}); }, 30); },
    cancel(){ clearTimeout(tm); ss.speaking=false; } };
  try{Object.defineProperty(window,'speechSynthesis',{configurable:true,value:ss});}catch(e){} })();"""
def tasma(pg): return pg.evaluate("document.documentElement.scrollWidth - window.innerWidth")
def gorunum(pg): return pg.evaluate("__ba.st.gorunum")
def doldur(pg, form, veri):
    for k, v in veri.items():
        if k == 'sinif': pg.check(f'{form} input[name=sinif][value="{v}"]', force=True)
        elif k == 'gs': pg.select_option(f'{form} select[name=gs]', index=v)
        else: pg.fill(f'{form} [name={k}]', v)
def akis(p, ad, w, h, sc):
    d = tempfile.mkdtemp()
    ctx = p.chromium.launch_persistent_context(d, executable_path='/usr/bin/google-chrome', args=['--no-sandbox'], viewport={'width': w, 'height': h}, device_scale_factor=sc)
    ctx.add_init_script(MOCK); pg = ctx.pages[0]; gunluk = []
    pg.on('console', lambda m: (errs.append(m.text) if m.type == 'error' else gunluk.append(m.text))); pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto('file:///home/claude/ders/dist/index.html'); pg.wait_for_timeout(500)
    print(ad, 'açılış:', gorunum(pg), '|', [g for g in gunluk if g.startswith('BA_')], '| form:', pg.evaluate("__ba.nav.form"))
    pg.screenshot(path=out + f'k_kurulum_{ad}.png')
    # ilk kurulum: kısa şifre, uyuşmayan şifre, doğru şifre
    doldur(pg, '#g-kart', {'pw': '123', 'pw2': '123'}); pg.click('#g-kart button[type=submit]'); print(ad, ' kısa şifre:', pg.inner_text('#g-kart .hata'))
    doldur(pg, '#g-kart', {'pw': 'Yonetici1', 'pw2': 'Yonetici2'}); pg.click('#g-kart button[type=submit]'); print(ad, ' farklı şifre:', pg.inner_text('#g-kart .hata'))
    doldur(pg, '#g-kart', {'pw': 'Yonetici1', 'pw2': 'Yonetici1'}); pg.click('#g-kart button[type=submit]'); pg.wait_for_timeout(100); print(ad, ' kurulum sonrası form:', pg.evaluate("__ba.nav.form"), '| taşma', tasma(pg))
    pg.screenshot(path=out + f'k_giris_{ad}.png')
    # yeni hesap: hatalı ve doğru
    pg.click('[data-g="yeni"]')
    doldur(pg, '#g-kart', {'isim': 'elif naz', 'soyad': 'Yılmaz', 'un': 'admin', 'pw': '1234', 'pw2': '1234', 'gc': 'kedi'}); pg.click('#g-kart button[type=submit]'); print(ad, ' ayrılmış ad:', pg.inner_text('#g-kart .hata'))
    doldur(pg, '#g-kart', {'un': 'elif y'}); pg.click('#g-kart button[type=submit]'); print(ad, ' boşluklu ad:', pg.inner_text('#g-kart .hata')[:60])
    doldur(pg, '#g-kart', {'un': 'elif', 'pw2': '12345'}); pg.click('#g-kart button[type=submit]'); print(ad, ' farklı şifre:', pg.inner_text('#g-kart .hata'))
    pg.screenshot(path=out + f'k_yeni_{ad}.png', full_page=False)
    doldur(pg, '#g-kart', {'pw2': '1234', 'sinif': 3, 'gs': 1}); pg.click('#g-kart button[type=submit]'); pg.wait_for_timeout(300)
    print(ad, 'hesap açıldı → görünüm:', gorunum(pg), '| ad:', pg.inner_text('#a-ad'), '| balon:', pg.inner_text('#a-balon').replace('\n', ' '), '| selam sesi:', pg.evaluate("window.__soz.slice(-1)[0]"))
    print(ad, ' dersler:', pg.evaluate("Array.prototype.map.call(document.querySelectorAll('.ders-kart'), b => b.querySelector('b').textContent + (b.disabled ? ' (kapalı)' : '') + ': ' + b.querySelector('.alt').textContent).join(' | ')"), '| taşma', tasma(pg))
    pg.screenshot(path=out + f'k_ana_{ad}.png')
    pg.click('[data-sinif="4"]'); pg.wait_for_timeout(100); print(ad, ' 4. sınıf:', pg.evaluate("Array.prototype.map.call(document.querySelectorAll('.ders-kart'), b => b.querySelector('b').textContent + (b.disabled ? ' (kapalı)' : '')).join(' | ')")); pg.click('[data-sinif="3"]')
    # ders sayfası
    pg.click('.ders-kart[data-ders="mat"]'); pg.wait_for_timeout(200)
    print(ad, 'ders sayfası:', gorunum(pg), '| başlık:', pg.inner_text('#k-baslik').replace('\n', ' · '), '| konular:', pg.locator('[data-konu]').count(), '| ünite testi:', pg.locator('[data-sinav^="u|"]').count(), '| ara sınav:', pg.locator('[data-sinav^="a|"]').count(), '| taşma', tasma(pg))
    pg.screenshot(path=out + f'k_konular_{ad}.png')
    # konu: adıyla hitap, sonra test
    pg.click('[data-konu="m3-1-1"]'); pg.wait_for_timeout(300)
    print(ad, 'konu:', gorunum(pg), '|', pg.inner_text('#d-baslik').replace('\n', ' · '), '| balon:', pg.inner_text('#iz-balon').replace('\n', ' ')[:70])
    pg.evaluate("__ba.Oy.oynat()"); pg.wait_for_timeout(250); print(ad, ' anlatım sesi:', [s['metin'][:48] for s in pg.evaluate("window.__soz.slice(-2)")])
    pg.evaluate("__ba.Oy.dur()"); pg.click('#a-test'); pg.wait_for_timeout(150); print(ad, ' test girişi:', pg.inner_text('#ts-giris-metin')[:60])
    pg.click('#ts-basla'); pg.wait_for_timeout(100)
    for i in range(8):
        a = pg.evaluate("__ba.Test.sorular[__ba.Test.i].ans"); n = pg.evaluate("__ba.Test.sorular[__ba.Test.i].opts.length")
        pg.locator('#ts-secenek button').nth(a if i != 2 else (a + 1) % n).click(); pg.click('#ts-ileri'); pg.wait_for_timeout(40)
    pg.wait_for_timeout(200); print(ad, ' konu testi sonucu:', pg.inner_text('#ts-sonuc h3'), '| sonraki konu düğmesi:', pg.locator('#ts-sonraki-konu').count(), '| taşma', tasma(pg))
    pg.click('#ts-sonraki-konu'); pg.wait_for_timeout(250); print(ad, ' sonraki konu:', pg.evaluate("__ba.D().id"), pg.evaluate("__ba.st.adim"))
    pg.click('#d-geri'); pg.wait_for_timeout(200); print(ad, ' geri → ', gorunum(pg), '| 1. konu satırı:', pg.inner_text('[data-konu="m3-1-1"]').replace('\n', ' · '))
    # ünite testi (15 soru; 3 yanlış)
    pg.click('[data-sinav^="u|"]'); pg.wait_for_timeout(250); print(ad, 'ünite testi:', pg.inner_text('#d-baslik').replace('\n', ' · '), '| adım çubuğu gizli:', pg.evaluate("document.querySelector('#d-adimlar').hidden"), '| giriş:', pg.inner_text('#ts-giris-metin')[:50])
    pg.click('#ts-basla'); pg.wait_for_timeout(100); n = pg.evaluate("__ba.Test.sorular.length"); turler = set()
    for i in range(n):
        q = pg.evaluate("({a: __ba.Test.sorular[__ba.Test.i].ans, n: __ba.Test.sorular[__ba.Test.i].opts.length, t: __ba.Test.sorular[__ba.Test.i].tur})"); turler.add(q['t'])
        pg.locator('#ts-secenek button').nth(q['a'] if i % 5 else (q['a'] + 1) % q['n']).click(); pg.click('#ts-ileri'); pg.wait_for_timeout(30)
    pg.wait_for_timeout(200); print(ad, ' ünite testi:', n, 'soru,', len(turler), 'tür | sonuç:', pg.inner_text('#ts-sonuc h3'))
    if ad == 't': pg.screenshot(path=out + 'k_sinav_sonuc.png')
    pg.click('#ts-ana'); pg.wait_for_timeout(200); print(ad, ' ünite testi satırı:', pg.inner_text('[data-sinav^="u|"]').replace('\n', ' · '), '| incele düğmesi:', pg.locator('#k-icerik [data-incele]').count())
    pg.click('#k-icerik [data-incele]'); pg.wait_for_timeout(250); print(ad, ' inceleme:', pg.inner_text('#d-baslik').replace('\n', ' · '), '| çözüm kartı:', pg.locator('#ts-sonuc .cozum').count(), '| yanlış:', pg.locator('#ts-sonuc .cozum.y').count())
    pg.click('#ts-ana'); pg.wait_for_timeout(200); print(ad, ' incelemeden dönüş:', gorunum(pg))
    # çalışma süresi: bugün 25 dk + geçmiş günler
    pg.evaluate("""(function(){ const k = __ba.Kayit.al(); k.g = k.g || {}; const gun = function (i) { const d = new Date(Date.now() - i * 86400000), p = n => (n < 10 ? '0' : '') + n; return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()); };
      [[1, 2400, {mat: 2400}], [2, 900, {mat: 600, tur: 300}], [4, 3300, {mat: 1800, fen: 1500}], [6, 1500, {hay: 1500}], [9, 600, {mat: 600}]].forEach(function (x) { k.g[gun(x[0])] = { t: x[1], d: x[2] }; }); __ba.Kayit.yaz(k);
      __ba.Sure.ders = 'mat'; __ba.Sure.ekle(1500); __ba.Sure.yaz(); })()""")
    pg.click('#k-geri'); pg.wait_for_timeout(200); print(ad, 'ana ekran özeti:', pg.inner_text('#a-ozet .sayilar').replace('\n', ' '), '| son testler:', pg.locator('#a-ozet .kayit-satir').count())
    pg.screenshot(path=out + f'k_ana2_{ad}.png', full_page=True)
    # hakkında
    pg.click('#v-ana [data-hakkinda]'); pg.wait_for_timeout(100); print(ad, 'hakkında:', pg.inner_text('#hk-metin'), '|', pg.inner_text('#hk-surum'))
    if ad == 't': pg.screenshot(path=out + 'k_hakkinda.png')
    pg.click('#hk-kapat'); print(ad, ' kapandı:', pg.evaluate("document.querySelector('#hakkinda').hidden"))
    # çıkış, yanlış şifre, şifremi unuttum
    pg.click('#a-cikis'); pg.wait_for_timeout(150); print(ad, 'çıkış →', gorunum(pg), '| hesap düğmesi:', pg.inner_text('.hesaplar'))
    pg.click('[data-hesap="elif"]'); doldur(pg, '#g-kart', {'pw': 'yanlis'}); pg.click('#g-kart button[type=submit]'); print(ad, ' yanlış şifre:', pg.inner_text('#g-kart .hata')[:40])
    pg.click('[data-g="unuttum"]'); doldur(pg, '#g-kart', {'un': 'ELİF'}); pg.click('#g-kart button[type=submit]'); pg.wait_for_timeout(100); print(ad, ' gizli soru:', pg.inner_text('#g-kart p b'))
    doldur(pg, '#g-kart', {'gc': 'köpek', 'pw': 'yeni1', 'pw2': 'yeni1'}); pg.click('#g-kart button[type=submit]'); print(ad, ' yanlış cevap:', pg.inner_text('#g-kart .hata')[:30])
    doldur(pg, '#g-kart', {'gc': 'KEDİ'}); pg.click('#g-kart button[type=submit]'); pg.wait_for_timeout(200); print(ad, ' doğru cevap →', gorunum(pg))
    pg.click('#a-cikis'); doldur(pg, '#g-kart', {'un': 'elif', 'pw': 'yeni1'}); pg.click('#g-kart button[type=submit]'); pg.wait_for_timeout(200); print(ad, ' yeni şifreyle giriş →', gorunum(pg), '| kayıt korundu:', pg.inner_text('[data-ders="mat"] .alt'))
    # yeniden açılış: oturum sürer
    pg.goto('file:///home/claude/ders/dist/index.html'); pg.wait_for_timeout(400); print(ad, 'yeniden açılış →', gorunum(pg), '|', [g for g in gunluk if g.startswith('BA_READY')][-1])
    pg.click('#a-cikis')
    # yönetici
    doldur(pg, '#g-kart', {'un': 'Admin', 'pw': 'yanlis1'}); pg.click('#g-kart button[type=submit]'); print(ad, 'yönetici yanlış şifre:', pg.inner_text('#g-kart .hata'))
    doldur(pg, '#g-kart', {'pw': 'Yonetici1'}); pg.click('#g-kart button[type=submit]'); pg.wait_for_timeout(200); print(ad, 'yönetici →', gorunum(pg), '| öğrenci:', pg.inner_text('.ogr .ogr-ust').replace('\n', ' · '), '|', pg.inner_text('.ogr .sayilar').replace('\n', ' '))
    pg.click('[data-y="yeni"]'); doldur(pg, '#y-ogrenciler', {'isim': 'Can', 'soyad': 'Demir', 'un': 'can', 'pw': 'abcd', 'sinif': 4, 'gc': 'mavi'}); pg.click('#y-ogrenciler button[type=submit]'); pg.wait_for_timeout(150); print(ad, ' yeni öğrenci → liste:', pg.locator('.ogr').count())
    pg.screenshot(path=out + f'k_yonetici_{ad}.png', full_page=True); print(ad, ' taşma', tasma(pg))
    pg.locator('[data-y="duzenle"]').first.click(); doldur(pg, '#y-ogrenciler', {'soyad': 'Demirci'}); pg.click('#y-ogrenciler button[type=submit]'); pg.wait_for_timeout(100); print(ad, ' düzenleme:', pg.inner_text('.ogr .ogr-ust b'))
    pg.locator('[data-y="sil"]').first.click(); pg.wait_for_timeout(80); print(ad, ' silme uyarısı:', pg.inner_text('.uyari p')[:50]); pg.click('[data-y="sil-onay"]'); pg.wait_for_timeout(100); print(ad, ' silindi → liste:', pg.locator('.ogr').count())
    pg.click('[data-y="ayrinti"]'); pg.wait_for_timeout(250); print(ad, 'gelişim:', pg.inner_text('#y-ogrenciler h2'), '|', pg.inner_text('#y-ogrenciler .sayilar').replace('\n', ' '), '| grafik:', pg.locator('#y-ogrenciler .grafik svg').count(), '| tablo satırı:', pg.locator('#y-ogrenciler .tablo tbody tr').count(), '| taşma', tasma(pg))
    pg.locator('#y-ogrenciler [data-oku]').nth(12).click(force=True); print(ad, ' grafik okuma:', pg.locator('#y-ogrenciler .oku').first.inner_text())
    pg.screenshot(path=out + f'k_gelisim_{ad}.png', full_page=True)
    pg.locator('[data-y="incele"]').first.click(); pg.wait_for_timeout(250); print(ad, ' yönetici inceleme:', pg.inner_text('#d-baslik').replace('\n', ' · ')[:70], '| yanlış kartı:', pg.locator('#ts-sonuc .cozum.y').count()); pg.click('#ts-ana'); pg.wait_for_timeout(150); print(ad, ' dönüş:', gorunum(pg))
    pg.click('[data-sekme="karakterler"]'); pg.select_option('[data-kar-ders="mat"]', 'tonton'); pg.wait_for_timeout(120); print(ad, 'karakter ataması: mat →', pg.evaluate("__ba.Ayar.kar('mat')"), '| ses:', pg.evaluate("window.__soz.slice(-1)[0].metin")[:60])
    if ad == 't': pg.screenshot(path=out + 'k_karakterler.png', full_page=True)
    pg.click('[data-sekme="sesler"]'); pg.wait_for_timeout(100); print(ad, 'sesler: ses satırı', pg.locator('.ses-satir').count(), '| ton satırı', pg.locator('.ton-satir').count(), '| taşma', tasma(pg))
    pg.click('[data-sekme="ayarlar"]'); pg.click('[data-ayar="uniteN"][data-v="10"]'); pg.click('[data-efekt="0"]'); print(ad, 'ayarlar: uniteN', pg.evaluate("__ba.Ayar.sayi('uniteN')"), '| efekt', pg.evaluate("__ba.Ayar.al().efekt"))
    if pg.evaluate("__ba.Ayar.al().efekt") is not False: errs.append(ad + ' karakter sesleri kapatılamadı')
    pg.click('[data-efekt="1"]'); dn = pg.locator('[data-efekt-dinle]'); adlar = [dn.nth(i).get_attribute('data-efekt-dinle') for i in range(dn.count())]; cozulen = []
    for i in range(dn.count()):
        dn.nth(i).click(); pg.wait_for_timeout(250); cozulen.append(pg.evaluate("(a) => !!(__ba.Efekt.tampon[a] && __ba.Efekt.tampon[a].duration > 0.2)", adlar[i]))
    print(ad, ' dinle düğmeleri:', adlar, '| çözülen:', cozulen, '| efekt', pg.evaluate("__ba.Ayar.al().efekt"), '| sessiz karakter satırı:', pg.locator('.efekt-satir .small').count())
    if not adlar or not all(cozulen) or pg.evaluate("__ba.Ayar.al().efekt") is not True: errs.append(ad + ' karakter sesi dinleme / açma sorunu')
    doldur(pg, '#y-ayarlar', {'eski': 'Yonetici1', 'pw': 'Yonetici2', 'pw2': 'Yonetici2'}); pg.click('#y-ayarlar button[type=submit]'); print(ad, ' şifre değişti:', pg.inner_text('#y-ayarlar .hata'))
    if ad == 't': pg.screenshot(path=out + 'k_ayarlar.png', full_page=True)
    pg.click('#y-cikis'); doldur(pg, '#g-kart', {'un': 'elif', 'pw': 'yeni1'}); pg.click('#g-kart button[type=submit]'); pg.wait_for_timeout(200)
    print(ad, 'öğrenci yeniden girdi: matematik karakteri', pg.evaluate("document.querySelector('[data-ders=mat] .kr').dataset.kr"), '| geri tuşu ana ekranda:', pg.evaluate("window.baGeri()"))
    pg.click('.ders-kart[data-ders="mat"]'); pg.wait_for_timeout(150); print(ad, ' ünite testi soru sayısı metni:', pg.inner_text('[data-sinav^="u|"] .ad span')[:10], '| geri tuşu:', pg.evaluate("window.baGeri()"), '→', gorunum(pg))
    ctx.close()
with sync_playwright() as p:
    for ad, w, h, sc in (('t', 1280, 800, 1), ('p', 390, 844, 2)):
        if len(sys.argv) > 1 and sys.argv[1] != ad: continue
        akis(p, ad, w, h, sc)
print('hatalar:', errs)
