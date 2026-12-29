'use strict';
/* Sınav Değerlendirme — arayüz */

const TOKEN = new URLSearchParams(location.search).get('t') || '';
const BK = window.SD_BACKEND || null;      // telefon ve web sürümü: arka uç tarayıcının içinde çalışır, ağ yoktur
// Web sürümünün bilgisayar hesabı da tarayıcıda çalışır ama ekranları bilgisayar düzenindedir
const PHONE = Boolean(BK) && (BK.mode || 'telefon') === 'telefon';
const ICON = BK ? 'icon.svg' : '/static/icon.svg';
const BLANK = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';
const $ = (sel, el = document) => el.querySelector(sel);
const $$ = (sel, el = document) => Array.from(el.querySelectorAll(sel));
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = (n) => (n === null || n === undefined || Number.isNaN(n)) ? '–' : Number(n).toLocaleString('tr-TR', { maximumFractionDigits: 2 });
const KEY_CANCEL = '*';
const FOLD_MAP = { ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u', â: 'a', î: 'i', û: 'u' };
const fold = (s) => String(s ?? '').replace(/İ/g, 'i').replace(/I/g, 'ı').toLowerCase().replace(/[çğıöşüâîû]/g, (c) => FOLD_MAP[c]);

const S = {
  app: null, view: 'home', exams: [], cur: null, step: 1, papers: null, pv: 'student',
  rv: null, onlyReview: false, pending: null, saveTimer: null, pollTimer: null,
  exported: null, keyNotes: [], includeAbsent: true, uploading: '', homeQ: '', paperQ: '', rep: null,
};

// ---------------------------------------------------------------- sunucu
async function api(method, path, body) {
  if (BK) return BK.api(method, path, body);
  const opt = { method, headers: { 'X-SD-Token': TOKEN } };
  if (body instanceof Blob) opt.body = body;
  else if (body !== undefined) { opt.body = JSON.stringify(body); opt.headers['Content-Type'] = 'application/json'; }
  let r;
  try { r = await fetch(path, opt); } catch (e) { throw new Error('Programla bağlantı kurulamadı. Programı kapatıp yeniden açın.'); }
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(data.error || `Beklenmeyen hata (${r.status})`);
  return data;
}
const ex = () => S.cur.exam;
const eurl = (p) => `/api/exams/${S.cur.id}${p}`;
const withToken = (u) => u + (u.includes('?') ? '&' : '?') + 't=' + encodeURIComponent(TOKEN);
const imgAttr = (u) => (BK ? `src="${BLANK}" data-sd-src="${esc(u)}"` : `src="${withToken(u)}"`);
const dlLink = (u, label) => (BK ? `<button class="btn" data-act="dl" data-url="${esc(u)}">${label}</button>` : `<a class="btn" href="${withToken(u)}">${label}</a>`);
const pathLine = (x) => (BK ? '' : `<br><span class="small">${esc(x.path)}</span>`);

function toast(msg, kind = '') {
  const el = document.createElement('div');
  el.className = 'toast ' + kind;
  el.textContent = msg;
  $('#toasts').appendChild(el);
  setTimeout(() => el.remove(), kind === 'bad' ? 9000 : 4500);
}
const fail = (e) => toast(e.message || String(e), 'bad');

function confirmBox(title, text, okLabel = 'Evet', danger = false) {
  return new Promise((resolve) => {
    $('#modal').innerHTML = `<div class="dialog" role="dialog" aria-modal="true">
      <h2>${esc(title)}</h2><p>${esc(text)}</p>
      <div class="row end"><button class="btn" data-x="no">Vazgeç</button>
      <button class="btn ${danger ? 'danger' : 'primary'}" data-x="yes">${esc(okLabel)}</button></div></div>`;
    const done = (v) => { $('#modal').innerHTML = ''; resolve(v); };
    $('#modal [data-x=yes]').onclick = () => done(true);
    $('#modal [data-x=no]').onclick = () => done(false);
    $('#modal [data-x=yes]').focus();
  });
}

// ---------------------------------------------------------------- kaydetme
function setSaved(text) { const el = $('#saved'); if (el) el.textContent = text; }

// kitapçık türü: sınavın kitapçık harfleri ('' = yok), ekranda seçili kitapçık ve onun anahtarı
const BKS = () => (S.cur && S.cur.booklets) || '';
const curBk = () => { const b = BKS(); if (!b) return ''; if (!S.kb || !b.includes(S.kb)) S.kb = b[0]; return S.kb; };
const keyOf = (b) => { const e = ex(); return (!b || b === 'A') ? e.key : ((e.keys && e.keys[b]) || e.key.map(() => '')); };
const keyPatch = (b, key) => ((!b || b === 'A') ? { key } : { keys: { ...(ex().keys || {}), [b]: key } });
function setKeyLocal(b, key) { if (!b || b === 'A') ex().key = key; else ex().keys = { ...(ex().keys || {}), [b]: key }; }
function setSettings(payload) { S.set = payload.settings; S.setMeta = payload; }

function applyPayload(payload) {
  S.cur = payload;
  if (S.pending) {
    if (S.pending.keys) S.cur.exam.keys = S.pending.keys;
    if (S.pending.info) Object.assign(S.cur.exam.info, S.pending.info);
    if (S.pending.questions) S.cur.exam.questions = S.pending.questions;
    if (S.pending.key) S.cur.exam.key = S.pending.key;
  }
}

function queueSave(patch, delay = 600) {
  S.pending = S.pending || {};
  if (patch.info) S.pending.info = Object.assign(S.pending.info || {}, patch.info);
  if (patch.questions) S.pending.questions = patch.questions;
  if (patch.key) S.pending.key = patch.key;
  if (patch.keys) S.pending.keys = patch.keys;
  setSaved('Kaydediliyor…');
  clearTimeout(S.saveTimer);
  S.saveTimer = setTimeout(flushSave, delay);
}

async function flushSave() {
  clearTimeout(S.saveTimer);
  if (!S.pending || !S.cur) return;
  const patch = S.pending;
  S.pending = null;
  try {
    applyPayload(await api('PUT', eurl(''), patch));
    setSaved('Kaydedildi');
    refreshSide();
  } catch (e) { setSaved('Kaydedilemedi'); fail(e); }
}

async function saveNow(patch) {
  await flushSave();
  setSaved('Kaydediliyor…');
  try { applyPayload(await api('PUT', eurl(''), patch)); setSaved('Kaydedildi'); }
  catch (e) { setSaved('Kaydedilemedi'); fail(e); applyPayload(await api('GET', eurl(''))); }
  render();
}

// ---------------------------------------------------------------- ana sayfa
function examListHTML() {
  const tokens = fold(S.homeQ).split(/\s+/).filter(Boolean);
  const exams = S.exams.filter((e) => tokens.every((t) => (e.search || fold(e.title)).includes(t)));
  if (!exams.length) return '<div class="notice info">Aramaya uyan sınav yok.</div>';
  return exams.map((e) => `
    <div class="exam-item" data-act="open-exam" data-id="${esc(e.id)}" tabindex="0">
      <div><h3>${esc(e.title)}</h3>
        <div class="muted small">${(e.external ? [e.tarih, 'Notlar Excel\'den aktarıldı', `${e.n_papers} öğrenci`] : [e.tarih, `${e.n_questions} soru`, `${e.n_papers} kâğıt okundu`]).filter(Boolean).map(esc).join(' &nbsp;|&nbsp; ')}</div></div>
      <div class="row">
        <button class="btn small" data-act="copy-exam" data-id="${esc(e.id)}" title="Aynı tanımla, kâğıtsız yeni bir sınav açar">Kopyasını aç</button>
        <button class="btn small danger" data-act="delete-exam" data-id="${esc(e.id)}" data-title="${esc(e.title)}">Sil</button>
      </div>
    </div>`).join('');
}

function homeHTML() {
  const empty = `<div class="empty">
      <div class="bubs"><span class="bub static">A</span><span class="bub static on">B</span><span class="bub static">C</span><span class="bub static">D</span><span class="bub static">E</span></div>
      <h2>Henüz sınav yok</h2>
      <p class="muted" style="margin:8px auto 18px;max-width:56ch">Bir sınav tanımlayın; program o sınava özel cevap formunu ve cevap anahtarı şablonunu üretir, taranan kâğıtları okuyup Excel raporunu hazırlar.</p>
      <button class="btn primary" data-act="new-exam">İlk sınavı tanımla</button></div>`;
  return `<div class="home">
    <div class="home-head">
      <div class="brand"><img src="${ICON}" alt=""><div><h1>Sınav Değerlendirme</h1>
        <div class="muted small">Sürüm ${esc(S.app.version)} &nbsp;|&nbsp; ${BK ? esc(BK.where || 'Sınavlar bu telefonda saklanır; internet gerekmez') : 'Sınavlar şu klasörde saklanır: ' + esc(S.app.data_root)}</div></div></div>
      <div class="spacer"></div>
      ${S.exams.length ? '<button class="btn" data-act="grades">Ders notları</button><button class="btn" data-act="reports">Raporlar ve arama</button>' : ''}
      <button class="btn" data-act="settings">Ayarlar</button>
      <button class="btn" data-act="help">Yardım</button>
      <button class="btn" data-act="about">Hakkında</button>
      ${S.exams.length ? '<button class="btn primary" data-act="new-exam">Yeni sınav</button>' : ''}
    </div>
    ${S.exams.length ? `<input type="search" id="home-q" value="${esc(S.homeQ)}" placeholder="Sınavlarda ara: ders, sınav türü, bölüm, dönem, tarih, öğretim elemanı…" style="margin-bottom:14px">
      <div class="exam-list" id="exam-list">${examListHTML()}</div>` : empty}
  </div>`;
}

// Yardım: kullanım kılavuzu (PDF).  Bilgisayarda yeni sekmede, telefonda uygulamanın içinde açılır.
function openHelp() {
  $('#modal').innerHTML = '';
  if (BK) return BK.viewPdf('/api/help.pdf', 'Kılavuz').catch(fail);
  if (!window.open(withToken('/api/help.pdf'), '_blank')) toast('Kılavuz açılamadı; tarayıcınız yeni sekmeyi engelledi.', 'bad');
}

function aboutDialog() {
  $('#modal').innerHTML = `<div class="dialog about" role="dialog" aria-modal="true" aria-label="Hakkında">
    <div class="brand"><img src="${ICON}" alt=""><div><h2>Sınav Değerlendirme</h2><div class="muted small">Sürüm ${esc(S.app.version)}</div></div></div>
    <p>${esc(S.app.about || '')}</p>
    <div class="row end"><button class="btn" data-act="help">Kullanım kılavuzu</button><button class="btn primary" data-x="close">Kapat</button></div></div>`;
  $('#modal [data-x=close]').onclick = () => { $('#modal').innerHTML = ''; };
  $('#modal [data-x=close]').focus();
}

function newExamDialog() {
  const today = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  $('#modal').innerHTML = `<div class="dialog" role="dialog" aria-modal="true">
    <h2>Yeni sınav</h2>
    <div style="display:grid;gap:8px;margin-bottom:16px">
      <label class="row" style="gap:8px;flex-wrap:nowrap;align-items:flex-start"><input type="radio" name="n-kind" value="optik" checked style="margin-top:4px"> <span><b>Optik formla okunacak</b><br><span class="muted small">Çoktan seçmeli ve doğru–yanlış sınavlar; program formu üretir, kâğıtları okur.</span></span></label>
      <label class="row" style="gap:8px;flex-wrap:nowrap;align-items:flex-start"><input type="radio" name="n-kind" value="dis" style="margin-top:4px"> <span><b>Notları Excel'den aktarılacak</b><br><span class="muted small">Klasik sınav, ödev, uygulama gibi elle değerlendirilen sınavlar; notlar ders notu hesabına girer.</span></span></label>
    </div>
    <div class="grid c2">
      <label class="f"><span>Ders kodu</span><input type="text" id="n-kod" placeholder="BNK101"></label>
      <label class="f"><span>Ders adı</span><input type="text" id="n-ad" placeholder="Bankacılığa Giriş"></label>
      <label class="f"><span>Sınav türü</span><select id="n-tur">${S.app.sinav_turleri.map((t) => `<option>${esc(t)}</option>`).join('')}</select></label>
      <div class="grid c2" style="gap:10px"><label class="f"><span>Tarih</span><input type="date" id="n-tarih" value="${today}"></label>
        <label class="f"><span>Saat</span><input type="time" id="n-saat"></label></div>
      <label class="f"><span>Soru sayısı</span><input type="number" id="n-soru" min="1" max="150" value="20"></label>
      <label class="f"><span>Şık sayısı</span><select id="n-sik"><option value="5">5 (A–E)</option><option value="4">4 (A–D)</option><option value="3">3 (A–C)</option><option value="2">2 (A–B)</option></select></label>
    </div>
    <p class="muted small" style="margin-top:12px">Soru sayısını, puanları ve doğru–yanlış sorularını bir sonraki adımda değiştirebilirsiniz.</p>
    <div class="row end"><button class="btn" data-act="close-modal">Vazgeç</button><button class="btn primary" data-act="create-exam">Sınavı oluştur</button></div>
  </div>`;
  $('#n-kod').focus();
}

// ---------------------------------------------------------------- kabuk
const STEPS = [
  [1, 'Sınav bilgileri'], [2, 'Sorular ve formlar'], [3, 'Cevap anahtarı'],
  [4, 'Sınıf listesi'], [5, 'Kâğıtlar'], [6, 'Excel raporu'],
];

const STEPS_EXT = [[1, 'Sınav bilgileri'], [2, 'Notlar']];
const steps = () => (S.cur && S.cur.external) ? STEPS_EXT : STEPS;

function stepState(n) {
  const e = ex(), c = S.cur;
  if (c.external && n === 2) { const k = (e.scores || []).length; return [k > 0, k ? `${k} öğrencinin notu` : 'Excel\'den aktarılacak']; }
  const total = fmt(c.total_points);
  switch (n) {
    case 1: return [Boolean(e.info.ders_kodu || e.info.ders_adi), [e.info.ders_kodu, c.exam.info.tarih ? dateTR(e.info.tarih) : ''].filter(Boolean).join(', ') || 'Ders, tarih, saat'];
    case 2: return [true, `${e.questions.length} soru, ${total} puan`];
    case 3: { const m = (BKS() ? Array.from(BKS()) : ['']).reduce((a, b) => a + keyOf(b).filter((k) => !k).length, 0); return [m === 0, m === 0 ? 'Tamam' : `${m} soru işaretlenmedi`]; }
    case 4: return [e.roster.length > 0, e.roster.length ? `${e.roster.length} öğrenci` : 'İsteğe bağlı'];
    case 5: return [c.n_papers > 0, c.n_papers ? `${c.n_papers} kâğıt okundu` : 'Henüz kâğıt yok'];
    default: return [Boolean(S.exported), S.exported ? 'Oluşturuldu' : ''];
  }
}
const dateTR = (v) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v || ''); return m ? `${m[3]}.${m[2]}.${m[1]}` : (v || ''); };

function sideHTML() {
  return `<div class="brand"><img src="${ICON}" alt=""><span>Sınav Değerlendirme</span></div>
    ${PHONE ? '<button class="btn small back" data-act="home" aria-label="Bütün sınavlara dön">‹ Sınavlar</button>' : ''}
    <ol class="steps">${steps().map(([n, t]) => { const [done, sub] = stepState(n); return `
      <li><button class="step ${S.step === n ? 'active' : ''}" data-act="step" data-step="${n}">
        <span class="bub static ${done ? 'on' : ''}">${n}</span>
        <span><span class="t">${t}</span><br><span class="s">${esc(sub)}</span></span></button></li>`; }).join('')}</ol>
    <div class="foot">
      <button class="btn" data-act="home">Bütün sınavlar</button>
      ${S.app.can_open ? '<button class="btn" data-act="open-folder">Sınav klasörünü aç</button>' : ''}
      <button class="btn" data-act="help">Yardım</button>
    </div>`;
}
function refreshSide() { const el = $('#side'); if (el && S.cur) el.innerHTML = sideHTML(); const t = $('#title'); if (t && S.cur) t.textContent = S.cur.title; }

function shellHTML() {
  const e = ex();
  const sub = [e.info.sinav_turu, dateTR(e.info.tarih), e.info.saat].filter(Boolean).join(' &nbsp;|&nbsp; ');
  const body = (S.cur.external ? [null, stepInfo, stepScores] : [null, stepInfo, stepQuestions, stepKey, stepRoster, stepPapers, stepReport])[S.step]();
  return `<div class="shell"><nav class="side" id="side">${sideHTML()}</nav>
    <main class="main"><div class="topbar"><div><h1 id="title">${esc(S.cur.title)}</h1><div class="sub">${sub}</div></div>
      <div class="spacer"></div><div class="saved" id="saved"></div></div>${body}</main></div>`;
}

function navFoot() {
  const st = steps(), last = st[st.length - 1][0];
  const prev = S.step > 1 ? `<button class="btn" data-act="step" data-step="${S.step - 1}">Geri</button>` : '';
  const next = S.step < last ? `<button class="btn primary" data-act="step" data-step="${S.step + 1}">Devam: ${st[S.step][1]}</button>` : '';
  return `<div class="nav-foot">${prev}${next}</div>`;
}

