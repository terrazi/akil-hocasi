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
  function coz(anahtar, b64) {
    if (onbellek[anahtar]) return onbellek[anahtar];
    return onbellek[anahtar] = new Promise(function (tamam, hata) {
      const s = atob(b64), d = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) d[i] = s.charCodeAt(i);
      const p = baglam().decodeAudioData(d.buffer, tamam, hata); if (p && p.then) p.then(tamam, hata);
    });
  }
  function dur() {
    if (kaynak) { const k = kaynak; kaynak = null; try { k.stop(); } catch (e) { } }
    if (oge) { oge.pause(); oge = null; }
  }
  let sira = 0;
  /* çalar; biter bitmez true, çalınamazsa false döner */
  async function cal(anahtar, b64, hiz) {
    const no = ++sira; dur(); if (!b64) return false;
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
    try {
      const o = oge = new Audio('data:audio/mpeg;base64,' + b64); o.playbackRate = hiz || 1; await o.play();
      return await new Promise(function (r) { o.onended = o.onpause = function () { r(true); }; });
    } catch (e) { return false; }
  }
  return { cal: cal, dur: function () { sira++; dur(); }, baglam: baglam };
})();
