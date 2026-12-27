/* Ders ekranı: İZLE sayfaları → SEN DENE (ipuçlu, puansız) → KONU TESTİ (geçme 4/5). Ünite testi ve ara sınav da aynı soru düzeneğini kullanır.
   Ders(kok, ders, V, { bitti:(gecti,puan)=>, cik:()=>, ust:'Ünite adı', gecme:n })
   V: { dil, ses:(metin,kisi)=>b64, harfSes:h=>, harf, ornek, resim:r=>, sozSes:s=>, sozluk:{sözcük:[anlam,kök]} } */
function Ders(kok, ders, V, S) {
  const ka = V.dil === 'ka', ALF = 'აბგდევზთიკლმნოპჟრსტუფქღყშჩცძწჭხჯჰ'; S = S || {};
  let hy = null, okuma = 0, sira = 0, puan = 0, gecici = null;
  kok.classList.add('drs');
  function h(ad, o, ust, yazi) { const e = document.createElement(ad); for (const k in o || {}) if (o[k] != null) e.setAttribute(k, o[k]); if (yazi != null) e.textContent = yazi; if (ust) ust.append(e); return e; }
  function kar(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  const bekle = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); }, duz = function (t) { return t.replace(/[{}]/g, ''); };
  /* ---- ses ---- */
  const harfMi = function (t) { return ka && t.split(/\s+/).every(function (w) { return Array.from(w).length === 1 && ALF.indexOf(w) >= 0; }); };
  async function oku(t, kisi) {
    const no = ++okuma; t = duz(t).trim(); if (!t) return; if (ka && /^-?[ა-ჰ]-?$/.test(t)) t = t.replace('-', '');   /* tek harfli ek: harfin sesi */
    if (harfMi(t)) { for (const c of t.split(/\s+/)) { if (no !== okuma) return false; await Ses.cal('h:' + c, V.harfSes(c)); await bekle(180); } return no === okuma; }
    const b = kisi && V.ses(t, kisi) || V.ses(t); if (b) await Ses.cal('d:' + t + (kisi || ''), b);
    else if (/[→+]|\s\/\s|^-.*, -/.test(t)) for (const q of t.split(/\s*[→+]\s*|\s+\/\s+|, (?=-)/)) {   /* წიგნი → წიგნები: iki yanı sırayla okunur */
      if (no !== okuma) return false; const c = q && (V.ses(q, kisi) || V.ses(q)); if (c) { await Ses.cal('d:' + q, c); if (no === okuma) await bekle(320); }
    }
    return no === okuma;   /* false: başka bir ses araya girdi */
  }
  /* anlatım satırı: s.o = [[uzunluk, 't', Türkçe sesin karması] | [uzunluk, 'h', [hedef dildeki sesler]] | [uzunluk]]. Okunan bölüm ekranda işaretlenir */
  function anlatYaz(ust, s, dokun) {
    if (!s.o || !V.anlatSes) { metin(ust, s.m, dokun); return null; }
    let k = 0; const B = s.o.map(function (x) { const e = h('span', { class: 'sg' }, ust), p = s.m.slice(k, k + x[0]); k += x[0]; metin(e, p, dokun); return [e, x, /[.!?:]["”’)]*\s*$/.test(p)]; });
    return async function () {
      const no = ++okuma;
      for (const b of B) {
        if (no !== okuma) return false; const x = b[1]; if (x.length < 2) continue; b[0].classList.add('sesli');
        for (const i of x[1] === 't' ? [x[2]] : x[2]) { if (no !== okuma) break; if (x[1] === 't') await Ses.cal('t:' + i, V.anlatSes(i)); else if (i[1] === ':') await Ses.cal(i, V.harfSes(i[2])); else await Ses.cal('k:' + i, V.sesKarma(i)); if (no === okuma) await bekle(x[2].length > 1 && x[1] === 'h' ? 200 : 40); }
        b[0].classList.remove('sesli'); if (no === okuma) await bekle(b[2] ? 260 : 50);
      }
      return no === okuma;
    };
  }
  /* satırın başına dinle düğmesi koyar; f yoksa satır olduğu gibi kalır */
  function anlatDugme(kutu, f) { if (!f) return; kutu.classList.add('sesli_'); const b = simgeli(h('button', { class: 'dn', 'aria-label': 'Anlatımı dinle', 'data-is': 'anlat' }), 'ses'); kutu.prepend(b); b.onclick = function (e) { e.stopPropagation(); if (kutu.classList.contains('okunan')) { okuma++; Ses.dur(); return; } kutu.classList.add('okunan'); f().then(function () { kutu.classList.remove('okunan'); }); }; }
  function dinleDugme(ust, t, kisi) { const b = simgeli(h('button', { class: 'dn', 'aria-label': 'Dinle' }, ust), 'ses'); b.onclick = function (e) { e.stopPropagation(); oku(t, kisi); }; return b; }
  /* ---- metin: {…} hedef dildir; sözcüğe dokununca anlamı altta görünür ---- */
  function hedefYaz(ust, t, dokun) {
    const s = h('span', { class: 'hd', lang: V.dil }, ust); if (!dokun) { s.textContent = t; return s; }
    t.split(/(\s+)/).forEach(function (w) { if (!w.trim() || !(ka ? /[ა-ჰ]/ : /[A-Za-z]/).test(w)) { s.append(w); return; } const k = h('span', { class: 'kz', role: 'button', tabindex: 0 }, s, w); k.onclick = function (e) { e.stopPropagation(); anlam(k, w); }; k.onkeydown = function (e) { if (e.key === 'Enter') anlam(k, w); }; });
    return s;
  }
  function metin(ust, t, dokun) { t.split(/(\{[^}]*\})/).forEach(function (p) { if (p[0] === '{') hedefYaz(ust, p.slice(1, -1), dokun); else if (p) ust.append(p); }); return ust; }
  function ara(w) { const S_ = V.sozluk || {}; const o = w.replace(/^[^A-Za-zÀ-ɏა-ჰ]+|[^A-Za-zÀ-ɏა-ჰ]+$/g, ''), a = SozAnlam(S_, V.dil, o); return [ka || (a && a[0] === 'özel ad') ? o : o.toLowerCase(), a]; }
  function anlam(el, w) {
    kapatAnlam(); el.classList.add('ac'); const a = ara(w), k = gecici = h('div', { class: 'anlam', 'aria-live': 'polite' }, kok), i = h('div', {}, k); k.kz = el; dinleDugme(i, a[0]).classList.add('dn');
    const s = h('span', {}, i); h('b', { lang: V.dil }, s, a[0]); s.append(' '); s.append(a[1] ? a[1][0] : 'Bu sözcüğün anlamı sözlükte yok.'); if (a[1] && a[1][1]) h('small', {}, s, a[1][1]); const x = simgeli(h('button', { 'aria-label': 'Kapat' }, i), 'kapat'); x.onclick = kapatAnlam; oku(a[0]);
  }
  function kapatAnlam() { if (gecici) { gecici.kz.classList.remove('ac'); gecici.remove(); gecici = null; } }

  /* ---- İZLE: satırlar sayfalara bölünür ---- */
  function sayfala(L) {
    const P = []; let c = [], w = 0; const bos = function () { if (c.length) P.push(c); c = []; w = 0; }, son = function () { return c.length ? c[c.length - 1].t : ''; };
    L.forEach(function (s, i) {
      if (s.t === 'tablo') { bos(); P.push([s]); return; }
      const metinli = s.t === 'anlat' || s.t === 'kultur', uzun = s.t === 'kon' || s.t === 'oku', ag = metinli ? Math.max(1.5, (s.m || '').length / 90) : s.t === 'resim' ? 2 : s.t === 'yanlis' ? 2.6 : s.t === 'soz' ? 1 : 1.3;
      if (s.t === 'harf' && ka) { bos(); P.push([s]); return; }
      if (s.t === 'resim' || uzun && son() !== s.t && w > 3 || metinli && c.length && !(son() === 'anlat' || son() === 'kultur' || son() === 'resim')) bos();
      if (!uzun && w + ag > 7.5 || uzun && son() === s.t && c.filter(function (x) { return x.t === s.t; }).length >= 9) bos();
      if (!uzun && (son() === 'kon' || son() === 'oku')) bos();
      c.push(s); w += ag;
    }); bos();
    /* tek başına kalan kısa satırı önceki sayfaya kat */
    const h_ = L.filter(function (s) { return s.t === 'harf'; }).map(function (s) { return s.h; }); if (ka && h_.length) P.push([{ t: 'harfyaz', h: h_ }]); return P;
  }
  /* karşılaştırma tablosu: hedef dildeki hücreye dokununca okunur */
  function tabloCiz(g, s) {
    metin(h('h3', { class: 'tb' }, g), s.m, false); const t = h('table', { class: 'tablo_ s' + s.r[0].length }, h('div', { class: 'tbk' }, g));
    s.r.forEach(function (r, i) { const tr = h('tr', {}, t); r.forEach(function (c, j) { const e = h(i ? 'td' : 'th', i ? {} : { scope: 'col' }, tr), H = c.match(/\{([^}]*)\}/); metin(e, c, false); if (H && i) { e.className = 'oku_'; e.setAttribute('role', 'button'); e.tabIndex = 0; const f = function () { oku(H[1]); }; e.onclick = f; e.onkeydown = function (v) { if (v.key === 'Enter') f(); }; } }); });
    if (t.querySelector('.oku_')) h('p', { class: 'tbn' }, g, 'Koyu yazılı bir söze dokun, dinle.');
    sigdir(t); if (document.fonts && document.fonts.status !== 'loaded') document.fonts.ready.then(function () { sigdir(t); });
  }
  /* dar ekranda tablo sığmazsa önce boşluk, sonra yazı küçülür; sözcük ortadan bölünmez (13 piksele kadar) */
  function sigdir(t) {
    const k = t.parentNode; if (!k || !k.clientWidth) return; t.classList.remove('sik', 'bol'); t.style.fontSize = '';
    const tas = function () { return k.scrollWidth > k.clientWidth + 1; }; if (!tas()) return;
    t.classList.add('sik'); let y = parseFloat(getComputedStyle(t).fontSize); while (tas() && y > 13) { y -= .5; t.style.fontSize = y + 'px'; }
    if (tas()) t.classList.add('bol');
  }
  if (!window.TBS_) { window.TBS_ = 1; window.addEventListener('resize', function () { document.querySelectorAll('.tbk>.tablo_').forEach(sigdir); }); }
  function izleSayfa(P) {
    const g = govde; let kisiler = [], calinir = [], anlatim = false;
    if (P[0].t === 'harf' && ka) {
      const s = P[0], b = h('div', { class: 'harfbas' }, g); h('span', { class: 'buyuk', lang: 'ka' }, b, s.h); const p = h('p', {}, b); p.append('Okunuşu: '); h('b', {}, p, s.o); if (s.s) { h('br', {}, p); p.append('Örnek: '); hedefYaz(p, s.s, false); p.append(' = ' + s.a); const d = dinleDugme(b, s.s); d.style.cssText = 'margin-left:auto;border:0;background:none;padding:0;width:48px;flex:none'; }
      hy = HarfYaz(h('div', {}, g), { harf: V.harf, harfler: [s.h], harfSes: V.harfSes, ornek: V.ornek, resim: V.resim, sozSes: V.sozSes, basla: 'izle' }); return;
    }
    if (P[0].t === 'harfyaz') { h('p', { class: 'anlat' }, g, 'Şimdi öğrendiğin harfleri kendin yaz. Kırmızı noktadan başla, oku izle.'); hy = HarfYaz(h('div', {}, g), { harf: V.harf, harfler: P[0].h, harfSes: V.harfSes, ornek: V.ornek, resim: V.resim, sozSes: V.sozSes, basla: 'yaz' }); return; }
    P.forEach(function (s) {
      if (s.t === 'tablo') { tabloCiz(g, s); return; }
      if (s.t === 'yanlis') { const k = h('div', { class: 'yanlis' }, g); h('b', { class: 'yb' }, k, 'Sık yapılan yanlış'); metin(h('p', { class: 'yy' }, k), s.y, false); metin(h('p', { class: 'yd' }, k), s.s, true); const f = anlatYaz(h('p', { class: 'ya' }, k), s, true), t = f && async function () { const no = okuma + 1; if (await oku(s.s) === false) return false; await bekle(250); return okuma === no ? f() : false; }; anlatDugme(k, t); if (t) calinir.push([k, t]); return; }
      if (s.t === 'resim') { h('img', { class: 'resim', src: V.resim(s.g), alt: '' }, g); return; }
      if (s.t === 'anlat' || s.t === 'kultur') { const k = h('div', { class: 'anlk' }, g), f = anlatYaz(h('p', { class: 'anlat ' + s.t }, k), s, true); anlatDugme(k, f); if (f) { calinir.push([k, f]); anlatim = true; } return; }
      if (s.t === 'harf') { const r = h('div', { class: 'satir' }, g), y = h('span', {}, r); h('span', { class: 'hd', lang: V.dil }, y, s.h); h('small', {}, y, s.o); return; }
      if (s.t === 'kon' && kisiler.indexOf(s.k) < 0) kisiler.push(s.k);
      const r = h('div', { class: 'satir ' + s.t + (s.t === 'kon' ? kisiler.indexOf(s.k) % 2 ? ' b' : ' a' : '') }, g); if (s.g) h('img', { class: 'g', src: V.resim(s.g), alt: '' }, r);
      const y = h('span', {}, r); if (s.k) h('span', { class: 'kisi', lang: V.dil }, y, s.k); hedefYaz(y, s.s, s.t !== 'soz'); h('small', {}, y, s.a); dinleDugme(r, s.s, s.k); calinir.push([r, function () { return oku(s.s, s.k); }]); r.addEventListener('click', function () { oku(s.s, s.k); });
    });
    const sesli = (ders.izle || []).some(function (x) { return x.o; });
    if (calinir.length > 1 || sesli && calinir.length) {
      const YZ = anlatim ? 'Sayfayı baştan dinle' : 'Hepsini sırayla dinle', b = simgeli(h('button', { 'data-is': 'hepsi' }, g), 'hepsi', YZ); b.style.width = '100%';
      const basla = async function () {
        b.dataset.on = 1; simgeli(b, 'durdur', 'Durdur');
        for (const c of calinir) { if (!b.dataset.on || !b.isConnected) break; c[0].classList.add('okunan'); if (c[0].scrollIntoView) c[0].scrollIntoView({ block: 'nearest', behavior: 'smooth' }); const tam = await c[1](); if (tam !== false) await bekle(350); c[0].classList.remove('okunan'); if (tam === false) break; }
        if (b.isConnected) { delete b.dataset.on; simgeli(b, 'hepsi', YZ); }
      };
      b.onclick = function () { if (b.dataset.on) { delete b.dataset.on; okuma++; Ses.dur(); simgeli(b, 'hepsi', YZ); return; } basla(); };
      if (sesli && V.oto) {   /* kendiliğinden okuma: kişinin seçimi, bütün derslerde geçerli */
        const o = h('button', { 'data-is': 'oto', class: 'oto' }, kok.querySelector('.bol') || g), goster = function () { const a = V.oto(); o.setAttribute('aria-pressed', String(!!a)); simgeli(o, a ? 'anlatim' : 'sessiz', a ? 'Kendiliğinden oku: açık' : 'Kendiliğinden oku: kapalı'); };
        o.onclick = function () { V.oto(!V.oto()); goster(); if (V.oto()) { if (!b.dataset.on) basla(); } else if (b.dataset.on) b.onclick(); }; goster(); if (V.oto()) setTimeout(function () { if (b.isConnected && !b.dataset.on) basla(); }, 350);
      }
    }
  }

  /* ---- sorular ---- */
  const temiz = function (t) { return duz(t).toLowerCase().replace(/[.,!?…“”"„:;]/g, '').replace(/[ʼ’]/g, "'").replace(/\s+/g, ' ').trim(); };
  /* soru kurar; yanit(dogruMu) her denemede çağrılır, kilit() sonrası yanıt alınmaz */
  function soruKur(g, q, yanit) {
    const R = { kilit: false, goster: function () { } }, p = h('p', { class: 'soru' }, g), dogru = duz(q.d);
    if (q.t === 'dinle') { p.textContent = 'Dinle ve doğru olanı seç.'; const b = simgeli(h('button', { class: 'buyukses', 'aria-label': 'Dinle' }, g), 'ses'); b.onclick = function () { oku(q.s); }; R.basla = function () { oku(q.s); }; }
    else if (q.t === 'resim') { p.textContent = ka ? 'Bu resmin Gürcücesi hangisi?' : 'Bu resmin İngilizcesi hangisi?'; h('img', { class: 'resim', src: V.resim(q.s), alt: '' }, g); }
    else if (q.t === 'sirala') { metin(p, q.s + ' ', true); h('small', { style: 'display:block;font-weight:400;color:var(--s)' }, p, 'Sözcüklere sırayla dokun.'); }
    else metin(p, q.s, q.t !== 'dinle');
    if (q.t === 'sec' || q.t === 'dinle' || q.t === 'resim') {
      const k = h('div', { class: 'sik' }, g), B = kar([q.d].concat(q.y)).map(function (o) { const b = h('button', {}, k); b.dataset.o = o; metin(b, o, false); b.onclick = function () { if (R.kilit || b.disabled) return; const d = o === q.d; b.classList.add(d ? 'd' : 'y'); if (!d) b.disabled = true; if (d && o[0] === '{' && q.t !== 'dinle') oku(o); else if (q.t === 'dinle' && d) oku(q.s); yanit(d); }; return b; });
      R.goster = function () { B.forEach(function (b) { b.disabled = true; if (b.dataset.o === q.d) b.classList.add('d'); }); };
    } else if (q.t === 'sirala') {
      const son = (dogru.match(/[.!?…]+$/) || [''])[0], D = dogru.slice(0, dogru.length - son.length).split(' '), dz = h('div', { class: 'dizi' }, g), ts = h('div', { class: 'tasl' }, g);
      kar(D.concat(q.y.map(duz))).forEach(function (w) { const b = h('button', { lang: V.dil }, ts, w); b.onclick = function () { if (R.kilit) return; (b.parentNode === ts ? dz : ts).append(b); den.disabled = !dz.firstChild; }; });
      const den = h('button', { class: 'ana', 'data-is': 'denetle' }, g, 'Denetle'); den.disabled = true; den.style.width = '100%'; den.onclick = function () { if (R.kilit) return; const d = Array.from(dz.children).map(function (b) { return b.textContent; }).join(' ') === D.join(' '); if (d) oku(dogru); yanit(d); }; R.goster = function () { den.hidden = true; }; R.dogru = q.d;
    } else if (q.t === 'yaz') {
      let y = '', gor; const den = h('button', { class: 'ana', 'data-is': 'denetle' }, null, 'Denetle'); den.disabled = true; den.style.width = '100%';
      const kontrol = function () { if (R.kilit || !y.trim()) return; const d = temiz(y) === temiz(q.d); if (d) oku(dogru); yanit(d); }; den.onclick = kontrol;
      if (ka) {
        gor = h('div', { class: 'yazi', lang: 'ka', 'aria-live': 'polite' }, g); const L = ders.harfler || '', yeter = Array.from(dogru).every(function (c) { return ALF.indexOf(c) < 0 || L.indexOf(c) >= 0; }), kl = h('div', { class: 'klavye' }, g), ek = function (c) { if (R.kilit) return; y = c === '⌫' ? Array.from(y).slice(0, -1).join('') : y + c; gor.textContent = y; den.disabled = !y.trim(); };
        Array.from(ALF).filter(function (c) { return !yeter || L.indexOf(c) >= 0; }).forEach(function (c) { h('button', { lang: 'ka', 'data-c': c }, kl, c).onclick = function () { ek(c); }; });
        if (dogru.indexOf(' ') > 0) h('button', { class: 'gen', 'data-c': ' ' }, kl, 'boşluk').onclick = function () { ek(' '); }; if (/-/.test(dogru)) h('button', { 'data-c': '-' }, kl, '-').onclick = function () { ek('-'); }; h('button', { class: 'gen', 'data-c': '⌫' }, kl, 'Sil').onclick = function () { ek('⌫'); };
        R.tus = function (e) { if (e.key === 'Backspace') { e.preventDefault(); ek('⌫'); } else if (e.key === 'Enter') kontrol(); else if (ALF.indexOf(e.key) >= 0 && e.key.length === 1 || e.key === ' ') { e.preventDefault(); ek(e.key); } };
      } else { gor = h('input', { class: 'yazi', type: 'text', lang: 'en', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', 'aria-label': 'Yanıtın' }, g); gor.oninput = function () { y = gor.value; den.disabled = !y.trim(); }; gor.onkeydown = function (e) { if (e.key === 'Enter') kontrol(); }; }
      g.append(den); R.goster = function () { den.hidden = true; if (gor.disabled !== undefined) gor.disabled = true; }; R.dogru = q.d; R.yaz = function (t) { if (ka) Array.from(t).forEach(function (c) { kok.querySelector('[data-c="' + c + '"]').click(); }); else { gor.value = t; gor.oninput(); } };
    } else {
      const C = q.d.split(';').map(function (x) { const i = x.indexOf('='); return [x.slice(0, i), x.slice(i + 1)]; }), k = h('div', { class: 'es' }, g), sag = kar(C.map(function (c) { return c[1]; })), sol = kar(C.map(function (c) { return c[0]; })); let sec = null, kalan = C.length, hata = 0;
      const yap = function (o, yan) { const b = h('button', {}, k); b.dataset.o = o; b.dataset.y = yan; metin(b, o, false); b.onclick = function () {
        if (R.kilit || b.disabled) return; if (o[0] === '{') oku(o); if (!sec || sec.dataset.y === String(yan)) { if (sec) sec.classList.remove('sec'); sec = b; b.classList.add('sec'); return; }
        const s = sec, a = yan ? s.dataset.o : o, z = yan ? o : s.dataset.o, d = C.some(function (c) { return c[0] === a && c[1] === z; }); sec = null; s.classList.remove('sec'); [s, b].forEach(function (x) { x.classList.add(d ? 'd' : 'y'); if (d) x.disabled = true; });
        if (d) { if (!--kalan) yanit(hata === 0); } else { hata++; setTimeout(function () { s.classList.remove('y'); b.classList.remove('y'); }, 600); if (R.yanlis) R.yanlis(); } }; };
      for (let i = 0; i < C.length; i++) { yap(sol[i], 0); yap(sag[i], 1); } R.C = C; R.bitince = true;
    }
    return R;
  }

  /* ---- akış ---- */
  const ADIM = [], SP = ders.izle ? sayfala(ders.izle) : []; SP.forEach(function (p) { ADIM.push({ t: 'izle', p: p }); }); (ders.dene || []).forEach(function (q, i) { ADIM.push({ t: 'dene', q: q, i: i, n: ders.dene.length }); }); (ders.test || []).forEach(function (q, i) { ADIM.push({ t: 'test', q: q, i: i, n: ders.test.length }); });
  const gecme = S.gecme || 4; let govde, alt, R = null; const testBas = ADIM.findIndex(function (a) { return a.t === 'test'; });
  function temizle() { okuma++; Ses.dur(); kapatAnlam(); if (hy) { hy.kapat(); hy = null; } R = null; kok.textContent = ''; }
  function cerceve(oran, bol) {
    const u = h('div', { class: 'ust' }, kok), g = simgeli(h('button', { 'aria-label': 'Dersten çık', 'data-is': 'cik' }, u), 'kapat'); g.onclick = function () { temizle(); if (S.cik) S.cik(); }; const d = h('div', {}, u); h('small', {}, d, S.ust || ''); metin(h('b', {}, d), ders.ad || '', false);
    h('i', {}, h('div', { class: 'yolda', role: 'presentation' }, kok)).style.transform = 'scaleX(' + oran + ')'; if (bol) h('p', { class: 'bol' }, kok, bol); govde = h('div', {}, kok); alt = h('div', {}, h('div', { class: 'alt' }, kok));
  }
  const altDugme = function (yazi, is, f, c) { const b = h('button', { class: c || '', 'data-is': is }, alt, yazi); b.onclick = f; return b; };
  function git(i) { sira = i; temizle(); if (i >= ADIM.length) { bitis(); return; } const a = ADIM[i]; if (i === testBas) puan = 0; window.scrollTo(0, 0);
    cerceve(i / ADIM.length, a.t === 'izle' ? 'İzle · ' + (i + 1) + ' / ' + SP.length : a.t === 'dene' ? 'Sen dene · ' + (a.i + 1) + ' / ' + a.n : (S.testAdi || 'Konu testi') + ' · ' + (a.i + 1) + ' / ' + a.n);
    if (a.t === 'izle') { izleSayfa(a.p); if (i > 0) altDugme('Geri', 'geri', function () { git(i - 1); }, 'az'); altDugme(i + 1 < SP.length ? 'İleri' : 'Sen dene', 'ileri', function () { git(i + 1); }, 'ana'); return; }
    const test = a.t === 'test'; let ilk = true; const dv = altDugme('Devam', 'devam', function () { git(i + 1); }, 'ana'); dv.disabled = true;
    const kutu = h('div', {}, govde), gb = h('div', { class: 'geri', 'aria-live': 'polite', hidden: '' }, govde);
    const yaz = function (c, bas, dogru, ac) { gb.hidden = false; gb.className = 'geri ' + c; gb.textContent = ''; simgeli(h('b', { class: 'bas' }, gb), c === 'd' ? 'tamam' : 'yanlis', bas); if (dogru) { const p = h('p', {}, gb); p.append('Doğrusu: '); metin(p, dogru, true); } if (ac) metin(h('p', {}, gb), ac, true); gb.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); };
    R = soruKur(kutu, a.q, function (d) {
      if (d) { R.kilit = true; R.goster(); if (test) puan++; yaz('d', test || ilk ? 'Doğru!' : 'Şimdi oldu!', null, a.q.a); dv.disabled = false; dv.focus({ preventScroll: true }); }
      else if (test || R.bitince) { R.kilit = true; R.goster(); yaz(test ? 'y' : 'd', test ? 'Bu olmadı.' : 'Tamamladın!', test && R.dogru, a.q.a); dv.disabled = false; }
      else { ilk = false; yaz('', 'İpucu', null, a.q.a); }
    }); R.q = a.q; if (R.basla) setTimeout(function () { if (sira === i && R && R.q === a.q) R.basla(); }, 350);
  }
  function bitis() {
    const n = ADIM.length - testBas, gecti = puan >= gecme; cerceve(1, ''); const s = h('div', { class: 'sonuc' + (gecti ? '' : ' kaldi') }, govde); const bs = bitisSimge(s, puan === n, gecti); if (gecti && S.rozet) { bs.textContent = ''; h('img', { src: S.rozet, alt: 'Düzey rozeti', class: 'brozet' }, bs); } h('div', { class: 'puan' }, s, puan + ' / ' + n); h('p', { class: 'soru' }, s, gecti ? (S.gectiYazi || 'Tebrikler, dersi geçtin!') : (puan >= gecme - 1 ? 'Az kaldı!' : 'Konuyu bir daha izleyip yeniden dene.') + ' Geçmek için ' + gecme + ' doğru gerekiyor.');
    if (gecti) { const bt = function () { temizle(); if (S.bitti) S.bitti(true, puan); }; altDugme('Bitir', 'bitir', bt, S.sonraki ? 'az' : 'ana'); if (S.sonraki) altDugme(S.sonraki.yazi || 'Sonraki ders', 'sonraki', function () { temizle(); S.sonraki.git(); }, 'ana'); } else { if (SP.length) altDugme('Konuyu izle', 'bastan', function () { git(0); }); altDugme('Testi yinele', 'yinele', function () { git(testBas); }, 'ana'); }
    if (S.sonuc) S.sonuc(gecti, puan);
  }
  function tus(e) { if (R && R.tus && !R.kilit && !e.ctrlKey && !e.metaKey && !e.altKey && !/INPUT|BUTTON/.test(e.target.tagName || '')) R.tus(e); } document.addEventListener('keydown', tus);
  git(0);
  return { adim: ADIM, git: git, get sira() { return sira; }, get soru() { return R; }, get puan() { return puan; }, get hy() { return hy; }, kapat: function () { temizle(); document.removeEventListener('keydown', tus); kok.classList.remove('drs'); } };
}