// ---------------------------------------------------------------- 1: bilgiler
function stepInfo() {
  const i = ex().info;
  const inp = (k, label, type = 'text', extra = '') => `<label class="f"><span>${label}</span><input type="${type}" data-info="${k}" value="${esc(i[k])}" ${extra}></label>`;
  return `<div class="card"><h2>Sınav bilgileri</h2>
    <p class="lead">Bu bilgiler cevap formunun ve cevap anahtarının başlığına, ayrıca Excel raporuna yazılır. Boş bıraktığınız alanlar formda boş çıkar.</p>
    <div class="grid c4">
      <div class="span2">${inp('birim', 'Üniversite / okul', 'text', 'placeholder="… Üniversitesi … Meslek Yüksekokulu"')}</div>
      <div class="span2">${inp('bolum', 'Bölüm')}</div>
      <div class="span2">${inp('program', 'Program')}</div>
      ${inp('ders_kodu', 'Ders kodu')}
      <label class="f"><span>Sınav türü</span><select data-info="sinav_turu">${S.app.sinav_turleri.map((t) => `<option ${t === i.sinav_turu ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></label>
      <div class="span2">${inp('ders_adi', 'Ders adı')}</div>
      <div class="span2">${inp('sinav_adi', 'Sınav tanımı', 'text', 'placeholder="İsteğe bağlı açıklama, ör. 1. Ara Sınav (A grubu)"')}</div>
      ${inp('tarih', 'Sınav tarihi', 'date')}
      ${inp('saat', 'Sınav saati', 'time')}
      ${inp('sure', 'Süre (dakika)', 'text', 'inputmode="numeric"')}
      ${inp('derslik', 'Derslik')}
      ${inp('akademik_yil', 'Akademik yıl', 'text', 'placeholder="2026-2027"')}
      <label class="f"><span>Dönem</span><select data-info="donem">${['', 'Güz', 'Bahar', 'Yaz'].map((t) => `<option ${t === i.donem ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
      <div class="span2"></div>
      <label class="f"><span>Unvan</span><input type="text" data-info="unvan" list="unvanlar" value="${esc(i.unvan)}" placeholder="Seçin ya da yazın">
        <datalist id="unvanlar">${(S.app.unvanlar || []).map((u) => `<option value="${esc(u)}"></option>`).join('')}</datalist></label>
      <div class="span3">${inp('ogretim_elemani', 'Öğretim elemanının adı soyadı')}</div>
      <div class="span4">${inp('aciklama', 'Açıklama (yalnızca raporda görünür)')}</div>
    </div></div>${navFoot()}`;
}

// ---------------------------------------------------------------- 2: sorular
function stepQuestions() {
  const e = ex(), n = e.questions.length, locked = S.cur.n_papers > 0;
  const rows = e.questions.map((q, i) => `<tr>
      <td class="num"><b>${i + 1}</b></td>
      <td><span class="seg"><button class="${q.type !== 'T' ? 'on' : ''}" data-act="qtype" data-i="${i}" data-type="M" ${locked ? 'disabled' : ''}>Çoktan seçmeli</button><button class="${q.type === 'T' ? 'on' : ''}" data-act="qtype" data-i="${i}" data-type="T" ${locked ? 'disabled' : ''}>Doğru–Yanlış</button></span></td>
      <td><input type="number" step="any" min="0" data-qpoints="${i}" value="${Number(Number(q.points).toFixed(4))}"></td></tr>`).join('');
  const dis = locked ? 'disabled' : '';
  return `<div class="cols wide-left"><div>
    <div class="card"><h2>Soru yapısı</h2>
      <p class="lead">Soru sayısını değiştirdiğinizde öğrenci formu da cevap anahtarı şablonu da kendiliğinden yeniden düzenlenir.</p>
      ${locked ? '<div class="notice warn">Bu sınav için kâğıt okundu. Soru sayısı, şık sayısı, soru türü, numara hanesi ve kitapçık türü artık değiştirilemez; puanları değiştirebilirsiniz. Yapıyı değiştirmek için “Kâğıtlar” adımında okunan kâğıtları silin.</div>' : ''}
      <div class="grid c3">
        <label class="f"><span>Soru sayısı (en fazla ${S.cur.capacity})</span>
          <span class="stepper"><button data-act="qcount" data-d="-1" ${dis} aria-label="Bir azalt">−</button><input type="number" id="qcount" min="1" max="${S.cur.capacity}" value="${n}" ${dis}><button data-act="qcount" data-d="1" ${dis} aria-label="Bir artır">+</button></span></label>
        <label class="f"><span>Çoktan seçmeli sorularda şık sayısı</span><select id="nopt" ${dis}>${[5, 4, 3, 2].map((k) => `<option value="${k}" ${k === e.n_options ? 'selected' : ''}>${k} (A–${'ABCDE'[k - 1]})</option>`).join('')}</select></label>
        <label class="f"><span>Öğrenci numarası kaç haneli?</span><input type="number" id="iddig" min="1" max="${S.app.max_id_digits}" value="${e.id_digits}" ${dis}></label>
        <label class="f"><span>Kitapçık türü</span><select id="nbk" ${dis}>${[[1, 'Tek (T hazır işaretli)'], [2, 'A, B'], [3, 'A, B, C'], [4, 'A, B, C, D']].map(([v, t]) => `<option value="${v}" ${v === (e.booklets || 1) ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
      </div>${BKS() ? '<p class="muted small" style="margin-top:10px">Öğrenci formda kitapçık türünü işaretler; her kitapçığın cevap anahtarı “Cevap anahtarı” adımında ayrı girilir ve kâğıt kendi kitapçığının anahtarıyla puanlanır.</p>' : ''}</div>
    <div class="card"><h2>Sorular ve puanlar</h2>
      <p class="lead">Toplam <b id="ptotal">${fmt(S.cur.total_points)}</b> puan. Her sorunun türünü ve puanını ayrı ayrı belirleyebilirsiniz.</p>
      <div class="row" style="margin-bottom:10px">
        <span>Puanları eşit dağıt, toplam</span><input type="number" id="eqtotal" value="100" style="width:90px"><button class="btn small" data-act="equalize">Dağıt</button>
      </div>
      <div class="row" style="margin-bottom:12px">
        <span>Soru</span><input type="number" id="bfrom" min="1" max="${n}" value="1" style="width:74px"><span>ile</span>
        <input type="number" id="bto" min="1" max="${n}" value="${n}" style="width:74px"><span>arası:</span>
        <select id="btype" style="width:auto" ${dis}><option value="">türü değiştirme</option><option value="M">çoktan seçmeli yap</option><option value="T">doğru–yanlış yap</option></select>
        <input type="number" id="bpoints" step="any" min="0" placeholder="puan" style="width:90px">
        <button class="btn small" data-act="bulk">Uygula</button>
      </div>
      <div class="scroll"><table class="qtable"><thead><tr><th style="width:70px">Soru</th><th>Tür</th><th style="width:130px">Puan</th></tr></thead><tbody>${rows}</tbody></table></div>
    </div>${navFoot()}</div>
    <div class="card"><h2>Formlar</h2>
      <p class="lead">Öğrenci formunu çoğaltıp sınavda dağıtın. Cevap anahtarı şablonunu doldurup taratın ya da fotoğrafını çekin.</p>
      <div class="row" style="margin-bottom:14px">
        <button class="btn primary" data-act="form" data-kind="student">Öğrenci formunu aç (PDF)</button>
        <button class="btn" data-act="form" data-kind="key">Cevap anahtarı şablonunu aç (PDF)</button>
      </div>
      <div class="row" style="margin-bottom:14px"><button class="btn small" data-act="form" data-kind="personal" ${e.roster.length ? '' : 'disabled'} title="Her öğrenci için adı basılı, numarası kodlanmış ayrı bir sayfa üretir">Kişiye özel formlar (sınıf listesinden)</button>
        ${e.roster.length ? '' : '<span class="muted small">Önce sınıf listesini yükleyin.</span>'}</div>
      <div class="tabs"><button class="${S.pv === 'student' ? 'on' : ''}" data-act="pv" data-kind="student">Öğrenci formu</button><button class="${S.pv === 'key' ? 'on' : ''}" data-act="pv" data-kind="key">Cevap anahtarı şablonu</button></div>
      <div class="preview"><img alt="Form önizlemesi" ${imgAttr(eurl('/form.png?kind=' + S.pv + '&v=' + encodeURIComponent(e.updated)))}></div>
      <p class="muted small" style="margin-top:10px">Yazdırırken ölçeği “Gerçek boyut” ya da “Sayfaya sığdır” bırakabilirsiniz; köşelerdeki dört karenin çıktıda tam görünmesi yeterlidir.</p>
    </div></div>`;
}

function setQuestionCount(n) {
  const e = ex();
  n = Math.max(1, Math.min(S.cur.capacity, Math.round(Number(n) || 1)));
  const qs = e.questions.slice(0, n).map((q) => ({ ...q }));
  const last = qs.length ? qs[qs.length - 1].points : 0;
  while (qs.length < n) qs.push({ type: 'M', points: last });
  return saveNow({ questions: qs });
}

// ---------------------------------------------------------------- 3: cevap anahtarı
function keyRowHTML(q) {
  const k = keyOf(curBk())[q] || '', opts = S.cur.layout.options[q];
  const cancelled = k === KEY_CANCEL;
  return `<div class="krow ${k ? '' : 'missing'}" data-krow="${q}"><span class="n">${q + 1}</span>
    ${Array.from(opts).map((ch) => `<button class="bub ${k === ch ? 'on' : ''}" data-act="key" data-q="${q}" data-ch="${ch}" aria-pressed="${k === ch}" aria-label="${q + 1}. soru ${ch}">${ch}</button>`).join('')}
    <button class="cancel ${cancelled ? 'on' : ''}" data-act="key" data-q="${q}" data-ch="${KEY_CANCEL}" title="İptal edilen soruda herkes tam puan alır">İptal</button></div>`;
}
function keyStatusHTML() {
  const b = curBk(), key = keyOf(b), missing = [], pre = b ? `${b} kitapçığı: ` : '';
  key.forEach((k, q) => { if (!k) missing.push(q + 1); });
  const cancelled = key.filter((k) => k === KEY_CANCEL).length;
  if (!missing.length) return `<div class="notice ok">${pre}${b ? 'c' : 'C'}evap anahtarı tamam: ${key.length} sorunun hepsi belirlendi${cancelled ? ` (${cancelled} soru iptal)` : ''}.</div>`;
  return `<div class="notice warn">${pre}${missing.length} sorunun doğru cevabı belirlenmedi: ${missing.slice(0, 30).join(', ')}${missing.length > 30 ? ' …' : ''}</div>`;
}
function keyTabsHTML() {
  if (!BKS()) return '';
  const cur = curBk();
  return `<div class="tabs" id="keytabs" style="margin-bottom:12px">${Array.from(BKS()).map((b) => {
    const m = keyOf(b).filter((k) => !k).length;
    return `<button class="${b === cur ? 'on' : ''}" data-act="key-bk" data-b="${b}">${b} kitapçığı ${m ? `<span class="muted small">(${m} eksik)</span>` : '✓'}</button>`;
  }).join('')}</div>`;
}
function stepKey() {
  const e = ex(), bk = curBk(), n = keyOf(bk).length, rows = S.cur.layout.rows;
  const hasImg = bk ? (S.cur.key_images || {})[bk] : S.cur.has_key_image;
  const notes = S.keyNotes.length ? `<div class="notice warn">Okuma sırasında dikkat edilmesi gerekenler:<ul>${S.keyNotes.map((t) => `<li>${esc(t)}</li>`).join('')}</ul></div>` : '';
  const img = hasImg ? `<div class="card"><h2>Yüklenen cevap anahtarı${bk ? ' – ' + bk + ' kitapçığı' : ''}</h2><p class="lead">Programın okuduğu sayfa. Soldaki işaretlerle karşılaştırın.</p>
      <div class="preview"><img alt="Yüklenen cevap anahtarı" ${imgAttr(eurl('/key.jpg?booklet=' + bk + '&v=' + encodeURIComponent(e.updated)))}></div></div>` : '';
  return `<div class="card"><h2>Cevap anahtarını yükleyin</h2>
      <p class="lead">“Sorular ve formlar” adımındaki cevap anahtarı şablonunu yazdırıp doğru şıkları doldurun, sonra taranmış PDF'ini ya da fotoğrafını buraya bırakın. İsterseniz hiç dosya yüklemeden aşağıdaki yuvarlaklara tıklayarak da girebilirsiniz.${bk ? ' <b>Her kitapçık türü için ayrı şablon doldurun ve sağ üstte kitapçık türünü işaretleyin;</b> program her sayfayı kendi kitapçığına kaydeder. Hepsini tek PDF olarak da yükleyebilirsiniz.' : ''}</p>
      ${PHONE ? `<div class="drop"><strong>Doldurduğunuz şablonun fotoğrafını çekin</strong><span class="muted">Kâğıdı düz bir yere koyun; dört köşedeki kareler görünsün. PDF, fotoğraf ya da Excel / CSV dosyası da seçebilirsiniz.</span><br>
        <label class="btn primary">Kamerayla çek<input type="file" data-file="key" accept="image/*" capture="environment" hidden></label>
        <label class="btn">Dosya seç<input type="file" data-file="key" accept="image/*,application/pdf,.pdf,.xlsx,.xlsm,.csv,.txt" hidden></label>` : `<div class="drop" data-drop="key"><strong>Cevap anahtarı dosyasını buraya sürükleyin</strong><span class="muted">Doldurulmuş şablon: ${BK ? 'PDF, JPG, PNG' : 'PDF, JPG, PNG, TIFF'}. Ya da Excel / CSV: her satırda soru numarası ve doğru şık (isterseniz üçüncü sütunda puan).</span><br>
        <label class="btn primary">Dosya seç<input type="file" data-file="key" accept=".pdf,.jpg,.jpeg,.png,.tif,.tiff,.bmp,.webp,.heic,.xlsx,.xlsm,.csv,.txt" hidden></label>`}
        <button class="btn" data-act="form" data-kind="key">Şablonu aç (PDF)</button></div>
      ${notes}</div>
    <div class="cols"><div class="card"><h2>Doğru cevaplar</h2>
      ${keyTabsHTML()}
      <p class="lead">Okunan anahtar burada görünür. Yanlış okunan ya da boş kalan soruyu tıklayarak düzeltin. “İptal” seçilen soruda bütün öğrenciler tam puan alır.</p>
      <div id="keystatus">${keyStatusHTML()}</div>
      <div style="overflow:auto"><div class="keygrid" style="grid-template-rows:repeat(${rows}, auto)">${Array.from({ length: n }, (_, q) => keyRowHTML(q)).join('')}</div></div>
      <div class="row" style="margin-top:16px"><button class="btn small" data-act="form" data-kind="filled-key">Dolu cevap anahtarını PDF olarak aç</button>
        <button class="btn small danger" data-act="key-clear">Anahtarı temizle</button></div>
    </div>${img || '<div></div>'}</div>${navFoot()}`;
}

// ---------------------------------------------------------------- kamerayla okuma (USB kamera, belge kamerası, telefon kamerası)
// Sınav bir kez açılır; kâğıt kameranın altına konur.  Program formun dört köşesini görüp görüntü sabitlenince
// kareyi kendiliğinden alır, okur ve sıradaki kâğıdı bekler.  Aynı kâğıt iki kez kaydedilmez.
const CAM = { stream: null, timer: 0, busy: false, probing: false, auto: true, file: '', page: 0, state: 'wait', prev: null, steady: 0, count: 0, last: null, devices: [], deviceId: '', canvas: null, ac: null };
const camSupported = () => Boolean(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
function camDevOptions() {
  return CAM.devices.map((d, i) => `<option value="${esc(d.deviceId)}" ${d.deviceId === CAM.deviceId ? 'selected' : ''}>${esc(d.label || 'Kamera ' + (i + 1))}</option>`).join('');
}
function camStatusHTML() {
  const head = `<span><b>${CAM.count}</b> kâğıt okundu</span>`, r = CAM.last;
  if (!r) return head + '<span class="muted">Kâğıdı kameranın altına koyun; dört köşedeki siyah kareler görünsün.</span>';
  return head + `<span class="${r.kind}">${esc(r.text)}</span>`;
}
function cameraHTML() {
  return `<div class="cam" role="dialog" aria-modal="true" aria-label="Kamerayla okuma">
    <div class="cam-head"><b>Kamerayla okuma</b>
      <select id="cam-dev" aria-label="Kamera">${camDevOptions()}</select>
      <label class="row" style="gap:6px;flex-wrap:nowrap"><input type="checkbox" id="cam-auto" ${CAM.auto ? 'checked' : ''}> Otomatik çek</label>
      <span class="spacer"></span><button class="btn" data-act="cam-close">Bitir</button></div>
    <div class="cam-view"><video id="cam-video" playsinline muted></video><div id="cam-guide" class="cam-guide">Kamera açılıyor…</div></div>
    <div class="cam-foot"><div id="cam-status" class="cam-status">${camStatusHTML()}</div>
      <button class="btn go" data-act="cam-shot">Çek ve oku</button></div></div>`;
}
function camGuide(text, kind) { const g = $('#cam-guide'); if (g) { g.textContent = text; g.className = 'cam-guide ' + (kind || ''); } }
function beep(ok) {
  try {
    const A = window.AudioContext || window.webkitAudioContext;
    CAM.ac = CAM.ac || new A();
    const o = CAM.ac.createOscillator(), g = CAM.ac.createGain();
    o.frequency.value = ok ? 880 : 240; g.gain.value = 0.08;
    o.connect(g); g.connect(CAM.ac.destination); o.start(); o.stop(CAM.ac.currentTime + (ok ? 0.12 : 0.32));
  } catch (e) { /* ses yoksa sessiz devam */ }
}
function camFrame(maxW) {                      // geçerli kare (ham RGBA); maxW verilirse küçültülmüş
  const v = $('#cam-video');
  if (!v || !v.videoWidth) return null;
  const k = maxW ? Math.min(1, maxW / v.videoWidth) : 1;
  const w = Math.round(v.videoWidth * k), h = Math.round(v.videoHeight * k);
  const c = CAM.canvas || (CAM.canvas = document.createElement('canvas'));
  c.width = w; c.height = h;
  const ctx = c.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(v, 0, 0, w, h);
  return { w, h, blob: new Blob([ctx.getImageData(0, 0, w, h).data.buffer]) };
}
function camStopStream() { if (CAM.stream) { CAM.stream.getTracks().forEach((t) => t.stop()); CAM.stream = null; } }
async function camStart(deviceId) {
  camStopStream();
  const video = { width: { ideal: 3840 }, height: { ideal: 2160 } };      // kameranın verebildiği en yüksek çözünürlük
  if (deviceId) video.deviceId = { exact: deviceId }; else video.facingMode = { ideal: 'environment' };
  try { CAM.stream = await navigator.mediaDevices.getUserMedia({ audio: false, video }); } catch (e) {
    const n = e && e.name;
    throw new Error(n === 'NotAllowedError' ? 'Kamera izni verilmedi. Tarayıcının sorduğu kamera iznine “İzin ver” deyip yeniden deneyin.'
      : (n === 'NotFoundError' || n === 'OverconstrainedError') ? 'Bağlı kamera bulunamadı. Kamerayı takıp yeniden deneyin.'
        : n === 'NotReadableError' ? 'Kamera başka bir program tarafından kullanılıyor.' : 'Kamera açılamadı: ' + (e && e.message || e));
  }
  const v = $('#cam-video');
  v.srcObject = CAM.stream;
  await v.play().catch(() => {});
  const track = CAM.stream.getVideoTracks()[0];
  CAM.deviceId = (track.getSettings && track.getSettings().deviceId) || deviceId || '';
  CAM.devices = (await navigator.mediaDevices.enumerateDevices()).filter((d) => d.kind === 'videoinput');
  const sel = $('#cam-dev'); if (sel) sel.innerHTML = camDevOptions();
  CAM.prev = null; CAM.steady = 0; CAM.state = 'wait';
  camGuide('Form bekleniyor…');
}
async function openCamera() {
  if (!camSupported()) return toast('Bu tarayıcı kameraya erişemiyor.', 'bad');
  await flushSave();
  Object.assign(CAM, { busy: false, probing: false, state: 'wait', prev: null, steady: 0, count: 0, last: null, page: 0, file: '' });
  $('#overlay').innerHTML = cameraHTML();
  try { await camStart(CAM.deviceId); } catch (e) { $('#overlay').innerHTML = ''; return fail(e); }
  if (BK && BK.prepare) BK.prepare(S.cur.id).catch(() => {});
  clearInterval(CAM.timer);
  CAM.timer = setInterval(camTick, 650);
}
async function closeCamera() {
  clearInterval(CAM.timer); CAM.timer = 0;
  camStopStream();
  if (CAM.file) await api('POST', eurl('/papers/end?name=' + encodeURIComponent(CAM.file))).catch(() => {});
  $('#overlay').innerHTML = '';
  if (BK) await BK.flush().catch(() => {});
  try { await loadPapers(); } catch (e) { fail(e); }
  if (S.step === 5) refreshPapersZone(); else render();
}
async function camShot(manual) {
  if (CAM.busy || !S.cur) return;
  CAM.busy = true;
  try {
    const f = camFrame(0);
    if (!f) throw new Error('Kamera görüntüsü henüz hazır değil.');
    camGuide('Okunuyor…', 'busy');
    if (!CAM.file) {
      const stamp = new Date().toLocaleString('tr-TR').replace(/[:/]/g, '.');
      CAM.file = (await api('POST', eurl('/papers/begin?name=' + encodeURIComponent(`Kamera ${stamp}.jpg`) + '&pages=0'))).name;
    }
    const out = await api('POST', eurl(`/papers/page?name=${encodeURIComponent(CAM.file)}&page=${CAM.page + 1}&total=0&w=${f.w}&h=${f.h}&dedupe=1&quiet=1&detail=1`), f.blob);
    if (out.code === 'ok') {
      CAM.page++; CAM.count++;
      CAM.last = { kind: out.needs_review ? 'warn' : 'ok',
        text: `${out.student_no || 'Numara okunamadı'}${out.name ? ' – ' + out.name : ''}${out.booklet ? ' – ' + out.booklet + ' kitapçığı' : ''}: ${fmt(out.total)} puan${out.needs_review ? ' (kontrol gerekli)' : ''}` };
      beep(true);
    } else if (out.code === 'duplicate') {
      CAM.last = { kind: 'warn', text: `Bu kâğıt zaten okundu (${out.student_no || 'numarasız'}); yeniden kaydedilmedi.` };
      if (manual) beep(false);
    } else {
      CAM.last = { kind: 'bad', text: out.code === 'blank' ? 'Görüntüde form yok.' : (out.error || 'Form okunamadı.') };
      if (manual) beep(false);
    }
    CAM.state = 'remove';
    camGuide(out.code === 'ok' ? 'Okundu — sıradaki kâğıdı koyun' : 'Kâğıdı düzeltip yeniden deneyin', out.code === 'ok' ? 'done' : 'warn');
  } catch (e) {
    CAM.last = { kind: 'bad', text: e.message };
    camGuide('Okunamadı', 'warn');
  } finally {
    CAM.busy = false;
    const st = $('#cam-status'); if (st) st.innerHTML = camStatusHTML();
  }
}
async function camTick() {
  const v = $('#cam-video');
  if (!v) { clearInterval(CAM.timer); CAM.timer = 0; camStopStream(); return; }
  if (CAM.busy || CAM.probing) return;
  const autoBox = $('#cam-auto');
  CAM.auto = autoBox ? autoBox.checked : CAM.auto;
  const f = camFrame(640);
  if (!f) return;
  CAM.probing = true;
  let p;
  try { p = await api('POST', `/api/camera/probe?w=${f.w}&h=${f.h}`, f.blob); } catch (e) { return; } finally { CAM.probing = false; }
  if (CAM.busy || !$('#cam-video')) return;
  const ids = Object.keys(p.centers), prev = CAM.prev;
  let moved = 1;
  if (prev) {
    const common = ids.filter((i) => prev[i]);
    if (common.length >= 3) moved = Math.max(...common.map((i) => Math.hypot(p.centers[i][0] - prev[i][0], p.centers[i][1] - prev[i][1])));
  }
  CAM.prev = ids.length >= 3 ? p.centers : null;
  if (CAM.state === 'remove') {                 // okunan kâğıt kaldırılana ya da yenisi konana kadar yeniden çekme
    if (ids.length < 3 || moved > 0.06) { CAM.state = 'wait'; CAM.steady = 0; if (ids.length < 3) camGuide('Sıradaki kâğıdı koyun'); }
    return;
  }
  if (ids.length < 3) { CAM.steady = 0; return camGuide(p.markers ? 'Formun dört köşesi de görünmeli' : 'Form bekleniyor…'); }
  const ppm = p.span ? p.span * v.videoWidth / p.span_mm : 0;      // tam çözünürlükte milimetre başına piksel
  if (ppm && ppm < 2.9) { CAM.steady = 0; return camGuide('Görüntü küçük: kâğıdı yaklaştırın ya da uzun kenarı görüntünün uzun kenarına gelecek biçimde çevirin', 'warn'); }
  if (moved > 0.012) { CAM.steady = 0; return camGuide('Sabit tutun…'); }
  CAM.steady++;
  if (!CAM.auto) return camGuide('Hazır — “Çek ve oku”ya basın', 'ready');
  if (p.markers < 4) return camGuide('Formun dört köşesi de görünmeli');
  if (CAM.steady >= 2) { CAM.steady = 0; camShot(false); } else camGuide('Sabit tutun…', 'ready');
}
document.addEventListener('keydown', (ev) => {       // kamera açıkken boşluk tuşu: çek ve oku
  if (CAM.timer && ev.code === 'Space' && !['SELECT', 'INPUT', 'BUTTON'].includes(ev.target.tagName)) { ev.preventDefault(); camShot(true); }
});
window.addEventListener('pagehide', camStopStream);

// ---------------------------------------------------------------- 4: sınıf listesi
function stepRoster() {
  const e = ex(), r = e.roster;
  const lens = Array.from(new Set(r.map((x) => x.no.length))).sort((a, b) => a - b);
  let lenNote = '';
  if (r.length && (lens.length > 1 || lens[0] !== e.id_digits)) {
    const fix = lens.length === 1 && S.cur.n_papers === 0 ? ` <button class="btn small" data-act="fix-digits" data-n="${lens[0]}">Hane sayısını ${lens[0]} yap</button>` : '';
    lenNote = `<div class="notice warn">Listedeki numaralar ${lens.join(' ve ')} haneli, formdaki numara alanı ${e.id_digits} haneli.${fix}</div>`;
  }
  const table = r.length ? `<div class="scroll"><table><thead><tr><th style="width:60px">Sıra</th><th style="width:180px">Öğrenci no</th><th>Adı soyadı</th></tr></thead><tbody>
      ${r.map((x, i) => `<tr><td class="num">${i + 1}</td><td class="num">${esc(x.no)}</td><td>${esc(x.ad)}</td></tr>`).join('')}</tbody></table></div>` :
    '<div class="notice info">Liste yüklenmedi. Bu adım isteğe bağlıdır: liste olmadan da kâğıtlar okunur, ancak rapordaki “Adı Soyadı” sütununu elle doldurmanız gerekir.</div>';
  return `<div class="cols"><div class="card"><h2>Sınıf listesi</h2>
      <p class="lead">Program el yazısını okumaz; öğrencinin adını, formda kodladığı numarayı bu listede arayarak bulur. Listede olmayan ya da hatalı kodlanmış numaralar ayrıca işaretlenir.</p>
      <div class="drop" data-drop="roster"><strong>Excel listesini buraya sürükleyin</strong><span class="muted">.xlsx ya da .csv — bir sütunda numara, yanında ad soyad</span><br>
        <label class="btn primary">Dosya seç<input type="file" data-file="roster" accept=".xlsx,.xlsm,.csv,.txt,.tsv,.xls" hidden></label></div>
      <h3 style="margin:18px 0 6px">Ya da listeyi yapıştırın</h3>
      <p class="muted small" style="margin-bottom:8px">Excel'de numara ve ad sütunlarını seçip kopyalayın, aşağıya yapıştırın. Her satırda bir öğrenci olmalı.</p>
      <textarea id="roster-text" placeholder="202601001&#9;Ayşe Yılmaz&#10;202601002&#9;Ömer Çelik"></textarea>
      <div class="row" style="margin-top:10px"><button class="btn primary" data-act="roster-paste">Yapıştırılan listeyi kaydet</button>
        ${r.length ? '<button class="btn danger" data-act="roster-clear">Listeyi sil</button>' : ''}</div>
    </div>
    <div class="card"><h2>${r.length ? `${r.length} öğrenci` : 'Öğrenciler'}</h2>${lenNote}${table}</div></div>${navFoot()}`;
}

// ---------------------------------------------------------------- dışarıdan not aktarma
function stepScores() {
  const e = ex(), sc = e.scores || [], max = e.external_max || 100;
  const table = sc.length ? `<div class="scroll" style="max-height:620px"><table><thead><tr><th style="width:44px">Sıra</th><th style="width:120px">Öğrenci no</th><th>Adı soyadı</th><th class="r" style="width:64px">Puan</th><th class="r" style="width:84px">100 üzerinden</th></tr></thead><tbody>
      ${sc.map((x, i) => `<tr><td class="num">${i + 1}</td><td class="num"><b>${esc(x.no)}</b></td><td>${esc(x.ad) || '<span class="muted">—</span>'}</td><td class="r num">${fmt(x.puan)}</td><td class="r num">${fmt(x.puan / max * 100)}</td></tr>`).join('')}</tbody></table></div>` :
    '<div class="notice info">Henüz not aktarılmadı.</div>';
  return `<div class="cols"><div class="card"><h2>Notları aktarın</h2>
      <p class="lead">Optik formla okunmayan sınavların (klasik sınav, ödev, uygulama) notlarını Excel'den alın. Tabloda öğrenci numarası ve puan sütunu olmalı; ad soyad sütunu varsa o da alınır. Bu notlar “Ders notları” ve “Raporlar” ekranlarında diğer sınavlarla birlikte hesaba girer.</p>
      <label class="f" style="max-width:280px;margin-bottom:14px"><span>Tam not (sınav kaç puan üzerinden?)</span><input type="number" id="ext-max" min="1" step="any" value="${esc(max)}"></label>
      <div class="drop" data-drop="scores"><strong>Excel dosyasını buraya sürükleyin</strong><span class="muted">.xlsx ya da .csv</span><br>
        <label class="btn primary">Dosya seç<input type="file" data-file="scores" accept=".xlsx,.xlsm,.csv,.txt,.tsv,.xls" hidden></label></div>
      <h3 style="margin:18px 0 6px">Ya da yapıştırın</h3>
      <p class="muted small" style="margin-bottom:8px">Excel'de numara, ad ve puan sütunlarını seçip kopyalayın, aşağıya yapıştırın.</p>
      <textarea id="scores-text" placeholder="202601001&#9;Ayşe Yılmaz&#9;85&#10;202601002&#9;Ömer Çelik&#9;70"></textarea>
      <div class="row" style="margin-top:10px"><button class="btn primary" data-act="scores-paste">Yapıştırılan notları kaydet</button>
        ${sc.length ? '<button class="btn danger" data-act="scores-clear">Notları sil</button>' : ''}</div></div>
    <div class="card"><h2>${sc.length ? `${sc.length} öğrencinin notu` : 'Notlar'}</h2>${table}</div></div>${navFoot()}`;
}
const extMax = () => Number(($('#ext-max') || {}).value) || 100;

// ---------------------------------------------------------------- 5: kâğıtlar
function stepPapers() {
  if (PHONE) {
    return `<div class="card"><h2>Sınav kâğıtlarını okutun</h2>
      <p class="lead">Alttaki <b>Kâğıt çek</b> düğmesiyle kâğıtları arka arkaya çekin; hepsi bu sınava eklenir, her kâğıt çekilir çekilmez okunur. Kâğıdı düz ve aydınlık bir yere koyup tam üstünden çekin; dört köşedeki siyah kareler görünmeli. Çok kâğıt varsa telefonun belge tarayıcısıyla tek PDF yapıp buradan yükleyebilirsiniz.</p>
      <div class="drop">
        <label class="btn big">Dosya ya da galeriden seç<input type="file" data-file="papers" multiple accept="image/*,application/pdf,.pdf" hidden></label>
        ${camSupported() ? '<button class="btn big" data-act="cam-open">Canlı kamerayla seri oku</button>' : ''}</div>
    </div><div id="pz">${papersZoneHTML()}</div>${navFoot()}
    <div class="snapbar"><label class="btn primary big">Kâğıt çek<input type="file" data-file="papers" accept="image/*" capture="environment" hidden></label></div>`;
  }
  return `<div class="card"><h2>Sınav kâğıtlarını yükleyin</h2>
      <p class="lead">Bütün sınıfı tek PDF olarak, her öğrenciyi ayrı dosya olarak ya da telefonla çekilmiş fotoğraflar olarak yükleyebilirsiniz. Dosyalar yüklenir yüklenmez okunur. Fotoğrafta kâğıdın dört köşesi görünmeli.</p>
      <div class="drop" data-drop="papers"><strong>Taranmış kâğıtları buraya sürükleyin</strong><span class="muted">${BK ? 'PDF, JPG, PNG' : 'PDF, JPG, PNG, TIFF'} — birden fazla dosya seçebilirsiniz</span><br>
        <label class="btn primary">Dosyaları seç<input type="file" data-file="papers" multiple accept=".pdf,.jpg,.jpeg,.png,.tif,.tiff,.bmp,.webp,.jfif,.heic,.heif" hidden></label>
        ${camSupported() ? '<button class="btn" data-act="cam-open" title="USB kamera ya da belge kamerasıyla kâğıtları arka arkaya okutun">Kamera ile oku</button>' : ''}</div>
    </div><div id="pz">${papersZoneHTML()}</div>${navFoot()}`;
}

function papersZoneHTML() {
  const P = S.papers;
  if (!P) return '<div class="card muted">Yükleniyor…</div>';
  let html = '';
  if (S.uploading || P.busy) {
    const j = P.job || {};
    const pct = j.running && j.pages ? Math.round(100 * j.page / j.pages) : 0;
    const text = S.uploading ? (BK ? S.uploading : `Yükleniyor: ${S.uploading}`) : (j.running ? `Okunuyor: ${j.file} — ${j.page} / ${j.pages || '?'} sayfa` : 'Sırada bekleyen dosyalar var…');
    html += `<div class="card"><div class="row"><b>${esc(text)}</b></div><div class="bar" style="margin-top:10px"><i style="width:${S.uploading ? (S.upPct || 5) : pct}%"></i></div></div>`;
  }
  if (P.summary.key_problems.length && P.rows.length) {
    html += `<div class="notice warn">Cevap anahtarı henüz tamam değil; puanlar anahtar tamamlanınca kesinleşir. <button class="btn link" data-act="step" data-step="3">Cevap anahtarına git</button></div>`;
  }
  if (P.files.length) {
    const st = { bekliyor: ['Sırada', 'info'], okunuyor: ['Okunuyor', 'info'], tamam: ['Okundu', 'ok'], hata: ['Okunamadı', 'bad'] };
    html += `<div class="card"><h2>Yüklenen dosyalar</h2><table><thead><tr><th>Dosya</th><th>Durum</th><th class="r">Sayfa</th><th class="r">Okunan kâğıt</th><th></th></tr></thead><tbody>
      ${P.files.map((f) => `<tr><td>${esc(f.name)}${f.error ? `<div class="small" style="color:var(--bad)">${esc(f.error)}</div>` : ''}${f.dup ? `<div class="small" style="color:var(--warn)">${f.dup} kâğıt daha önce okunmuştu; yeniden kaydedilmedi.</div>` : ''}</td>
        <td><span class="tag ${st[f.status][1]}">${st[f.status][0]}</span></td><td class="r num">${f.pages || '–'}</td><td class="r num">${f.read}</td>
        <td class="r">${BK ? '' : `<button class="btn small" data-act="reread" data-name="${esc(f.name)}" ${P.busy ? 'disabled' : ''}>Yeniden oku</button>`}
          <button class="btn small danger" data-act="file-del" data-name="${esc(f.name)}" ${P.busy ? 'disabled' : ''}>Sil</button></td></tr>`).join('')}
      </tbody></table></div>`;
  }
  if (P.problems.length) {
    html += `<div class="card"><h2>Okunamayan sayfalar (${P.problems.length})</h2>
      <p class="lead">Bu sayfalar değerlendirmeye girmedi. Sayfa bir sınav formuysa yeniden tarayıp ya da fotoğraflayıp tekrar yükleyin.</p>
      <div class="thumbs">${P.problems.map((p) => `<div class="thumb"><img loading="lazy" alt="" ${imgAttr(eurl('/page/' + p.image))}><div><b>${esc(p.file)}, ${p.page}. sayfa</b><br>${esc(p.error)}</div></div>`).join('')}</div></div>`;
  }
  if (P.rows.length) {
    const tokens = fold(S.paperQ).split(/\s+/).filter(Boolean);
    const rows = P.rows.filter((r) => (!S.onlyReview || r.needs_review) && tokens.every((t) => fold(r.student_no + ' ' + r.name).includes(t)));
    const s = P.summary;
    html += `<div class="card"><div class="row" style="margin-bottom:12px"><h2>Okunan kâğıtlar (${P.rows.length})</h2><div class="spacer"></div>
        ${s.needs_review ? `<button class="btn go" data-act="review-first">Kontrol bekleyen ${s.needs_review} kâğıdı incele</button>` : '<span class="tag ok">Kontrol bekleyen kâğıt yok</span>'}
        <input type="search" id="paper-q" value="${esc(S.paperQ)}" placeholder="Öğrenci no ya da ad ara" style="width:230px">
        <label class="row small" style="gap:6px"><input type="checkbox" id="only-review" ${S.onlyReview ? 'checked' : ''}> Yalnızca kontrol bekleyenler</label>
        <button class="btn small danger" data-act="papers-clear" ${P.busy ? 'disabled' : ''}>Tümünü sil</button></div>
      <div class="scroll" style="max-height:560px"><table><thead><tr><th>Öğrenci no</th><th>Adı soyadı</th><th class="c">Doğru</th><th class="c">Yanlış</th><th class="c">Boş</th><th class="r">Puan</th><th>Durum</th></tr></thead><tbody>
      ${rows.map((r) => `<tr class="clickable" data-act="review" data-id="${r.id}" tabindex="0">
        <td class="num"><b>${esc(r.student_no || '—')}</b></td><td>${esc(r.name) || '<span class="muted">—</span>'}${r.booklet ? ` <span class="tag ${r.booklet_guessed ? 'warn' : 'info'}" title="Kitapçık türü${r.booklet_guessed ? ' (kâğıtta okunamadı, tahmin)' : ''}">${r.booklet}</span>` : ''}</td>
        <td class="c num">${r.dogru}</td><td class="c num">${r.yanlis}</td><td class="c num">${r.bos}</td><td class="r num"><b>${fmt(r.total)}</b></td>
        <td>${r.needs_review ? `<span class="tag warn" title="${esc(r.flags.join('\n'))}">Kontrol edin: ${esc(r.flags[0])}${r.flags.length > 1 ? ` (+${r.flags.length - 1})` : ''}</span>` : (r.flags.length ? '<span class="tag ok">Kontrol edildi</span>' : '<span class="tag ok">Sorunsuz</span>')}</td></tr>`).join('') || '<tr><td colspan="7" class="muted">Bu ölçüte uyan kâğıt yok.</td></tr>'}
      </tbody></table></div><p class="muted small" style="margin-top:8px">Bir satıra tıklayınca taranan kâğıt açılır; işaretleri kâğıdın üzerinde görüp düzeltebilirsiniz.</p></div>`;
  } else if (!P.busy && !S.uploading && !P.files.length) {
    html += '<div class="notice info">Henüz kâğıt yüklenmedi.</div>';
  }
  return html;
}

async function loadPapers() { S.papers = await api('GET', eurl('/papers')); S.cur.n_papers = S.papers.rows.length; }
function refreshPapersZone() {
  const z = $('#pz');
  if (z) {
    const typing = document.activeElement && document.activeElement.id === 'paper-q';
    z.innerHTML = papersZoneHTML();
    if (typing) { const q = $('#paper-q'); if (q) { q.focus(); q.setSelectionRange(q.value.length, q.value.length); } }
  }
  refreshSide();
}
const dupTotal = () => ((S.papers && S.papers.files) || []).reduce((n, f) => n + (f.dup || 0), 0);
function startPoll() {
  if (S.pollTimer) return;
  const dup0 = dupTotal();                       // okuma bitince: bu yüklemede kaç kâğıt “zaten okunmuş” çıktı
  S.pollTimer = setInterval(async () => {
    if (!S.cur) return stopPoll();
    try { await loadPapers(); } catch (e) { return; }
    if (S.step === 5 && !S.rv) refreshPapersZone(); else refreshSide();
    if (!S.papers.busy && !S.uploading) {
      stopPoll();
      const dup = dupTotal() - dup0;
      if (dup > 0) toast(`${dup} kâğıt daha önce okunmuştu; yeniden kaydedilmedi.`, '');
      if (S.step === 6) render();
    }
  }, 900);
}
function stopPoll() { clearInterval(S.pollTimer); S.pollTimer = null; }

// ---------------------------------------------------------------- kontrol ekranı
async function openReview(pid) {
  try {
    const d = await api('GET', eurl('/papers/' + pid));
    if (BK) S.rvImg = await BK.blobUrl(eurl('/page/' + d.paper.id + '.jpg'));
    S.rv = d;
    S.rvFlagged = S.rv.paper.needs_review;      // açıldığında uyarısı var mıydı
    renderReview();
  } catch (e) { fail(e); }
}
function bubbleClass(q, ch, p, key) {
  const ans = p.answers[q] || '', k = key[q] || '', sel = ans.includes(ch);
  if (sel) {
    if (p.status[q] === 'supheli') return 'doubt';
    if (k === KEY_CANCEL || !k) return 'on';
    return (ans.length === 1 && ch === k) ? 'right' : 'wrong';
  }
  return (k === ch) ? 'key' : '';
}
function renderReview() {
  const d = S.rv, p = d.paper, key = d.key, L = S.cur.layout, e = ex();
  const keepPage = $('.rv-page') ? $('.rv-page').scrollTop : 0, keepSide = $('.rv-side') ? $('.rv-side').scrollTop : 0;
  const img = BK ? (S.rvImg || BLANK) : withToken(eurl('/page/' + p.id + '.jpg'));
  let svg = '';
  L.answers.forEach((row, q) => row.forEach(([x, y], j) => {
    const ch = L.options[q][j], cls = bubbleClass(q, ch, p, key);
    svg += `<circle cx="${x}" cy="${y}" r="${L.radius + 0.35}" class="${cls === 'key' ? 'keyopt' : cls === 'on' ? 'right' : cls}" data-act="rv-set" data-q="${q}" data-ch="${ch}"><title>${q + 1}. soru, ${ch}</title></circle>`;
  }));
  Array.from(p.no_raw || '').forEach((c, i) => { if (/\d/.test(c) && L.ids[i]) { const [x, y] = L.ids[i][Number(c)]; svg += `<circle cx="${x}" cy="${y}" r="${L.id_radius + 0.35}" class="idmark"></circle>`; } });
  const W = Math.min(400, Math.max(260, window.innerWidth - 46)), nb = L.name_box;
  const crop = (x, y, w, h, width) => { const k = width / w; return `width:${width}px;height:${h * k}px;background-image:url('${img}');background-size:${210 * k}px auto;background-position:-${x * k}px -${y * k}px`; };
  const d0 = L.ids[0][0], dn = L.ids.length;
  const idCrop = crop(d0[0] - 4, d0[1] - 12.3, (dn - 1) * 6 + 8, 9.2, Math.min(W, ((dn - 1) * 6 + 8) * 5.2));
  const rowsPer = Math.ceil(e.questions.length / Math.ceil(e.questions.length / 25));
  const grid = e.questions.map((qq, q) => {
    const opts = L.options[q];
    return `<div class="krow"><span class="n">${q + 1}</span>${Array.from(opts).map((ch) => `<button class="bub sm ${bubbleClass(q, ch, p, key)}" data-act="rv-set" data-q="${q}" data-ch="${ch}">${ch}</button>`).join('')}
      <span class="pts">${p.marks[q] === 'iptal' ? 'iptal' : fmt(p.scores[q])}</span></div>`;
  }).join('');
  $('#overlay').innerHTML = `<div class="rv-head">
      <button class="btn" data-act="rv-close">Listeye dön</button>
      <b>${esc(p.file)}${p.page > 1 || d.count > 1 ? `, ${p.page}. sayfa` : ''}</b><span class="muted">Kâğıt ${d.position} / ${d.count}</span><div class="spacer"></div>
      <button class="btn" data-act="rv-go" data-id="${d.prev}" ${d.prev ? '' : 'disabled'}>Önceki</button>
      <button class="btn" data-act="rv-go" data-id="${d.next}" ${d.next ? '' : 'disabled'}>Sonraki</button>
      <button class="btn go" data-act="rv-done">${S.rvFlagged ? 'Kontrol ettim' : 'Tamam'}${S.rvFlagged && d.next_review ? ', sıradaki' : ''}</button></div>
    <div class="rv-body"><div class="rv-page"><div class="rv-sheet"><img alt="Taranan kâğıt" src="${img}">
        <svg viewBox="0 0 ${L.page[0]} ${L.page[1]}" preserveAspectRatio="none">${svg}</svg></div></div>
      <aside class="rv-side">
        <div class="score-line"><b>${fmt(p.total)}</b><span class="muted">/ ${fmt(S.cur.total_points)} puan</span>
          <span class="tag ok">${p.dogru} doğru</span><span class="tag bad">${p.yanlis} yanlış</span><span class="tag info">${p.bos} boş</span></div>
        ${p.flags.length ? `<h3>${p.reviewed ? 'Uyarılar (kontrol edildi)' : 'Kontrol edilmesi gerekenler'}</h3><ul class="flags">${p.flags.map((f) => `<li>${esc(f)}</li>`).join('')}</ul>` : ''}
        <h3>Öğrenci</h3>
        <div class="crop" style="${crop(nb[0], nb[1], nb[2], nb[3], W)}" title="Kâğıttaki ad soyad alanı"></div>
        <div class="crop" style="${idCrop}" title="Kâğıtta elle yazılan numara"></div>
        <div class="grid c2" style="gap:10px">
          <label class="f"><span>Öğrenci no</span><input type="text" id="rv-no" inputmode="numeric" value="${esc(p.student_no)}"></label>
          <label class="f"><span>Adı soyadı ${p.name_from_roster ? '(sınıf listesinden)' : ''}</span><input type="text" id="rv-name" value="${esc(p.name)}"></label>
        </div>
        ${S.rv.booklets ? `<h3>Kitapçık türü</h3><div class="row" style="gap:8px">${Array.from(S.rv.booklets).map((b) => `<button class="bub ${p.booklet === b ? 'on' : ''}" data-act="rv-booklet" data-b="${b}" aria-pressed="${p.booklet === b}" aria-label="${b} kitapçığı">${b}</button>`).join('')}</div>
          ${p.booklet_guessed ? '<p class="muted small" style="margin-top:6px">Kâğıtta kitapçık türü okunamadı; cevaplara en çok uyan seçildi. Doğrusuna dokunun.</p>' : ''}` : ''}
        ${(S.rv.unmatched || []).length && !p.name_from_roster ? `<label class="f" style="margin-top:10px"><span>Sınıf listesinden seç (kâğıdı henüz eşleşmeyen ${S.rv.unmatched.length} öğrenci)</span>
          <select id="rv-pick"><option value="">Öğrenciyi seçin…</option>${S.rv.unmatched.map((u) => `<option value="${esc(u.no)}">${esc(u.ad || '—')} – ${esc(u.no)}</option>`).join('')}</select></label>` : ''}
        ${p.suggest_no ? `<div class="notice info" style="margin-top:10px">Sınıf listesinde buna çok yakın bir numara var. <button class="btn small" data-act="rv-suggest" data-no="${esc(p.suggest_no)}">Numarayı ${esc(p.suggest_no)} yap</button></div>` : ''}
        <h3>Cevaplar</h3>
        <p class="muted small" style="margin-bottom:8px">Yeşil: doğru. Kırmızı: yanlış. Sarı: silik ya da şüpheli işaret. Kesikli yeşil: doğru şık. Bir yuvarlağa tıklayarak öğrencinin cevabını değiştirin; işaretli yuvarlağa yeniden tıklarsanız soru boş sayılır.</p>
        <div style="overflow:auto"><div class="keygrid" style="grid-template-rows:repeat(${rowsPer}, auto);gap:2px 16px">${grid}</div></div>
        <div class="row" style="margin-top:20px"><button class="btn small danger" data-act="rv-delete">Bu kâğıdı sil</button></div>
      </aside></div>`;
  $('.rv-page').scrollTop = keepPage; $('.rv-side').scrollTop = keepSide;
}
async function rvUpdate(changes) {
  try { S.rv = await api('PUT', eurl('/papers/' + S.rv.paper.id), changes); renderReview(); } catch (e) { fail(e); }
}
async function closeReview() {
  S.rv = null; $('#overlay').innerHTML = '';
  try { await loadPapers(); } catch (e) { fail(e); }
  if (S.step === 5) refreshPapersZone(); else render();
}

// ---------------------------------------------------------------- 6: rapor
function stepReport() {
  const P = S.papers;
  if (!P) return '<div class="card muted">Yükleniyor…</div>';
  const s = P.summary, problems = [];
  if (!P.rows.length) problems.push(['bad', 'Henüz okunmuş kâğıt yok. Önce “Kâğıtlar” adımında taramaları yükleyin.']);
  if (s.key_problems.length) problems.push(['bad', 'Cevap anahtarı eksik: ' + s.key_problems.join(' ')]);
  if (P.busy) problems.push(['warn', 'Okuma sürüyor; bitmesini bekleyin.']);
  if (s.needs_review) problems.push(['warn', `${s.needs_review} kâğıtta kontrol bekleyen uyarı var. Raporu şimdi de oluşturabilirsiniz; bu kâğıtlar raporda “Kontrol önerilir” notuyla çıkar.`]);
  if (P.problems.length) problems.push(['warn', `${P.problems.length} sayfa okunamadı ve rapora girmedi.`]);
  (s.key_suspects || []).forEach((k) => problems.push(['warn', `${k.label || (k.q + '. soru')}: ${k.note}.`]));
  const blocked = !P.rows.length || s.key_problems.length > 0 || P.busy;
  const x = S.exported;
  const done = x ? `<div class="notice ok"><b>Rapor hazır:</b> ${esc(x.name)}${pathLine(x)}
      <div class="row" style="margin-top:10px">${S.app.can_open ? `<button class="btn" data-act="open-out" data-name="${esc(x.name)}">Excel dosyasını aç</button><button class="btn" data-act="open-folder">Klasörü aç</button>` :
    dlLink(eurl('/download?name=' + encodeURIComponent(x.name)), PHONE ? 'Excel dosyasını paylaş ya da kaydet' : 'Excel dosyasını indir')}</div></div>` : '';
  return `<div class="card"><h2>Excel raporu</h2>
      <p class="lead">Rapor her öğrenci için bir satır içerir: öğrenci no, adı soyadı, her sorunun puanı ve toplam puan. Ayrı sayfalarda işaretlenen şıklar, soru analizi ve sınav özeti de yer alır.</p>
      <div class="stats" style="margin-bottom:14px">
        <div class="stat"><b>${P.rows.length}</b><span>okunan kâğıt</span></div>
        <div class="stat"><b>${fmt(s.average)}</b><span>ortalama (${fmt(s.total_points)} üzerinden)</span></div>
        <div class="stat"><b>${fmt(s.max)}</b><span>en yüksek puan</span></div>
        <div class="stat"><b>${fmt(s.min)}</b><span>en düşük puan</span></div></div>
      ${problems.map(([k, t]) => `<div class="notice ${k}">${esc(t)}</div>`).join('')}
      ${s.roster ? `<label class="row" style="margin:12px 0"><input type="checkbox" id="inc-absent" ${S.includeAbsent ? 'checked' : ''}> Sınıf listesinde olup kâğıdı bulunmayan öğrencileri de “Kâğıt yok” notuyla listele</label>` : ''}
      <div class="row" style="margin-top:14px"><button class="btn go" data-act="export" ${blocked ? 'disabled' : ''}>Excel raporunu oluştur</button>
        ${s.needs_review ? '<button class="btn" data-act="review-first">Önce uyarıları incele</button>' : ''}</div>
      ${done}</div>
    ${P.rows.length ? `<div class="card"><h2>Kâğıt görüntüleri</h2>
      <p class="lead">Okunan her kâğıdın görüntüsü “öğrenci no - adı soyadı” adıyla tek klasörde toplanır${BK ? ' ve zip dosyası olarak verilir' : '; klasör bu sınavın çıktı klasöründe durur'}. İtirazda ya da arşivlemede aranan kâğıt kolayca bulunur.</p>
      <button class="btn" data-act="images-export">${BK ? 'Kâğıt görüntülerini indir (zip)' : 'Kâğıt görüntülerini klasöre çıkar'}</button></div>` : ''}${navFoot()}`;
}

// ---------------------------------------------------------------- çizim
function render() {
  const views = { home: homeHTML, reports: reportsHTML, grades: gradesHTML, settings: settingsHTML };
  $('#root').innerHTML = (views[S.view] || shellHTML)();
  if (S.view === 'grades') weightSum();
  if (S.view === 'settings') settingsSum();
}
async function goHome() {
  await flushSave(); stopPoll();
  S.cur = null; S.papers = null; S.exported = null; S.keyNotes = []; S.view = 'home'; S.paperQ = '';
  S.exams = (await api('GET', '/api/exams')).exams;
  render(); window.scrollTo(0, 0);
}
async function openExam(id, step = 1) {
  S.cur = await api('GET', `/api/exams/${id}`);
  if (S.cur.external && step > 2) step = 2;
  S.view = 'exam'; S.step = step; S.papers = null; S.exported = null; S.keyNotes = []; S.onlyReview = false;
  render(); window.scrollTo(0, 0);
  await loadPapers(); refreshSide();
  if (S.papers.busy) startPoll();
}
async function goStep(n) {
  await flushSave();
  S.step = n;
  if (n >= 5) { try { await loadPapers(); if (S.papers.busy) startPoll(); } catch (e) { fail(e); } }
  render(); window.scrollTo(0, 0);
}

// ---------------------------------------------------------------- raporlar ve arama (bütün sınavlar)
const REP_EMPTY = { q: '', bolum: '', program: '', ders: '', donem: '', tur: '', ogretim: '', d1: '', d2: '', pmin: '', pmax: '' };
const REP_TABS = [['kayit', 'Kayıtlar'], ['ogrenci', 'Öğrenci bazında'], ['ders', 'Ders bazında'], ['bolum', 'Bölüm bazında'],
  ['program', 'Program bazında'], ['sinav', 'Sınav bazında'], ['donem', 'Dönem bazında'], ['ogretim', 'Öğretim elemanı bazında']];
const REP_GROUP_TITLE = { ders: 'Ders', bolum: 'Bölüm', program: 'Program', donem: 'Dönem', ogretim: 'Öğretim elemanı' };
const REP_STATS = [['exams', 'Sınav', 'n'], ['students', 'Öğrenci', 'n'], ['papers', 'Kâğıt', 'n'], ['avg', 'Ortalama', 'n'], ['max', 'En yüksek', 'n'], ['min', 'En düşük', 'n']];
function repCols(tab) {
  if (tab === 'kayit') return [['student_no', 'Öğrenci no', 't'], ['name', 'Adı soyadı', 't'], ['ders', 'Ders', 't'], ['sinav', 'Sınav', 't'], ['tarih', 'Tarih', 'd'], ['program', 'Program', 't'], ['total', 'Puan', 'n'], ['pct', '100 üzerinden', 'n']];
  if (tab === 'ogrenci') return [['label', 'Öğrenci no', 't'], ['name', 'Adı soyadı', 't'], ['exams', 'Sınav', 'n'], ['avg', 'Ortalama', 'n'], ['max', 'En yüksek', 'n'], ['min', 'En düşük', 'n']];
  if (tab === 'sinav') return [['tarih', 'Tarih', 'd'], ['ders', 'Ders', 't'], ['sinav', 'Sınav', 't'], ['papers', 'Kâğıt', 'n'], ['avg', 'Ortalama', 'n'], ['max', 'En yüksek', 'n'], ['min', 'En düşük', 'n']];
  return [['label', REP_GROUP_TITLE[tab], 't']].concat(REP_STATS);
}
function repRows() {
  const D = S.rep.data, tab = S.rep.tab;
  let rows = (tab === 'kayit' ? D.records : D.groups[tab]).slice();
  const so = S.rep.sort;
  if (so && so.tab === tab) {
    const kind = (repCols(tab).find((c) => c[0] === so.key) || [])[2];
    rows.sort((a, b) => {
      const x = a[so.key], y = b[so.key];
      let c;
      if (kind === 'n') c = (x ?? -Infinity) - (y ?? -Infinity);
      else c = fold(x).localeCompare(fold(y), 'tr', { numeric: true });
      return so.dir * c;
    });
  }
  return rows;
}
async function loadReports() { S.rep.data = await api('GET', '/api/reports?' + new URLSearchParams(S.rep.f).toString()); }
function repBodyHTML() {
  const D = S.rep.data;
  if (!D) return '<div class="card muted">Yükleniyor…</div>';
  const s = D.summary, tab = S.rep.tab, cols = repCols(tab), rows = repRows(), shown = rows.slice(0, 500);
  const so = S.rep.sort && S.rep.sort.tab === tab ? S.rep.sort : null;
  const cell = (r, [key, , kind]) => {
    if (kind === 'n') return `<td class="r num">${key === 'exams' || key === 'students' || key === 'papers' ? (r[key] ?? '–') : fmt(r[key])}</td>`;
    if (kind === 'd') return `<td class="num">${esc(r.tarih_label || '—')}</td>`;
    return `<td>${esc(r[key]) || '<span class="muted">—</span>'}</td>`;
  };
  const attrs = (r) => tab === 'kayit' || tab === 'sinav' ? `data-act="rep-open-exam" data-id="${esc(tab === 'kayit' ? r.exam_id : r.key)}" title="Sınavı aç"` : `data-act="rep-drill" data-key="${esc(r.key)}" title="Bu satırın kayıtlarını göster"`;
  const skipped = D.skipped.length ? `<div class="notice warn">Cevap anahtarı eksik olduğu için rapora girmeyen sınavlar: ${D.skipped.map((x) => `${esc(x.title)} (${x.papers} kâğıt)`).join(', ')}</div>` : '';
  const x = S.rep.exported;
  const done = x ? `<div class="notice ok"><b>Rapor hazır:</b> ${esc(x.name)}${pathLine(x)}
      <div class="row" style="margin-top:10px">${S.app.can_open ? `<button class="btn" data-act="rep-open" data-name="${esc(x.name)}">Excel dosyasını aç</button><button class="btn" data-act="rep-open">Raporlar klasörünü aç</button>` :
    dlLink('/api/reports/download?name=' + encodeURIComponent(x.name), PHONE ? 'Excel dosyasını paylaş ya da kaydet' : 'Excel dosyasını indir')}</div></div>` : '';
  return `${skipped}<div class="stats" style="margin-bottom:14px">
      <div class="stat"><b>${s.papers}</b><span>kayıt (kâğıt)${s.all_papers !== s.papers ? `, toplam ${s.all_papers} içinden` : ''}</span></div>
      <div class="stat"><b>${s.students}</b><span>öğrenci</span></div>
      <div class="stat"><b>${s.exams}</b><span>sınav</span></div>
      <div class="stat"><b>${fmt(s.avg)}</b><span>ortalama (100 üzerinden)</span></div></div>
    ${done}
    <div class="card"><div class="tabs wrap">${REP_TABS.map(([k, t]) => `<button class="${k === tab ? 'on' : ''}" data-act="rep-tab" data-tab="${k}">${t}${k === 'kayit' ? '' : ` (${D.groups[k].length})`}</button>`).join('')}</div>
      <div class="scroll" style="max-height:none"><table><thead><tr>${cols.map(([key, title, kind]) => `<th class="${kind === 'n' ? 'r' : ''} sortable" data-act="rep-sort" data-key="${key}">${title}${so && so.key === key ? (so.dir > 0 ? ' ▲' : ' ▼') : ''}</th>`).join('')}</tr></thead>
      <tbody>${shown.map((r) => `<tr class="clickable" ${attrs(r)} tabindex="0">${cols.map((c) => cell(r, c)).join('')}</tr>`).join('') || `<tr><td colspan="${cols.length}" class="muted">Bu ölçütlere uyan kayıt yok.</td></tr>`}</tbody></table></div>
      <p class="muted small" style="margin-top:8px">${rows.length > shown.length || D.truncated ? `İlk ${shown.length} satır gösteriliyor; tamamı Excel raporunda yer alır. ` : ''}Puan ortalamaları, sınavlar arasında karşılaştırılabilsin diye 100 üzerinden hesaplanır. ${tab === 'kayit' || tab === 'sinav' ? 'Bir satıra tıklayınca o sınav açılır.' : 'Bir satıra tıklayınca o satırın kayıtları listelenir.'} Sütun başlığına tıklayarak sıralayabilirsiniz.</p></div>`;
}
function reportsHTML() {
  const f = S.rep.f, O = S.rep.data ? S.rep.data.options : {};
  const sel = (k, label) => `<label class="f"><span>${label}</span><select data-rf="${k}"><option value="">Hepsi</option>${(O[k] || []).map((v) => `<option ${v === f[k] ? 'selected' : ''}>${esc(v)}</option>`).join('')}</select></label>`;
  return `<div class="home" style="max-width:1280px">
    <div class="home-head"><div class="brand"><img src="${ICON}" alt=""><div><h1>Raporlar ve arama</h1>
      <div class="muted small">Bütün sınavlardaki değerlendirilmiş kâğıtlar üzerinde arama yapın; öğrenci, ders, bölüm, program, sınav, dönem ya da öğretim elemanı bazında özet alın.</div></div></div>
      <div class="spacer"></div><button class="btn" data-act="home">Bütün sınavlar</button></div>
    <div class="card"><div class="grid c4">
      <div class="span2"><label class="f"><span>Arama</span><input type="search" data-rf="q" value="${esc(f.q)}" placeholder="Öğrenci no, ad soyad, ders, bölüm… (birden fazla kelime yazabilirsiniz)"></label></div>
      ${sel('ders', 'Ders')}${sel('tur', 'Sınav türü')}
      ${sel('bolum', 'Bölüm')}${sel('program', 'Program')}${sel('donem', 'Dönem')}${sel('ogretim', 'Öğretim elemanı')}
      <label class="f"><span>Sınav tarihi, başlangıç</span><input type="date" data-rf="d1" value="${esc(f.d1)}"></label>
      <label class="f"><span>Sınav tarihi, bitiş</span><input type="date" data-rf="d2" value="${esc(f.d2)}"></label>
      <label class="f"><span>En düşük puan (100 üzerinden)</span><input type="number" min="0" max="100" step="any" data-rf="pmin" value="${esc(f.pmin)}"></label>
      <label class="f"><span>En yüksek puan (100 üzerinden)</span><input type="number" min="0" max="100" step="any" data-rf="pmax" value="${esc(f.pmax)}"></label>
    </div><div class="row" style="margin-top:14px"><button class="btn go" data-act="rep-export">Bu sonuçları Excel raporu olarak al</button>
      <button class="btn" data-act="rep-clear">Ölçütleri temizle</button></div></div>
    <div id="rep-body">${repBodyHTML()}</div></div>`;
}
async function openReports() {
  await flushSave(); stopPoll();
  S.cur = null; S.view = 'reports'; S.rep = { f: { ...REP_EMPTY }, data: null, tab: 'kayit', sort: null, exported: null, timer: null };
  render(); window.scrollTo(0, 0);
  await loadReports(); render();
}
async function refreshReports(full) {
  try { await loadReports(); } catch (e) { return fail(e); }
  if (full) render(); else { const b = $('#rep-body'); if (b) b.innerHTML = repBodyHTML(); }
}

// ---------------------------------------------------------------- ders notları (ağırlıklı başarı notu)
const W_KEYS = [['ara', 'Ara sınav'], ['kisa', 'Kısa sınav ve diğer'], ['final', 'Yarıyıl sonu (final / bütünleme)']];
const fmt2 = (n) => (n === null || n === undefined) ? '<span class="muted">—</span>' : fmt(n);
const statusTag = (r) => `<span class="tag ${{ basarili: 'ok', basarisiz: 'bad', girmedi: 'bad', devamsiz: 'bad', bekliyor: 'warn' }[r.status]}" title="${esc(r.reason || '')}">${esc(r.status_label)}</span>`;
function exportedHTML(x) {
  if (!x) return '';
  return `<div class="notice ok"><b>Dosya hazır:</b> ${esc(x.name)}${pathLine(x)}
    <div class="row" style="margin-top:10px">${S.app.can_open ? `<button class="btn" data-act="rep-open" data-name="${esc(x.name)}">Excel dosyasını aç</button><button class="btn" data-act="rep-open">Raporlar klasörünü aç</button>` :
    dlLink('/api/reports/download?name=' + encodeURIComponent(x.name), PHONE ? 'Excel dosyasını paylaş ya da kaydet' : 'Excel dosyasını indir')}</div></div>`;
}
function rulesText(r) {
  return `Yarıyıl sonu notu en az ${fmt(r.final_min)}, başarı notu en az ${fmt(r.pass_mark)} olmalı. ${r.butunleme_replaces_final ? 'Bütünleme notu final notunun yerine geçer. ' : ''}${r.mazeret_replaces_ara ? 'Mazeret sınavı notu ara sınav notu sayılır. ' : ''}Bu kurallar Ayarlar'dan değişir.`;
}
function gradesCourseHTML() {
  const G = S.gr, L = G.list;
  if (!L) return '<div class="card muted">Yükleniyor…</div>';
  if (!L.courses.length) return '<div class="notice info">Henüz değerlendirilmiş sınav yok. Not çizelgesi, cevap anahtarı tamamlanmış ve kâğıtları okunmuş sınavlardan oluşur.</div>';
  const T = G.table;
  const head = `<div class="card"><div class="grid c4">
      <div class="span2"><label class="f"><span>Ders ve dönem</span><select id="gr-course">${L.courses.map((c) => `<option value="${esc(c.key)}" ${c.key === G.key ? 'selected' : ''}>${esc(c.label)}</option>`).join('')}</select></label></div>
      ${T && T.programs.length > 1 ? `<label class="f"><span>Program</span><select id="gr-program"><option value="">Hepsi</option>${T.programs.map((p) => `<option ${p === G.program ? 'selected' : ''}>${esc(p)}</option>`).join('')}</select></label>` : ''}
    </div>
    ${T ? `<h3 style="margin:18px 0 8px">Bu dersin sınav ağırlıkları (%)${T.custom_weights ? ' <span class="tag info">Bu derse özel</span>' : ' <span class="tag ok">Varsayılan</span>'}</h3>
    <div class="row">${W_KEYS.map(([k, t]) => `<label class="f" style="width:210px"><span>${t}</span><input type="number" min="0" max="100" step="any" data-gw="${k}" value="${esc(G.w[k])}"></label>`).join('')}
      <div style="align-self:flex-end" class="row"><span id="gw-sum" class="muted small"></span><button class="btn primary" data-act="gr-save-w">Bu ders için kaydet</button>
      ${T.custom_weights ? '<button class="btn" data-act="gr-reset-w">Varsayılana dön</button>' : ''}</div></div>
    <p class="muted small" style="margin-top:10px">${rulesText(T.rules)}</p>` : ''}</div>`;
  if (!T) return head + '<div class="card muted">Yükleniyor…</div>';
  const s = T.summary, showL = T.rules.show_letters;
  const notes = [];
  if (!T.has_final) notes.push(['info', 'Bu derste henüz final, bütünleme ya da tek ders sınavı yok; başarı notu yarıyıl sonu sınavı okununca hesaplanır.']);
  if (s.unread) notes.push(['warn', `${s.unread} kâğıdın öğrenci numarası okunamadığı için çizelgeye girmedi. İlgili sınavın “Kâğıtlar” adımında numarayı düzeltin.`]);
  if (L.skipped.length) notes.push(['warn', 'Cevap anahtarı eksik olduğu için hesaba girmeyen sınavlar: ' + L.skipped.map((x) => x.title).join(', ')]);
  return head + `<div class="stats" style="margin-bottom:14px">
      <div class="stat"><b>${s.students}</b><span>öğrenci</span></div>
      <div class="stat"><b>${s.basarili}</b><span>başarılı</span></div>
      <div class="stat"><b>${s.basarisiz + s.girmedi + s.devamsiz}</b><span>başarısız${s.girmedi || s.devamsiz ? ` (${[s.girmedi ? s.girmedi + ' girmedi' : '', s.devamsiz ? s.devamsiz + ' devamsız' : ''].filter(Boolean).join(', ')})` : ''}</span></div>
      <div class="stat"><b>${fmt(s.average)}</b><span>başarı notu ortalaması</span></div></div>
    ${notes.map(([k, t]) => `<div class="notice ${k}">${esc(t)}</div>`).join('')}${exportedHTML(G.exported)}
    <div class="card"><div class="row" style="margin-bottom:12px"><h2>Not çizelgesi</h2><div class="spacer"></div>
        <button class="btn go" data-act="gr-export">Not çizelgesini Excel olarak al</button></div>
      <div class="scroll" style="max-height:none"><table><thead><tr><th>Öğrenci no</th><th>Adı soyadı</th>
        ${T.exams.map((e) => `<th class="r" title="${esc(e.sinav)}">${esc(e.tur)}<br><span class="small">${esc(e.tarih_label)}</span></th>`).join('')}
        <th class="r">Ara sınav notu</th>${T.has_kisa ? '<th class="r">Kısa sınav notu</th>' : ''}<th class="r">Yarıyıl sonu notu</th><th class="r">Başarı notu</th>${showL ? '<th class="c">Harf</th>' : ''}<th>Durum</th><th class="c" title="Devam şartını sağlamayan öğrenci">Devamsız</th></tr></thead>
      <tbody>${T.rows.map((r) => `<tr class="clickable" data-act="gr-student" data-no="${esc(r.no)}" title="Öğrencinin bütün derslerini göster" tabindex="0"><td class="num"><b>${esc(r.no)}</b></td><td>${esc(r.name) || '<span class="muted">—</span>'}</td>
        ${r.scores.map((v) => `<td class="r num">${fmt2(v)}</td>`).join('')}
        <td class="r num">${fmt2(r.ara)}</td>${T.has_kisa ? `<td class="r num">${fmt2(r.kisa)}</td>` : ''}
        <td class="r num">${fmt2(r.final)}${r.final_src && r.final_src !== 'Final' ? ` <span class="small muted">(${esc(r.final_src)})</span>` : ''}</td>
        <td class="r num"><b>${fmt2(r.basari)}</b></td>${showL ? `<td class="c"><b>${esc(r.harf)}</b></td>` : ''}<td>${statusTag(r)}</td>
        <td class="c"><input type="checkbox" data-dz="${esc(r.no)}" ${r.dz ? 'checked' : ''} aria-label="${esc(r.no)} devamsız" title="Devamsız (DZ) olarak işaretle"></td></tr>`).join('')}</tbody></table></div>
      <p class="muted small" style="margin-top:8px">Devam şartını sağlamayan öğrenciyi “Devamsız” kutusuyla işaretleyin; notu DZ olur. Sınav notları 100 üzerindendir. Aynı türden birden fazla sınav varsa ortalaması alınır; girilmeyen sınav 0 sayılır. Excel dosyasında başarı notu, harf notu ve durum formüldür.</p></div>`;
}
function gradesStudentHTML() {
  const G = S.gr, tr = G.tr;
  const list = G.students.length ? `<div class="scroll" style="max-height:260px;margin-top:12px"><table><tbody>${G.students.map((p) => `<tr class="clickable" data-act="gr-student" data-no="${esc(p.no)}" tabindex="0"><td class="num" style="width:180px"><b>${esc(p.no)}</b></td><td>${esc(p.name) || '<span class="muted">—</span>'}</td></tr>`).join('')}</tbody></table></div>` :
    (G.sq ? '<div class="notice info" style="margin-top:12px">Aramaya uyan öğrenci yok.</div>' : '');
  let detail = '';
  if (tr) {
    const s = tr.summary, showL = G.list && G.list.settings.show_letters;
    detail = `<div class="stats" style="margin:14px 0">
        <div class="stat"><b>${s.courses}</b><span>ders</span></div><div class="stat"><b>${s.basarili}</b><span>başarılı</span></div>
        <div class="stat"><b>${s.basarisiz + s.girmedi + s.devamsiz}</b><span>başarısız${s.bekliyor ? `, ${s.bekliyor} derste final bekleniyor` : ''}</span></div>
        <div class="stat"><b>${fmt(s.average)}</b><span>başarı notu ortalaması (kredisiz)</span></div></div>${exportedHTML(G.trExported)}
      <div class="card"><div class="row" style="margin-bottom:12px"><h2>${esc(tr.no)} ${esc(tr.name)}</h2><div class="spacer"></div>
          <button class="btn go" data-act="gr-student-export">Not dökümünü Excel olarak al</button></div>
        <div class="scroll" style="max-height:none"><table><thead><tr><th>Ders</th><th>Dönem</th><th>Sınavlar</th><th class="r">Ara sınav notu</th><th class="r">Yarıyıl sonu notu</th><th class="r">Başarı notu</th>${showL ? '<th class="c">Harf</th>' : ''}<th>Durum</th></tr></thead>
        <tbody>${tr.courses.map((c) => `<tr class="clickable" data-act="gr-course" data-key="${esc(c.key)}" title="Dersin not çizelgesini aç" tabindex="0"><td><b>${esc(c.ders)}</b></td><td>${esc(c.donem)}</td>
          <td class="small">${c.exams.map((e) => `${esc(e.tur)}: ${fmt(e.score)}`).join(' &nbsp;|&nbsp; ')}</td>
          <td class="r num">${fmt2(c.ara)}</td><td class="r num">${fmt2(c.final)}${c.final_src && c.final_src !== 'Final' ? ` <span class="small muted">(${esc(c.final_src)})</span>` : ''}</td>
          <td class="r num"><b>${fmt2(c.basari)}</b></td>${showL ? `<td class="c"><b>${esc(c.harf)}</b></td>` : ''}<td>${statusTag(c)}${c.reason ? `<div class="small muted">${esc(c.reason)}</div>` : ''}</td></tr>`).join('')}</tbody></table></div>
        <p class="muted small" style="margin-top:8px">Ortalama, başarı notu hesaplanmış derslerin düz ortalamasıdır; ders kredisi hesaba katılmaz.</p></div>`;
  }
  return `<div class="card"><label class="f"><span>Öğrenci ara</span><input type="search" id="gr-sq" value="${esc(G.sq)}" placeholder="Öğrenci no ya da ad soyad"></label>
      <div id="gr-slist">${list}</div></div><div id="gr-sdetail">${detail}</div>`;
}
function gradesHTML() {
  const G = S.gr;
  return `<div class="home" style="max-width:1280px">
    <div class="home-head"><div class="brand"><img src="${ICON}" alt=""><div><h1>Ders notları</h1>
      <div class="muted small">Ara sınav, final, bütünleme ve diğer sınavlardan ağırlıklı başarı notunu, harf notunu ve başarı durumunu hesaplar.</div></div></div>
      <div class="spacer"></div><button class="btn" data-act="settings">Ayarlar</button><button class="btn" data-act="home">Bütün sınavlar</button></div>
    <div class="tabs"><button class="${G.tab === 'ders' ? 'on' : ''}" data-act="gr-tab" data-tab="ders">Ders bazında</button><button class="${G.tab === 'ogrenci' ? 'on' : ''}" data-act="gr-tab" data-tab="ogrenci">Öğrenci bazında</button></div>
    <div id="gr-body">${G.tab === 'ders' ? gradesCourseHTML() : gradesStudentHTML()}</div></div>`;
}
async function loadCourse() {
  const G = S.gr;
  G.table = await api('GET', `/api/grades/course?key=${encodeURIComponent(G.key)}&program=${encodeURIComponent(G.program)}`);
  G.w = { ...G.table.weights };
}
async function openGrades(key, tab) {
  await flushSave(); stopPoll();
  S.cur = null; S.view = 'grades';
  S.gr = { list: null, key: key || '', program: '', table: null, w: null, tab: tab || 'ders', exported: null, sq: '', students: [], tr: null, trExported: null, timer: null };
  render(); window.scrollTo(0, 0);
  S.gr.list = await api('GET', '/api/grades');
  if (S.gr.list.courses.length) {
    if (!S.gr.list.courses.some((c) => c.key === S.gr.key)) S.gr.key = S.gr.list.courses[0].key;
    await loadCourse();
  }
  render();
}
async function openStudent(no) {
  if (S.view !== 'grades') await openGrades('', 'ogrenci');
  S.gr.tab = 'ogrenci'; S.gr.trExported = null;
  try { S.gr.tr = await api('GET', '/api/grades/student?no=' + encodeURIComponent(no)); } catch (e) { fail(e); }
  render(); window.scrollTo(0, 0);
}
function weightSum() {
  const el = $('#gw-sum'); if (!el) return;
  const t = W_KEYS.reduce((a, [k]) => a + (Number(S.gr.w[k]) || 0), 0);
  el.textContent = Math.abs(t - 100) < 1e-6 ? '' : `Toplam ${fmt(t)}; 100 olmalı`;
  el.style.color = 'var(--bad)';
}

// ---------------------------------------------------------------- ayarlar
function formCardHTML() {
  const st = S.set, f = st.form, M = S.setMeta || {}, logos = M.logos || {};
  const logo = (side, label) => `<div class="logo-slot"><span class="small muted">${label}</span>
      ${logos[side] ? `<img alt="${label} logo" ${imgAttr('/api/settings/logo.jpg?side=' + side + '&v=' + logos[side])}>` : '<div class="logo-empty">Logo yok</div>'}
      <div class="row"><label class="btn small">${logos[side] ? 'Değiştir' : 'Logo yükle'}<input type="file" data-file="logo-${side}" accept="image/png,image/jpeg,.png,.jpg,.jpeg" hidden></label>
        ${logos[side] ? `<button class="btn small danger" data-act="logo-del" data-side="${side}">Kaldır</button>` : ''}</div></div>`;
  return `<div class="card"><h2>Cevap kâğıdı şablonu</h2>
      <p class="lead">Öğrenci cevap formunun başlığı, bilgi alanları, kuralları ve logoları. Buradaki ayarlar bundan sonra üretilen bütün formlara uygulanır. Okuma düzenini değiştirmez; daha önce basılmış formlar okunmaya devam eder.</p>
      <div class="grid c2">
        <label class="f"><span>Üst başlık (boşsa sınav bilgilerindeki üniversite / okul yazılır)</span><input type="text" data-sf="header1" maxlength="110" value="${esc(f.header1)}" placeholder="ör. … ÜNİVERSİTESİ"></label>
        <label class="f"><span>İkinci başlık (boşsa bölüm – program yazılır)</span><input type="text" data-sf="header2" maxlength="110" value="${esc(f.header2)}" placeholder="ör. … Meslek Yüksekokulu"></label>
        <label class="f"><span>Form başlığı</span><input type="text" data-sf="title" maxlength="60" value="${esc(f.title)}" placeholder="ÖĞRENCİ CEVAP FORMU"></label>
        <label class="f"><span>Alt yazı (sağ alt köşe)</span><input type="text" data-sf="footer" maxlength="40" value="${esc(f.footer || '')}" placeholder="BAŞARILAR DİLERİZ."></label>
        <label class="f"><span>Ad kutusunun altındaki kutunun etiketi</span><input type="text" data-sf="class_label" maxlength="24" value="${esc(f.class_label || '')}" placeholder="SINIF"></label>
      </div>
      <h3 style="margin-top:16px">Bilgi kutusundaki alanlar <span class="muted small">(en fazla ${M.form_max_fields || 6})</span></h3>
      <div class="row" style="gap:6px 18px">${(M.form_fields || []).map(([k, t]) => `<label class="row" style="gap:8px"><input type="checkbox" data-ff="${k}" ${f.fields.includes(k) ? 'checked' : ''}> ${t}</label>`).join('')}</div>
      <h3 style="margin-top:16px">İşaretleme kuralları <span class="muted small">(her satır bir kural, en fazla 6; boş bırakırsanız varsayılan metin basılır)</span></h3>
      <textarea data-sf="rules" rows="5" style="width:100%" placeholder="Kurşun kalemle, yuvarlağın içini tamamen doldurunuz.">${esc((f.rules || []).join('\n'))}</textarea>
      <h3 style="margin-top:16px">Logolar</h3>
      <div class="row" style="gap:24px;align-items:flex-start">${logo('sol', 'Sol üst')}${logo('sag', 'Sağ üst')}</div>
      <h3 style="margin-top:16px">Yeni sınavlarda</h3>
      <div class="grid c3">
        <label class="f"><span>Öğrenci numarası kaç haneli?</span><input type="number" min="1" max="${S.app.max_id_digits}" data-st="id_digits" value="${esc(st.id_digits)}"></label>
        <label class="f"><span>Kitapçık türü</span><select data-st="booklets">${[[1, 'Tek (T hazır işaretli)'], [2, 'A, B'], [3, 'A, B, C'], [4, 'A, B, C, D']].map(([v, t]) => `<option value="${v}" ${Number(st.booklets) === v ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
      </div>
      <p class="muted small" style="margin-top:8px">Formdaki numara kutuları tam bu hane sayısı kadar olur. Her sınavda “Sorular ve formlar” adımından ayrıca değiştirilebilir.</p>
      <div class="row" style="margin-top:14px"><button class="btn primary" data-act="st-save">Ayarları kaydet</button><button class="btn" data-act="st-sample">Örnek formu aç (PDF)</button></div></div>`;
}
function settingsHTML() {
  const st = S.set;
  if (!st) return '<div class="home"><p class="boot">Yükleniyor…</p></div>';
  const chk = (k, label) => `<label class="row" style="gap:8px;margin-top:8px"><input type="checkbox" data-st="${k}" ${st[k] ? 'checked' : ''}> ${label}</label>`;
  return `<div class="home" style="max-width:980px">
    <div class="home-head"><div class="brand"><img src="${ICON}" alt=""><div><h1>Ayarlar</h1>
      <div class="muted small">Sınav ağırlıkları, geçme kuralları ve harf notu tablosu. Değişiklikler bütün derslerin not hesabına uygulanır.</div></div></div>
      <div class="spacer"></div><button class="btn" data-act="grades">Ders notları</button><button class="btn" data-act="home">Bütün sınavlar</button></div>
    ${formCardHTML()}
    ${markerCardHTML()}
    <div class="card"><h2>Sınav ağırlıkları (%)</h2>
      <p class="lead">Başarı notu bu ağırlıklarla hesaplanır. Bir dersin ağırlıkları farklıysa “Ders notları” ekranında yalnızca o ders için değiştirebilirsiniz.</p>
      <div class="row">${W_KEYS.map(([k, t]) => `<label class="f" style="width:240px"><span>${t}</span><input type="number" min="0" max="100" step="any" data-sw="${k}" value="${esc(st.weights[k])}"></label>`).join('')}
        <span id="sw-sum" class="small" style="align-self:flex-end;color:var(--bad)"></span></div></div>
    <div class="card"><h2>Geçme kuralları</h2>
      <div class="grid c3"><label class="f"><span>Yarıyıl sonu / bütünleme notu en az</span><input type="number" min="0" max="100" step="any" data-st="final_min" value="${esc(st.final_min)}"></label>
        <label class="f"><span>Başarı notu en az (geçme notu)</span><input type="number" min="0" max="100" step="any" data-st="pass_mark" value="${esc(st.pass_mark)}"></label>
        <label class="f"><span>Başarı notunun yuvarlanması</span><select data-st="decimals">${[[0, 'Tam sayıya (buçuk yukarı)'], [1, '1 ondalık'], [2, '2 ondalık']].map(([v, t]) => `<option value="${v}" ${Number(st.decimals) === v ? 'selected' : ''}>${t}</option>`).join('')}</select></label></div>
      ${chk('butunleme_replaces_final', 'Bütünleme notu final notunun yerine geçer')}
      ${chk('mazeret_replaces_ara', 'Mazeret sınavı notu ara sınav notu sayılır')}
      ${chk('show_letters', 'Harf notunu göster')}</div>
    <div class="card"><h2>Harf notu tablosu</h2>
      <p class="lead">Her satır, o alt sınırdan itibaren verilen harfi gösterir. En alttaki satır 0'dan başlamalıdır. Yarıyıl sonu notu alt sınırın altında kalan öğrenciye en alttaki harf verilir.</p>
      <table style="max-width:520px"><thead><tr><th>Alt sınır</th><th>Harf</th><th>Katsayı</th><th></th></tr></thead><tbody id="st-letters">
        ${st.letters.map((r, i) => `<tr><td><input type="number" min="0" max="100" step="any" data-li="${i}" data-lc="0" value="${esc(r[0])}"></td><td><input type="text" maxlength="4" data-li="${i}" data-lc="1" value="${esc(r[1])}"></td>
          <td><input type="number" min="0" max="4" step="any" data-li="${i}" data-lc="2" value="${esc(r[2])}"></td><td><button class="btn small danger" data-act="st-letter-del" data-i="${i}">Sil</button></td></tr>`).join('')}</tbody></table>
      <div class="row" style="margin-top:10px"><button class="btn small" data-act="st-letter-add">Satır ekle</button></div></div>
    <div class="row" style="margin-bottom:16px"><button class="btn primary" data-act="st-save">Ayarları kaydet</button><button class="btn" data-act="st-reset">Yönetmelik varsayılanlarına dön</button></div>
    <div class="card"><h2>Yedekleme</h2>
      <p class="lead">${!PHONE && BK ? 'Bütün sınavlar, okunan kâğıtlar ve ayarlar tek bir zip dosyasına yedeklenir. Sınavlar yalnızca bu bilgisayarda durduğu için yedeği ara sıra alıp başka bir yere (USB bellek, e-posta, bulut) kaydedin. Yedek, telefondaki ya da bilgisayara kurulu Sınav Değerlendirme programına “Yedekten yükle” ile aktarılabilir.' : BK ? 'Bütün sınavlar, okunan kâğıtlar ve ayarlar tek bir zip dosyasına yedeklenir. Veriler yalnızca bu telefonda durduğu için yedeği ara sıra alıp telefonun dışına (e-posta, bulut, bilgisayar) kaydedin. Aynı yedek bilgisayardaki Sınav Değerlendirme programına da yüklenebilir.' : `Bütün sınavlar, okunan kâğıtlar ve ayarlar tek bir zip dosyasına yedeklenir. Yedek, başka bir bilgisayardaki ya da telefondaki Sınav Değerlendirme'ye “Yedekten yükle” ile aktarılabilir.`}</p>
      <div class="row"><button class="btn" data-act="backup">Yedek al</button>
        <label class="btn">Yedekten yükle<input type="file" data-file="restore" accept=".zip,application/zip" hidden></label></div>
      ${S.backup ? `<div class="notice ok">Yedek alındı: ${BK ? '' : esc(S.backup.path) + ' '}(${S.backup.files} dosya, ${fmt(S.backup.size / 1048576)} MB)
        ${BK ? `<div class="row" style="margin-top:10px">${dlLink('/api/backup/download?name=' + encodeURIComponent(S.backup.name), PHONE ? 'Yedeği paylaş ya da kaydet' : 'Yedeği indir')}</div>` : ''}</div>` : ''}</div></div>`;
}
async function openSettings() {
  await flushSave(); stopPoll();
  S.cur = null; S.view = 'settings'; S.set = null; S.backup = null;
  render(); window.scrollTo(0, 0);
  const [set, lib] = await Promise.all([api('GET', '/api/settings'), S.mkLib ? S.mkLib : api('GET', '/api/markers')]);
  if (!S.mkLib) { S.mkLib = lib; buildMarkerSprite(); }
  S.mkSlot = 0;
  setSettings(set); render();
}

// ---------------------------------------------------------------- köşe kodu seçimi
// Kütüphanedeki bütün kodlar tek bir resme çizilir; kutucuklar bu resmin parçalarını gösterir.
const MK_COLS = 20, MK_TILE = 60;
function buildMarkerSprite() {
  const items = S.mkLib.items, c = document.createElement('canvas');
  c.width = MK_COLS * MK_TILE; c.height = Math.ceil(items.length / MK_COLS) * MK_TILE;
  const g = c.getContext('2d');
  g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height);
  g.fillStyle = '#fff';
  S.mkIndex = {};
  items.forEach((it, i) => {
    S.mkIndex[it.key] = i;
    const x0 = (i % MK_COLS) * MK_TILE, y0 = Math.floor(i / MK_COLS) * MK_TILE, cell = MK_TILE / (it.n + 2 * it.frame), w = it.bits.length / it.n;
    for (let r = 0; r < it.n; r++) {
      const row = parseInt(it.bits.substr(r * w, w), 16);
      for (let k = 0; k < it.n; k++) if ((row >> (it.n - 1 - k)) & 1) g.fillRect(x0 + (it.frame + k) * cell, y0 + (it.frame + r) * cell, cell, cell);
    }
  });
  S.mkSprite = c.toDataURL('image/png');
}
function mkTile(key, size, extra = '') {
  const i = S.mkIndex[key] ?? S.mkIndex[S.mkLib.default];
  return `class="mk ${extra}" style="width:${size}px;height:${size}px;background-size:${MK_COLS * size}px auto;background-position:-${(i % MK_COLS) * size}px -${Math.floor(i / MK_COLS) * size}px"`;
}
const MK_SLOTS = ['Sol üst', 'Sağ üst', 'Sağ alt', 'Sol alt'];
function markerCardHTML() {
  if (!S.mkLib) return '';
  const cur = (S.set.form.markers && S.set.form.markers.length === 4) ? S.set.form.markers : Array(4).fill(S.mkLib.default);
  const same = cur.every((k) => k === cur[0]) && !S.mkSplit;
  const name = (k) => (S.mkLib.items[S.mkIndex[k]] || {}).name || '';
  const slot = (i) => `<button type="button" ${mkTile(cur[i], 46, 'slot' + (!same && S.mkSlot === i ? ' on' : ''))} data-act="mk-slot" data-i="${i}" title="${esc(MK_SLOTS[i] + ': ' + name(cur[i]))}" aria-label="${esc(MK_SLOTS[i] + ' köşe: ' + name(cur[i]))}" ${same ? 'disabled' : ''}></button>`;
  const groups = S.mkLib.groups.map(([g, title]) => {
    const items = S.mkLib.items.filter((it) => it.group === g);
    return `<h4>${esc(title)} <span class="muted small">(${items.length})</span></h4><div class="mk-grid">${items.map((it) =>
      `<button type="button" ${mkTile(it.key, 40, (same ? cur[0] === it.key : cur[S.mkSlot] === it.key) ? 'on' : '')} data-act="mk-pick" data-key="${esc(it.key)}" title="${esc(it.name)}" aria-label="${esc(it.name)}"></button>`).join('')}</div>`;
  }).join('');
  return `<div class="card" style="--mk-sprite:url(${S.mkSprite})"><h2>Köşe kodları</h2>
      <p class="lead">Formun dört köşesine basılan kare kodlar. Program kâğıdı bu karelerle bulur; içindeki desen sizin seçiminizdir. Önceden basılmış formlar, hangi kodla basılmış olursa olsun okunmaya devam eder.</p>
      <div class="mk-top">
        <div class="mk-page" aria-label="Seçili köşe kodları">${slot(0)}${slot(1)}<span class="muted small">cevap kâğıdı</span>${slot(3)}${slot(2)}</div>
        <div>
          <label class="row" style="gap:8px;flex-wrap:nowrap"><input type="checkbox" id="mk-same" ${same ? 'checked' : ''}> <span>Dört köşede aynı kod</span></label>
          <p class="muted small" style="margin-top:6px">${same ? 'Aşağıdan bir kod seçin; dört köşeye de o basılır.' : 'Önce soldaki kâğıtta bir köşeye, sonra aşağıdan o köşeye basılacak koda dokunun.'}</p>
          <p class="muted small" style="margin-top:6px">Seçili: <b>${esc(same ? name(cur[0]) : MK_SLOTS[S.mkSlot] + ' – ' + name(cur[S.mkSlot]))}</b></p>
        </div>
      </div>
      <div class="mk-lib">${groups}</div>
      <p class="muted small" style="margin-top:8px">Simgeli kodlar net bir tarama ya da fotoğraf ister ve yön için alttaki kod şeridinin okunması gerekir. Düşük çözünürlüklü tarayıcı ya da kamerada “Sade kodlar” daha güvenlidir.</p>
      <div class="row" style="margin-top:14px"><button class="btn primary" data-act="st-save">Ayarları kaydet</button><button class="btn" data-act="st-sample">Örnek formu aç (PDF)</button></div></div>`;
}
function settingsSum() {
  const el = $('#sw-sum'); if (!el || !S.set) return;
  const t = W_KEYS.reduce((a, [k]) => a + (Number(S.set.weights[k]) || 0), 0);
  el.textContent = Math.abs(t - 100) < 1e-6 ? '' : `Toplam ${fmt(t)}; 100 olmalı`;
}

// ---------------------------------------------------------------- dosyalar
async function uploadTo(path, file) {
  return api('POST', eurl(`${path}?name=${encodeURIComponent(file.name)}`), file);
}
async function handleFiles(kind, files) {
  files = Array.from(files || []);
  if (kind.startsWith('logo-') && files.length) {
    try { S.setMeta.logos = (await api('POST', '/api/settings/logo?side=' + kind.slice(5), files[0])).logos; render(); toast('Logo yüklendi.', 'ok'); } catch (e) { fail(e); }
    return;
  }
  if (kind === 'restore' && files.length) {
    if (!await confirmBox('Yedek yüklensin mi?', 'Yedekteki sınavlar buradaki verilere eklenir; aynı sınav burada da varsa yedekteki hâli üzerine yazılır.', 'Yedeği yükle')) return;
    try {
      toast('Yedek yükleniyor…');
      const out = await api('POST', '/api/backup/restore', files[0]);
      toast(`Yedek yüklendi: ${out.exams} sınav var.`, 'ok');
      if (S.view === 'settings') { setSettings(await api('GET', '/api/settings')); render(); }
    } catch (e) { fail(e); }
    return;
  }
  if (!files.length || !S.cur) return;
  await flushSave();
  try {
    if (kind === 'key') {
      toast('Cevap anahtarı okunuyor…');
      const out = BK ? await BK.readKey(S.cur.id, files[0], curBk())
        : await api('POST', eurl(`/key/upload?name=${encodeURIComponent(files[0].name)}&booklet=${curBk()}`), files[0]);
      applyPayload(out.exam); S.keyNotes = out.notes || [];
      if (out.booklet) S.kb = out.booklet;
      render();
      toast(out.empty.length ? `Anahtar okundu; ${out.empty.length} soru boş kaldı, kontrol edin.` : 'Cevap anahtarı okundu. Ekrandaki işaretleri kontrol edin.', out.empty.length ? '' : 'ok');
    } else if (kind === 'scores') {
      const out = await api('POST', eurl(`/scores/upload?name=${encodeURIComponent(files[0].name)}&max=${encodeURIComponent(extMax())}`), files[0]);
      applyPayload(out.exam); render();
      toast(`${out.count} öğrencinin notu aktarıldı.` + (out.skipped ? ` ${out.skipped} satırın puanı okunamadı.` : ''), out.skipped ? '' : 'ok');
    } else if (kind === 'roster') {
      const out = await uploadTo('/roster/upload', files[0]);
      applyPayload(out.exam); render(); toast(`${out.count} öğrenci yüklendi.`, 'ok');
    } else if (kind === 'papers' && BK) {
      const sum = await BK.readPapers(S.cur.id, files, async (text, pct, changed) => {
        S.uploading = text; S.upPct = pct;
        if (changed) await loadPapers();
        if (S.step === 5 && !S.rv) refreshPapersZone();
      });
      S.uploading = ''; S.upPct = 0;
      await loadPapers(); if (S.step === 5 && !S.rv) refreshPapersZone(); else refreshSide();
      toast(sum.text, sum.kind);
    } else if (kind === 'papers') {
      startPoll();
      for (const f of files) {
        S.uploading = f.name; refreshPapersZone();
        try { await uploadTo('/papers/upload', f); } catch (e) { toast(`${f.name}: ${e.message}`, 'bad'); }
      }
      S.uploading = '';
      await loadPapers(); refreshPapersZone(); startPoll();
    }
  } catch (e) { S.uploading = ''; fail(e); }
}

async function openForm(kind) {
  await flushSave();
  if (kind === 'filled-key' && BKS()) kind += '&booklet=' + curBk();
  try {
    if (BK) {
      toast('PDF hazırlanıyor…');
      await BK.download(eurl('/form.pdf?kind=' + kind));
    } else if (S.app.can_open) {
      const out = await api('POST', eurl('/form/save?kind=' + kind));
      toast(out.opened ? `PDF açıldı: ${out.name}` : `PDF kaydedildi: ${out.path}`, 'ok');
    } else {
      const r = await fetch(withToken(eurl('/form.pdf?kind=' + kind)));
      if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error || 'PDF üretilemedi.');
      window.open(URL.createObjectURL(await r.blob()), '_blank');
    }
  } catch (e) { fail(e); }
}

// ---------------------------------------------------------------- olaylar
const A = {
  'new-exam': () => newExamDialog(),
  'close-modal': () => { $('#modal').innerHTML = ''; },
  'create-exam': async () => {
    const external = ($('input[name=n-kind]:checked') || {}).value === 'dis';
    const body = { info: { ders_kodu: $('#n-kod').value, ders_adi: $('#n-ad').value, sinav_turu: $('#n-tur').value, tarih: $('#n-tarih').value, saat: $('#n-saat').value },
      n_questions: Number($('#n-soru').value) || 20, n_options: Number($('#n-sik').value) || 5, external };
    const out = await api('POST', '/api/exams', body);
    $('#modal').innerHTML = '';
    await openExam(out.id, 1);
  },
  'open-exam': (el) => openExam(el.dataset.id, 1),
  'copy-exam': async (el) => { const out = await api('POST', `/api/exams/${el.dataset.id}/copy`); toast('Sınavın kopyası açıldı; tarihini ve bilgilerini güncelleyin.', 'ok'); await openExam(out.id, 1); },
  'delete-exam': async (el) => {
    if (!await confirmBox('Sınav silinsin mi?', `“${el.dataset.title}” listeden kaldırılır. Dosyaları sınav klasöründeki “_Silinenler” klasörüne taşınır.`, 'Sil', true)) return;
    await api('DELETE', `/api/exams/${el.dataset.id}`); await goHome();
  },
  home: () => goHome(),
  reports: () => openReports(),
  grades: () => openGrades(),
  settings: () => openSettings(),
  help: () => openHelp(),
  'mk-slot': (el) => { S.mkSlot = Number(el.dataset.i); render(); },
  'mk-pick': (el) => {
    const f = S.set.form, cur = (f.markers && f.markers.length === 4) ? f.markers.slice() : Array(4).fill(S.mkLib.default);
    const same = cur.every((k) => k === cur[0]) && !S.mkSplit;
    if (same) f.markers = Array(4).fill(el.dataset.key); else { cur[S.mkSlot] = el.dataset.key; f.markers = cur; }
    const lib = $('.mk-lib'), top = lib ? lib.scrollTop : 0;
    render();
    if ($('.mk-lib')) $('.mk-lib').scrollTop = top;
  },
  about: () => aboutDialog(),
  'gr-tab': (el) => { S.gr.tab = el.dataset.tab; render(); },
  'gr-course': (el) => openGrades(el.dataset.key, 'ders'),
  'gr-student': (el) => openStudent(el.dataset.no),
  'gr-save-w': async () => {
    await api('PUT', '/api/grades/course/weights', { key: S.gr.key, weights: S.gr.w });
    S.gr.exported = null; await loadCourse(); render(); toast('Bu dersin ağırlıkları kaydedildi; notlar yeniden hesaplandı.', 'ok');
  },
  'gr-reset-w': async () => {
    await api('PUT', '/api/grades/course/weights', { key: S.gr.key, weights: null });
    S.gr.exported = null; await loadCourse(); render(); toast('Bu ders varsayılan ağırlıklara döndü.', 'ok');
  },
  'gr-export': async () => {
    S.gr.exported = await api('POST', '/api/grades/course/export', { key: S.gr.key, program: S.gr.program, open: true });
    render(); toast('Not çizelgesi oluşturuldu.', 'ok');
  },
  'gr-student-export': async () => {
    S.gr.trExported = await api('POST', '/api/grades/student/export', { no: S.gr.tr.no, open: true });
    render(); toast('Not dökümü oluşturuldu.', 'ok');
  },
  'st-letter-add': () => { S.set.letters.push([0, '', 0]); render(); },
  'st-letter-del': (el) => { S.set.letters.splice(Number(el.dataset.i), 1); render(); },
  'st-save': async () => {
    const { courses, ...body } = S.set; void courses;
    setSettings(await api('PUT', '/api/settings', body)); render(); toast('Ayarlar kaydedildi.', 'ok');
  },
  'st-reset': async () => {
    if (!await confirmBox('Varsayılanlara dönülsün mü?', 'Ağırlıklar, geçme kuralları ve harf notu tablosu yönetmelikteki varsayılan değerlere döner. Derslere özel ağırlıklar korunur.', 'Varsayılanlara dön')) return;
    setSettings(await api('POST', '/api/settings/reset')); render(); toast('Varsayılan ayarlar yüklendi.', 'ok');
  },
  dl: (el) => BK.download(el.dataset.url),
  'logo-del': async (el) => { S.setMeta.logos = (await api('DELETE', '/api/settings/logo?side=' + el.dataset.side)).logos; render(); },
  'st-sample': async () => {
    const { courses, ...body } = S.set; void courses;
    setSettings(await api('PUT', '/api/settings', body));          // örnek, kaydedilmiş ayarlarla üretilir
    render();
    if (BK) return BK.download('/api/settings/form.pdf');
    const r = await fetch(withToken('/api/settings/form.pdf'));
    if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error || 'PDF üretilemedi.');
    window.open(URL.createObjectURL(await r.blob()), '_blank');
  },
  'images-export': async () => {
    if (BK) { toast('Kâğıt görüntüleri hazırlanıyor…'); return BK.download(eurl('/images.zip')); }
    const out = await api('POST', eurl('/images/export'));
    toast(`${out.count} kâğıt görüntüsü kaydedildi: ${out.path}`, 'ok');
  },
  backup: async () => { toast('Yedek alınıyor…'); S.backup = await api('POST', '/api/backup'); render(); toast('Yedek alındı.', 'ok'); },
  'rep-tab': (el) => { S.rep.tab = el.dataset.tab; $('#rep-body').innerHTML = repBodyHTML(); },
  'rep-sort': (el) => {
    const so = S.rep.sort, key = el.dataset.key;
    S.rep.sort = { tab: S.rep.tab, key, dir: so && so.tab === S.rep.tab && so.key === key ? -so.dir : 1 };
    $('#rep-body').innerHTML = repBodyHTML();
  },
  'rep-drill': (el) => {
    const tab = S.rep.tab, key = el.dataset.key;
    if (tab === 'ogrenci') S.rep.f.q = key; else S.rep.f[tab] = key;
    S.rep.tab = 'kayit';
    return refreshReports(true);
  },
  'rep-open-exam': (el) => openExam(el.dataset.id, 5),
  'rep-clear': () => { S.rep.f = { ...REP_EMPTY }; S.rep.exported = null; return refreshReports(true); },
  'rep-export': async () => {
    S.rep.exported = await api('POST', '/api/reports/export', { filters: S.rep.f, open: true });
    $('#rep-body').innerHTML = repBodyHTML();
    toast(S.rep.exported.opened ? 'Rapor oluşturuldu ve açıldı.' : 'Rapor oluşturuldu.', 'ok');
  },
  'rep-open': (el) => api('POST', '/api/reports/open', el.dataset.name ? { name: el.dataset.name } : {}),
  step: (el) => goStep(Number(el.dataset.step)),
  'open-folder': () => api('POST', eurl('/open'), {}),
  'open-out': (el) => api('POST', eurl('/open'), { name: el.dataset.name }),
  pv: (el) => { S.pv = el.dataset.kind; render(); },
  form: (el) => openForm(el.dataset.kind),
  qcount: (el) => setQuestionCount(ex().questions.length + Number(el.dataset.d)),
  qtype: (el) => { const qs = ex().questions.map((q) => ({ ...q })); qs[Number(el.dataset.i)].type = el.dataset.type; return saveNow({ questions: qs }); },
  equalize: () => { const t = Number($('#eqtotal').value); if (!(t > 0)) return toast('Toplam puan sıfırdan büyük olmalı.', 'bad'); const n = ex().questions.length; return saveNow({ questions: ex().questions.map((q) => ({ ...q, points: t / n })) }); },
  bulk: () => {
    const n = ex().questions.length, a = Math.max(1, Number($('#bfrom').value) || 1), b = Math.min(n, Number($('#bto').value) || n);
    const type = $('#btype').value, pv = $('#bpoints').value;
    if (a > b) return toast('Başlangıç sorusu bitiş sorusundan büyük olamaz.', 'bad');
    if (!type && pv === '') return toast('Tür ya da puan seçin.', 'bad');
    const qs = ex().questions.map((q, i) => (i + 1 >= a && i + 1 <= b) ? { type: type || q.type, points: pv === '' ? q.points : Number(pv) } : { ...q });
    return saveNow({ questions: qs });
  },
  key: (el) => {
    const q = Number(el.dataset.q), ch = el.dataset.ch, b = curBk(), key = keyOf(b).slice();
    key[q] = key[q] === ch ? '' : ch;
    setKeyLocal(b, key);
    const row = $(`[data-krow="${q}"]`); if (row) row.outerHTML = keyRowHTML(q);
    const st = $('#keystatus'); if (st) st.innerHTML = keyStatusHTML();
    const tabs = $('#keytabs'); if (tabs) tabs.outerHTML = keyTabsHTML();
    queueSave(keyPatch(b, key), 350);
  },
  'key-bk': async (el) => { await flushSave(); S.kb = el.dataset.b; S.keyNotes = []; render(); },
  'key-clear': async () => { if (await confirmBox('Cevap anahtarı temizlensin mi?', 'Bütün soruların doğru cevabı silinir.', 'Temizle', true)) { S.keyNotes = []; return saveNow(keyPatch(curBk(), ex().key.map(() => ''))); } },
  'roster-paste': async () => {
    const text = $('#roster-text').value;
    if (!text.trim()) return toast('Önce listeyi kutuya yapıştırın.', 'bad');
    const out = await api('PUT', eurl('/roster'), { text }); applyPayload(out.exam); render(); toast(`${out.count} öğrenci kaydedildi.`, 'ok');
  },
  'scores-paste': async () => {
    const text = $('#scores-text').value;
    if (!text.trim()) return toast('Önce notları kutuya yapıştırın.', 'bad');
    const out = await api('PUT', eurl('/scores'), { text, max: extMax() });
    applyPayload(out.exam); render(); toast(`${out.count} öğrencinin notu kaydedildi.` + (out.skipped ? ` ${out.skipped} satırın puanı okunamadı.` : ''), 'ok');
  },
  'scores-clear': async () => { if (await confirmBox('Notlar silinsin mi?', 'Bu sınava aktarılan bütün notlar silinir.', 'Sil', true)) { const out = await api('PUT', eurl('/scores'), { scores: [], max: extMax() }); applyPayload(out.exam); render(); } },
  'roster-clear': async () => { if (await confirmBox('Sınıf listesi silinsin mi?', 'Okunan kâğıtlar silinmez; yalnızca ad eşleştirmesi kalkar.', 'Sil', true)) { const out = await api('PUT', eurl('/roster'), { roster: [] }); applyPayload(out.exam); render(); } },
  'fix-digits': (el) => saveNow({ id_digits: Number(el.dataset.n) }),
  reread: async (el) => { await api('POST', eurl('/files/reread?name=' + encodeURIComponent(el.dataset.name))); await loadPapers(); refreshPapersZone(); startPoll(); },
  'file-del': async (el) => { if (await confirmBox('Dosya silinsin mi?', `“${el.dataset.name}” ve bu dosyadan okunan bütün kâğıtlar silinir.`, 'Sil', true)) { await api('DELETE', eurl('/files?name=' + encodeURIComponent(el.dataset.name))); await loadPapers(); refreshPapersZone(); } },
  'papers-clear': async () => { if (await confirmBox('Bütün kâğıtlar silinsin mi?', 'Yüklenen dosyalar ve okunan bütün kâğıtlar silinir. Sınav tanımı ve cevap anahtarı kalır.', 'Tümünü sil', true)) { await api('DELETE', eurl('/papers')); await loadPapers(); S.exported = null; refreshPapersZone(); } },
  review: (el) => openReview(el.dataset.id),
  'review-first': () => { const r = S.papers.rows.find((x) => x.needs_review); if (r) openReview(r.id); },
  'rv-close': () => closeReview(),
  'rv-go': (el) => { if (el.dataset.id) openReview(el.dataset.id); },
  'rv-set': (el) => {
    const q = Number(el.dataset.q), ch = el.dataset.ch, ans = S.rv.paper.answers.slice();
    ans[q] = ans[q] === ch ? '' : ch;
    return rvUpdate({ answers: ans });
  },
  'rv-suggest': (el) => rvUpdate({ student_no: el.dataset.no }),
  'rv-booklet': (el) => rvUpdate({ booklet: el.dataset.b }),
  'cam-open': openCamera,
  'cam-close': closeCamera,
  'cam-shot': () => camShot(true),
  'rv-done': async () => {
    const cont = S.rvFlagged;
    if (S.rv.paper.flags.length) await rvUpdate({ reviewed: true });
    const next = S.rv.next_review;
    if (cont && next) return openReview(next);
    return closeReview();
  },
  'rv-delete': async () => { if (await confirmBox('Kâğıt silinsin mi?', 'Bu kâğıt değerlendirmeden çıkarılır.', 'Sil', true)) { const nx = S.rv.next || S.rv.prev; await api('DELETE', eurl('/papers/' + S.rv.paper.id)); if (nx) return openReview(nx); return closeReview(); } },
  export: async () => {
    const out = await api('POST', eurl('/export'), { include_absent: S.includeAbsent, open: true });
    S.exported = out; render();
    toast(out.opened ? 'Rapor oluşturuldu ve açıldı.' : 'Rapor oluşturuldu.', 'ok');
  },
};

document.addEventListener('click', (ev) => {
  const el = ev.target.closest('[data-act]');
  if (!el || el.disabled) return;
  const inner = ev.target.closest('button, a, input, label');
  if (inner && inner !== el && el.contains(inner) && inner.dataset.act === undefined) return;
  Promise.resolve().then(() => A[el.dataset.act](el, ev)).catch(fail);
});
document.addEventListener('keydown', (ev) => {
  const tag = (ev.target.tagName || '').toLowerCase();
  if (ev.key === 'Enter' && ev.target.matches('.exam-item, tr.clickable')) { ev.target.click(); return; }
  if (ev.key === 'Escape' && tag === 'input' && ev.target.type === 'search') return;
  if (ev.key === 'Enter' && tag === 'input' && ['rv-no', 'rv-name', 'qcount', 'iddig'].includes(ev.target.id)) { ev.target.blur(); return; }
  if (ev.key === 'Escape') { if ($('#modal').innerHTML) $('#modal').innerHTML = ''; else if (S.rv) closeReview(); return; }
  if (S.rv && !$('#modal').innerHTML && !['input', 'textarea', 'select'].includes(tag)) {
    if (ev.key === 'ArrowLeft' && S.rv.prev) openReview(S.rv.prev);
    if (ev.key === 'ArrowRight' && S.rv.next) openReview(S.rv.next);
  }
});
document.addEventListener('input', (ev) => {
  const t = ev.target;
  if (t.id === 'home-q') { S.homeQ = t.value; const l = $('#exam-list'); if (l) l.innerHTML = examListHTML(); return; }
  if (t.id === 'paper-q') { S.paperQ = t.value; refreshPapersZone(); return; }
  if (t.dataset.gw !== undefined && S.gr) { S.gr.w[t.dataset.gw] = t.value === '' ? 0 : Number(t.value); weightSum(); return; }
  if (t.dataset.sw !== undefined && S.set) { S.set.weights[t.dataset.sw] = t.value === '' ? 0 : Number(t.value); settingsSum(); return; }
  if (t.dataset.li !== undefined && S.set) { const v = t.value; S.set.letters[Number(t.dataset.li)][Number(t.dataset.lc)] = t.dataset.lc === '1' ? v : (v === '' ? 0 : Number(v)); return; }
  if (t.dataset.sf !== undefined && S.set) { S.set.form[t.dataset.sf] = t.dataset.sf === 'rules' ? t.value.split('\n') : t.value; return; }
  if (t.dataset.st !== undefined && S.set && t.type !== 'checkbox' && t.tagName !== 'SELECT') { S.set[t.dataset.st] = t.value === '' ? 0 : Number(t.value); return; }
  if (t.id === 'gr-sq' && S.gr) {
    S.gr.sq = t.value; clearTimeout(S.gr.timer);
    S.gr.timer = setTimeout(async () => {
      try { S.gr.students = S.gr.sq.trim() ? (await api('GET', '/api/grades/students?q=' + encodeURIComponent(S.gr.sq))).students : []; } catch (e) { return fail(e); }
      const l = $('#gr-slist');
      if (l) l.innerHTML = S.gr.students.length ? `<div class="scroll" style="max-height:260px;margin-top:12px"><table><tbody>${S.gr.students.map((p) => `<tr class="clickable" data-act="gr-student" data-no="${esc(p.no)}" tabindex="0"><td class="num" style="width:180px"><b>${esc(p.no)}</b></td><td>${esc(p.name) || '—'}</td></tr>`).join('')}</tbody></table></div>` : (S.gr.sq.trim() ? '<div class="notice info" style="margin-top:12px">Aramaya uyan öğrenci yok.</div>' : '');
    }, 250);
    return;
  }
  if (t.dataset.rf !== undefined && S.rep && t.tagName !== 'SELECT') {
    S.rep.f[t.dataset.rf] = t.value;
    clearTimeout(S.rep.timer); S.rep.timer = setTimeout(() => refreshReports(false), 300);
    return;
  }
  if (t.dataset.info !== undefined && t.tagName !== 'SELECT' && S.cur) {
    ex().info[t.dataset.info] = t.value; queueSave({ info: { [t.dataset.info]: t.value } });
  } else if (t.dataset.qpoints !== undefined && S.cur) {
    const v = Number(t.value);
    if (t.value === '' || Number.isNaN(v) || v < 0) return;
    ex().questions[Number(t.dataset.qpoints)].points = v;
    const tot = ex().questions.reduce((a, q) => a + Number(q.points || 0), 0);
    S.cur.total_points = tot; const el = $('#ptotal'); if (el) el.textContent = fmt(tot);
    queueSave({ questions: ex().questions.map((q) => ({ ...q })) });
  }
});
document.addEventListener('change', (ev) => {
  const t = ev.target;
  if (t.dataset.file) { const files = Array.from(t.files); t.value = ''; handleFiles(t.dataset.file, files); return; }
  if (t.dataset.rf !== undefined && S.rep && t.tagName === 'SELECT') { S.rep.f[t.dataset.rf] = t.value; refreshReports(false); return; }
  if (t.dataset.dz !== undefined && S.gr) {
    api('PUT', '/api/grades/course/absent', { key: S.gr.key, no: t.dataset.dz, absent: t.checked })
      .then(() => { S.gr.exported = null; return loadCourse(); }).then(render).catch(fail);
    return;
  }
  if (t.id === 'gr-course' && S.gr) { S.gr.key = t.value; S.gr.program = ''; S.gr.exported = null; loadCourse().then(render).catch(fail); return; }
  if (t.id === 'gr-program' && S.gr) { S.gr.program = t.value; S.gr.exported = null; loadCourse().then(render).catch(fail); return; }
  if (t.id === 'mk-same' && S.set) {
    const f = S.set.form, cur = (f.markers && f.markers.length === 4) ? f.markers : Array(4).fill(S.mkLib.default);
    S.mkSplit = !t.checked;
    if (t.checked) f.markers = Array(4).fill(cur[S.mkSlot || 0]);
    S.mkSlot = 0;
    render(); return;
  }
  if (t.dataset.ff !== undefined && S.set) {
    const all = ((S.setMeta || {}).form_fields || []).map(([k]) => k), max = (S.setMeta || {}).form_max_fields || 6;
    const on = new Set(S.set.form.fields); if (t.checked) on.add(t.dataset.ff); else on.delete(t.dataset.ff);
    if (on.size > max) { t.checked = false; toast(`Bilgi kutusuna en fazla ${max} alan sığar.`, 'bad'); return; }
    S.set.form.fields = all.filter((k) => on.has(k)); return;
  }
  if (t.dataset.sf !== undefined && S.set) { S.set.form[t.dataset.sf] = t.dataset.sf === 'rules' ? t.value.split('\n') : t.value; return; }
  if (t.dataset.st !== undefined && S.set) { S.set[t.dataset.st] = t.type === 'checkbox' ? t.checked : Number(t.value); return; }
  if (!S.cur) return;
  if (t.dataset.info !== undefined && t.tagName === 'SELECT') { ex().info[t.dataset.info] = t.value; queueSave({ info: { [t.dataset.info]: t.value } }, 50); return; }
  if (t.id === 'qcount') return void setQuestionCount(t.value);
  if (t.id === 'nopt') return void saveNow({ n_options: Number(t.value) });
  if (t.id === 'nbk') return void saveNow({ booklets: Number(t.value) || 1 });
  if (t.id === 'rv-pick') { if (t.value) rvUpdate({ student_no: t.value }); return; }
  if (t.id === 'cam-dev') return void camStart(t.value).catch(fail);
  if (t.id === 'cam-auto') { CAM.auto = t.checked; CAM.steady = 0; return; }
  if (t.id === 'iddig') return void saveNow({ id_digits: Math.max(1, Math.min(S.app.max_id_digits, Number(t.value) || 9)) });
  if (t.id === 'only-review') { S.onlyReview = t.checked; return refreshPapersZone(); }
  if (t.id === 'ext-max' && (ex().scores || []).length) {
    api('PUT', eurl('/scores'), { scores: [], keep: true, max: extMax() }).then((out) => { applyPayload(out.exam); render(); }).catch((e) => { fail(e); render(); });
    return;
  }
  if (t.id === 'inc-absent') { S.includeAbsent = t.checked; return; }
  if (t.id === 'rv-no' && S.rv) return void rvUpdate({ student_no: t.value });
  if (t.id === 'rv-name' && S.rv) return void rvUpdate({ name: t.value });
});
document.addEventListener('dragover', (ev) => {
  ev.preventDefault();
  const z = ev.target.closest ? ev.target.closest('[data-drop]') : null;
  $$('.drop.over').forEach((x) => { if (x !== z) x.classList.remove('over'); });
  if (z) z.classList.add('over');
});
document.addEventListener('dragleave', (ev) => { if (!ev.relatedTarget) $$('.drop.over').forEach((x) => x.classList.remove('over')); });
document.addEventListener('drop', (ev) => {
  ev.preventDefault();
  $$('.drop.over').forEach((x) => x.classList.remove('over'));
  const z = ev.target.closest ? ev.target.closest('[data-drop]') : null;
  if (z && ev.dataTransfer) handleFiles(z.dataset.drop, ev.dataTransfer.files);
});
if (!BK) {
  window.addEventListener('pagehide', () => { try { navigator.sendBeacon(withToken('/api/bye')); } catch (e) { /* yok say */ } });
  setInterval(() => { fetch('/api/ping', { headers: { 'X-SD-Token': TOKEN } }).catch(() => {}); }, 5000);
}

(async function boot() {
  try {
    S.app = await api('GET', '/api/app');
    await api('GET', '/api/ping');
    await goHome();
  } catch (e) {
    $('#root').innerHTML = `<p class="boot">${esc(e.message)}</p>`;
  }
})();
