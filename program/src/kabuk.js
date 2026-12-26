/* Cihaz kabuğu köprüsü: program Windows, Android ya da iPhone uygulamasının içinde açıldığında kayıtların bir kopyasını uygulamanın kendi dosyasına yazar,
   yedek dosyasını kaydettirir, geri düğmesini karşılar. Düz tarayıcıda hiçbir şey yapmaz.
   Android: window.DilAndroid { oku(), kaydet(metin), dosya(ad, metin) }   iPhone: webkit.messageHandlers.dil   Windows: chrome.webview (ikisinde de açılıştaki kayıt window.DIL_KAYIT) */
const Kabuk = (function () {
  const ON = 'dilprog_', A = window.DilAndroid, I = window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.dil, W = window.DIL_KAYIT !== undefined && window.chrome && window.chrome.webview, ad = A ? 'android' : I ? 'iphone' : W ? 'windows' : ''; let zam = 0, son = '', bekleyen = null;
  const yolla = function (o) { if (I) I.postMessage(o); else W.postMessage(JSON.stringify(o)); };
  function topla() { const o = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.indexOf(ON) === 0) o[k.slice(ON.length)] = localStorage.getItem(k); } return JSON.stringify(o); }
  function simdi() { clearTimeout(zam); zam = 0; let s; try { s = topla(); } catch (e) { return; } if (s === son || s === '{}') return; son = s; const m = JSON.stringify({ tur: 'dil-programi-kayit', surum: 1, k: s }); if (A) A.kaydet(m); else yolla({ is: 'kaydet', v: m }); }
  /* tarayıcı deposu boşalmışsa (güncelleme, temizlik) uygulamanın kopyasından geri kurulur */
  function geriKur() {
    try { if (localStorage.getItem(ON + 'profiller')) return false; const m = JSON.parse((A ? A.oku() : window.DIL_KAYIT) || 'null'); if (!m || m.tur !== 'dil-programi-kayit') return false; const o = JSON.parse(m.k); JSON.parse(o.profiller); Object.keys(o).forEach(function (k) { localStorage.setItem(ON + k, o[k]); }); return true; } catch (e) { return false; }
  }
  const kuruldu = ad ? geriKur() : false;
  window.dilDosyaBitti = function (d) { const b = bekleyen; bekleyen = null; if (b) b(d); };
  window.dilArkaPlan = function () { try { Ses.dur(); Sure.yaz(); } catch (e) { } if (ad) simdi(); };
  /* Android geri düğmesi: üst ekrana çıkar; en üstteyse 'cik' */
  window.dilGeri = function () { const y = window.UYG && UYG.yol; if (!y || !y.length) return 'cik'; UYG.geri(); return 'geri'; };
  if (ad) document.addEventListener('visibilitychange', function () { if (document.hidden) simdi(); });
  return { ad: ad, kuruldu: kuruldu, degisti: function () { if (ad && !zam) zam = setTimeout(simdi, 3000); }, simdi: simdi,
    /* yedek dosyası: 'tamam' | 'vazgec' | 'hata' */
    dosya: function (dosyaAdi, m) { return new Promise(function (r) { if (bekleyen) bekleyen('vazgec'); bekleyen = r; if (A) A.dosya(dosyaAdi, m); else yolla({ is: 'dosya', ad: dosyaAdi, v: m }); }); } };
})();
