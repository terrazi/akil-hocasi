/* Fıkraları ve karikatür tariflerini Word dosyası olarak yazar: cikti/Fikralar-ve-Karikatur-Tarifleri.docx
   Kullanım: node tools_fikra_word.js */
const fs = require('fs');
const { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType, BorderStyle, ShadingType, PageBreak } = require('docx');
const v = JSON.parse(fs.readFileSync('/tmp/fikralar.json', 'utf8'));
const no = n => String(n).padStart(3, '0');
const P = (t, o) => new Paragraph(Object.assign({ children: [new TextRun({ text: t, font: 'Calibri', size: 22 })] }, o || {}));
const cocuklar = [];
cocuklar.push(new Paragraph({ text: 'Bilgi Atölyesi · Teneffüs Arası', heading: HeadingLevel.TITLE, alignment: AlignmentType.CENTER }));
cocuklar.push(new Paragraph({ text: 'Fıkralar ve Karikatür Tarifleri', heading: HeadingLevel.HEADING_1, alignment: AlignmentType.CENTER }));
cocuklar.push(P('3. ve 4. sınıf öğrencileri için 206 fıkra. Her fıkranın altında, üstünde gösterilecek karikatür için bir tarif vardır.', { spacing: { before: 240, after: 120 } }));
cocuklar.push(new Paragraph({ text: 'Görselleri üretirken', heading: HeadingLevel.HEADING_2 }));
[
  'Hepsi aynı çizim tarzında olsun: renkli, yumuşak hatlı, çocuk kitabı karikatürü. Korkutucu ya da karanlık olmasın.',
  'Görselin içinde yazı, konuşma balonu ya da harf BULUNMASIN. Metni program zaten altına yazıyor.',
  'Oran: yatay, yaklaşık 16:9 (ör. 1280 x 720). Zemin sade olsun; figürler ortada ve büyük görünsün.',
  'Dosya adı fıkranın numarası olsun: 001.jpg, 002.jpg ... 206.jpg. Numaralar bu dosyadaki sırayla aynı olmalı.',
  'Nasreddin Hoca bölümünde Hoca hep aynı görünsün: beyaz sarıklı, ak sakallı, kahverengi cüppeli, güler yüzlü.',
  'Okul bölümünde öğretmen ve öğrenciler aynı sınıf ortamında, aynı karakterlerle olursa daha tutarlı olur.'
].forEach(t => cocuklar.push(P('•  ' + t, { spacing: { after: 80 }, indent: { left: 280 } })));
cocuklar.push(new Paragraph({ children: [new PageBreak()] }));
v.k.forEach(konu => {
  cocuklar.push(new Paragraph({ text: konu, heading: HeadingLevel.HEADING_1 }));
  v.l.filter(x => x.k === konu).forEach(x => {
    cocuklar.push(new Paragraph({ text: no(x.g) + ' · ' + x.b, heading: HeadingLevel.HEADING_2 }));
    String(x.m).split('\n').forEach(sat => cocuklar.push(P(sat, { spacing: { after: 40 } })));
    cocuklar.push(new Paragraph({
      children: [new TextRun({ text: 'Görsel tarifi: ', bold: true, font: 'Calibri', size: 21, color: '1A4CB0' }), new TextRun({ text: x.t, font: 'Calibri', size: 21, color: '1A4CB0' })],
      spacing: { before: 100, after: 220 }, indent: { left: 240 },
      shading: { type: ShadingType.CLEAR, fill: 'EAF2FF' },
      border: { left: { style: BorderStyle.SINGLE, size: 12, color: '3B86FF', space: 8 } }
    }));
  });
});
const doc = new Document({
  styles: { default: {
    document: { run: { font: 'Calibri', size: 22 }, paragraph: { spacing: { line: 276 } } },
    title: { run: { font: 'Calibri', size: 44, bold: true, color: '1A4CB0' }, paragraph: { spacing: { before: 0, after: 120 }, keepNext: true } },
    heading1: { run: { font: 'Calibri', size: 32, bold: true, color: '1A4CB0' }, paragraph: { spacing: { before: 320, after: 140 }, keepNext: true } },
    heading2: { run: { font: 'Calibri', size: 25, bold: true, color: '22305A' }, paragraph: { spacing: { before: 220, after: 90 }, keepNext: true } }
  } },
  sections: [{ properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1134, bottom: 1134, left: 1134, right: 1134 } } }, children: cocuklar }]
});
Packer.toBuffer(doc).then(b => { fs.mkdirSync('/home/claude/ders/cikti', { recursive: true }); fs.writeFileSync('/home/claude/ders/cikti/Fikralar-ve-Karikatur-Tarifleri.docx', b); console.log('yazıldı', (b.length / 1024).toFixed(0) + ' KB'); });
