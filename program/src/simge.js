/* Düğme simgeleri. Aşağıdaki çizgiler yalnız resim yüklenemeyen eski önizlemelerde yedektir. simge('ses') → svg metni; simgeli(dugme, 'ses', 'Dinle') → simge + yazı */
const SIMGE = {
  goz: '<path d="M2 12s3.600-6.500 10-6.500S22 12 22 12s-3.600 6.500-10 6.500S2 12 2 12z"/><circle cx="12" cy="12" r="2.800"/>',
  ampul: '<path d="M9 18h6M10 21h4M12 3a6.200 6.200 0 0 0-3.900 11c.7.600.9 1.200.9 2h6c0-.8.2-1.400.9-2A6.200 6.200 0 0 0 12 3z"/>',
  sil: '<path d="M9 5h11v14H9l-6-7z"/><path d="M12.500 9.500l5 5M17.500 9.500l-5 5"/>',
  geri: '<path d="M9 14 4 9l5-5M4 9h10.500a5.500 5.500 0 0 1 0 11H11"/>',
  gec: '<path d="M5 5l9 7-9 7z" fill="currentColor"/><path d="M19 5v14"/>',
  kapat: '<path d="M6 6l12 12M18 6 6 18"/>',
  tekrar: '<path d="M17 2l4 4-4 4M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4M21 13v2a3 3 0 0 1-3 3H3"/>',
  resim: '<rect x="3.500" y="4.500" width="17" height="15" rx="2"/><path d="m4 16 4.500-4.500 4 4 2.500-2.500 5 5"/><circle cx="15.500" cy="9" r="1.300"/>',
  oynat: '<path d="M7 4.500 19.500 12 7 19.500z" fill="currentColor"/>',
  hepsi: '<path d="M4 5.500 11.500 12 4 18.500zM12.500 5.500 20 12l-7.500 6.500z" fill="currentColor"/>',
  durdur: '<path d="M8.500 5v14M15.500 5v14" stroke-width="3.500"/>',
  kalem: '<path d="M4 20l1-4.500L16.500 4a2.100 2.100 0 0 1 3 0l.500.500a2.100 2.100 0 0 1 0 3L8.500 19z"/><path d="M14.500 6l3.500 3.500"/>',
  yari: '<circle cx="12" cy="12" r="8.500"/><path d="M12 3.500a8.500 8.500 0 0 1 0 17z" fill="currentColor"/>',
  ok: '<path d="M4 12h15M13 5.500 19.500 12 13 18.500" stroke-width="2.600"/>',
  tamam: '<path d="M4.500 12.500 10 18 19.500 7" stroke-width="3"/>',
  sure: '<circle cx="12" cy="13.500" r="7.500"/><path d="M12 9.500v4l2.600 1.700M9.500 2.500h5"/>'
};
const SES_GORSEL = { ses: SES_SIMGESI, yavas: SES_YAVAS, hizli: SES_HIZLI };   /* kullanıcının görselleri */
/* Kullanıcının simge sayfalarından kesilen yuvarlak düğmeler (gorsel/kaynak/art/simge, betik/simge_yap.py): eski ad → dosya */
const SIMGE_RESIM = { goz: 'goster', ampul: 'ipucu', sil: 'sil', geri: 'geri', gec: 'atla', kapat: 'kapat', yardim: 'yardim', tekrar: 'surekli', yeniden: 'yeniden', resim: 'resim', oynat: 'oynat', hepsi: 'sirayla', durdur: 'dur', duraklat: 'duraklat', kupa: 'kupa', madalya: 'madalya', roket: 'roket', bayrak: 'bayrak', tac: 'tac', begen: 'begen', sonraki: 'sonraki', onceki: 'onceki', kalem: 'yaz', yari: 'yari', ok: 'ileri', tamam: 'dogru', yanlis: 'yanlis', sure: 'sure', okuyan: 'okuyan', yildiz: 'yildiz', yildizbos: 'yildizbos', ara: 'ara', kisiekle: 'kisiekle', kisisil: 'kisisil', duzenle: 'duzenle', ilerleme: 'ilerleme', yedekal: 'yedekal', yedekyukle: 'yedekyukle', buyukyazi: 'buyukyazi', kilit: 'kilit', bastan: 'bastan', anlatim: 'anlatim', sessiz: 'sessiz', filiz: 'filiz', agac: 'agac', dag: 'dag', hedef: 'hedef', rekor: 'rekor' };
function simge(ad) {
  const k = SES_GORSEL[ad] || (SIMGE_RESIM[ad] && typeof Kaynak !== 'undefined' && Kaynak.resimVar && Kaynak.resimVar('simge/' + SIMGE_RESIM[ad]) ? Kaynak.resim('simge/' + SIMGE_RESIM[ad]) : null);
  if (k) return '<img class="simge" src="' + k + '" alt="" draggable="false" style="width:1.6em;height:1.6em;vertical-align:-.45em;flex:none">';
  return '<svg class="simge" viewBox="0 0 24 24" width="1.25em" height="1.25em" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="vertical-align:-.25em;flex:none">' + SIMGE[ad] + '</svg>'; }
/* bitiş ekranının büyük simgesi: kusursuz → madalya, geçti → kupa, kaldı → yeniden (oyunlarda roket: güzel başlangıç) */
function bitisSimge(ust, kusursuz, gecti, yoksa, rekor) { const d = document.createElement('div'); d.className = 'bitsim'; d.innerHTML = simge(kusursuz ? 'madalya' : rekor ? 'rekor' : gecti ? 'kupa' : yoksa || 'yeniden'); ust.append(d); return d; }
/* önceki en iyi puan geçildiyse bir satır: once null ya da 0 ise ilk oyundur, yazılmaz */
function rekorYaz(ust, once, p, birim) { if (!(once > 0 && p > once)) return; const y = document.createElement('p'); y.className = 'rekory'; y.textContent = 'Yeni rekor! Önceki en iyin ' + once + ' ' + (birim || 'puan') + '.'; ust.append(y); }
/* oyun derecesinin simgesi: filizden taca */
const DERECE_S = { 'Isınma': 'filiz', 'Kolay': 'agac', 'Orta': 'dag', 'Zor': 'roket', 'Usta': 'tac' };
function dereceSimge(ust, ad) { const i = document.createElement('i'); i.className = 'ders7'; i.innerHTML = simge(DERECE_S[ad] || 'hedef'); ust.append(i); return i; }
function simgeli(b, ad, yazi) { b.innerHTML = simge(ad); if (yazi) { const s = document.createElement('span'); s.textContent = ' ' + yazi; b.append(s); } return b; }
