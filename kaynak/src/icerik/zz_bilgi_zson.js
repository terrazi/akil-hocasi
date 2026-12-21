/* banka kayıtlarını konulara bağla (yinelenen çağrı zararsızdır) */
bankaHepsi();
/* aynı adı taşıyan konuların ayırt edilmesi (kimlikler ve ilerleme kayıtları değişmez) */
(function () {
  const AD = {
    'h3-1-7': 'Okulun bölümleri ve görevliler', 'h3-1-8': 'Duygular ve empati', 'h3-4-5': 'Yaya, araç ve bisiklette güvenlik',
    'm4-1-10': 'Sayıları karşılaştırma ve sıralama (pekiştirme)', 'm4-3-4': 'Bölme işlemi ve kalan (pekiştirme)',
    'm4-5-4': 'Üçgen, kare ve dikdörtgen (pekiştirme)', 'm4-6-6': 'Zaman ölçüleri (pekiştirme)',
    't4-3-5': 'Sözcükte kök ve ek (pekiştirme)', 't4-2-4': 'Cümlenin ögeleri: özne ve yüklem (pekiştirme)',
    't4-3-1': 'Eş ve zıt anlamlı sözcükler (pekiştirme)', 't4-4-8': 'Deyimler ve atasözleri (pekiştirme)'
  };
  DERSLER.forEach(function (k) { if (AD[k.id]) k.ad = AD[k.id]; });
})();
