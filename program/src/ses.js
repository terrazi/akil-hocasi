/* Ortak ses çalar. Önce Web Audio (önizleme pencereleri ve iPhone'daki art arda çalma kısıtı buna takılmaz), olmazsa ses öğesi. */
const Ses = (function () {
  let ac = null, kaynak = null, oge = null; const onbellek = {};
  function baglam() {
    if (!ac) {
      const C = window.AudioContext || window.webkitAudioContext; if (!C) return null;
      try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { }   /* iPhone sessiz anahtarı kapalıyken de duyulsun */
      try { ac = new C(); } catch (e) { return null; }
    }
    if (ac.state !== 'running') { const p = ac.resume(); if (p && p.catch) p.catch(function () { }); }
    return ac;
  }
  ['pointerdown', 'touchend', 'keydown'].forEach(function (o) { document.addEventListener(o, baglam, { capture: true, passive: true }); });
  /* ses metni base64 ya da dosya yolu (ses/….mp3) olabilir */
  const yolMu = function (s) { return /^(ses|https?:|file:|\.)[^ ]*\.mp3$/.test(s.slice(-300)) && s.length < 300; }; let dosyadan = location.protocol !== 'file:'; const ANAHTAR = [];
  async function veri(s) {
    if (yolMu(s)) { if (!dosyadan) throw 0; const y = await fetch(s); if (!y.ok) throw 0; return await y.arrayBuffer(); }
    const m = atob(s), d = new Uint8Array(m.length); for (let i = 0; i < m.length; i++) d[i] = m.charCodeAt(i); return d.buffer;
  }
  function coz(anahtar, b64) {
    if (onbellek[anahtar]) return onbellek[anahtar];
    ANAHTAR.push(anahtar); if (ANAHTAR.length > 120) delete onbellek[ANAHTAR.shift()];   /* bellek dolmasın */
    return onbellek[anahtar] = veri(b64).then(function (d) { return new Promise(function (tamam, hata) { const p = baglam().decodeAudioData(d, tamam, hata); if (p && p.then) p.then(tamam, hata); }); });
  }
  function dur() {
    if (kaynak) { const k = kaynak; kaynak = null; try { k.stop(); } catch (e) { } }
    if (oge) { oge.pause(); oge = null; }
  }
  let sira = 0;
  /* ses öğesiyle çalar; çalınamazsa null */
  async function oynat(b64, hiz, no) {
    try {
      let y = yolMu(b64) ? b64 : 'data:audio/mpeg;base64,' + b64; if (Kabuk.ad === 'iphone' && yolMu(b64)) { y = URL.createObjectURL(await (await fetch(b64)).blob()); setTimeout(URL.revokeObjectURL, 60000, y); if (no !== sira) return true; }   /* iPhone ses öğesi uygulama içi adresleri güvenilir açmıyor */
      const o = oge = new Audio(y); o.preservesPitch = o.webkitPreservesPitch = true; o.playbackRate = hiz; await o.play(); if (no !== sira) { o.pause(); return true; }
      return await new Promise(function (r) { o.onended = o.onpause = o.onerror = function () { r(true); }; });
    } catch (e) { return no !== sira ? true : null; }
  }
  /* çalar; biter bitmez true, çalınamazsa false döner */
  async function cal(anahtar, b64, hiz) {
    const no = ++sira; dur(); if (!b64) return false; if (typeof Sure !== 'undefined') Sure.dokun();
    if (hiz && hiz !== 1) { const y = await oynat(b64, hiz, no); if (y !== null) return y; }   /* hız değişince ses kalınlaşmasın: tarayıcının tını koruyan çaları */
    const a = baglam();
    if (a) try {
      const t = await coz(anahtar, b64); if (no !== sira) return true;
      if (a.state !== 'running') await Promise.race([a.resume(), new Promise(function (r) { setTimeout(r, 400); })]);
      if (no !== sira) return true;
      if (a.state === 'running') return await new Promise(function (r) {
        const k = kaynak = a.createBufferSource(); k.buffer = t; k.playbackRate.value = hiz || 1; k.connect(a.destination); k.onended = function () { r(true); }; k.start();
        setTimeout(function () { r(true); }, t.duration * 1000 / (hiz || 1) + 400);
      });
    } catch (e) { delete onbellek[anahtar]; }
    const y = await oynat(b64, hiz || 1, no); return y === null ? false : y;
  }
  return { bosalt: function () { ANAHTAR.length = 0; for (const k in onbellek) delete onbellek[k]; }, cal: cal, dur: function () { sira++; dur(); }, baglam: baglam };
})();
