// Resmi Mahkeme Kararı ve Gerekçeli Tutanak Görsel Çizim Motoru
// Canvas 2D tabanlı, yüksek çözünürlüklü (2x Retina), mühürlü, ıslak imzalı, resmi evrak üreticisi

class CourtCardRenderer {
  constructor() {
    this.canvas = document.createElement('canvas');
  }

  // Resmi Mahkeme Kararı Evrakını Çiz ve DataURL Döndür
  renderDocument(caseData, verdict) {
    const scale = 2; // Yüksek çözünürlük (Retina)
    const width = 800;
    const height = 1100;
    
    this.canvas.width = width * scale;
    this.canvas.height = height * scale;
    const ctx = this.canvas.getContext('2d');
    ctx.scale(scale, scale);

    // 1. Arka Plan: Eski Resmi Adliye Evrakı Dokusu (Parchment / Ivory)
    ctx.fillStyle = '#faf8f2';
    ctx.fillRect(0, 0, width, height);

    // Resmi Evrak Kenarlığı (Çift Çizgi)
    ctx.strokeStyle = '#c4b59d';
    ctx.lineWidth = 3;
    ctx.strokeRect(25, 25, width - 50, height - 50);

    ctx.strokeStyle = '#8c7b64';
    ctx.lineWidth = 1;
    ctx.strokeRect(31, 31, width - 62, height - 62);

    // Köşe resmi süsleri
    this.drawCornerDeco(ctx, 35, 35);
    this.drawCornerDeco(ctx, width - 35, 35);
    this.drawCornerDeco(ctx, 35, height - 35);
    this.drawCornerDeco(ctx, width - 35, height - 35);

    // Filigran (Arka planda soluk adalet terazisi)
    this.drawWatermark(ctx, width / 2, height / 2);

    // 2. Üst Antet: T.C. Mahkeme Başlığı
    ctx.fillStyle = '#2d241e';
    ctx.textAlign = 'center';
    
    ctx.font = 'bold 15px "Playfair Display", "Times New Roman", serif';
    ctx.letterSpacing = '3px';
    ctx.fillText('T. C.', width / 2, 70);

    ctx.font = 'bold 16px "Playfair Display", "Times New Roman", serif';
    ctx.letterSpacing = '1px';
    ctx.fillText('GAYRİRESMİ SOSYAL UYUŞMAZLIKLAR VE ÇİFTLER AĞIR CEZA MAHKEMESİ', width / 2, 95);

    ctx.font = 'italic 13px "Courier New", monospace';
    ctx.fillStyle = '#8b2626';
    ctx.fillText('— EMEKLİ 1. SINIF AĞIR CEZA REİSİ BİLİRKİŞİ BAKİ BEY DİVANI —', width / 2, 116);

    ctx.strokeStyle = '#a89279';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(60, 130);
    ctx.lineTo(width - 60, 130);
    ctx.stroke();

    // 3. Dosya Bilgileri (Esas / Karar No, Tarih)
    ctx.textAlign = 'left';
    ctx.font = 'bold 12px "Courier New", monospace';
    ctx.fillStyle = '#33271e';

    ctx.fillText(`ESAS NO    : ${verdict.caseNumber || '2026/412 E.'}`, 60, 155);
    ctx.fillText(`KARAR NO   : ${verdict.decisionNumber || '2026/89 K.'}`, 60, 175);
    ctx.fillText(`ZABIT KATİBİ: Yapay Zeka (Kusursuz Tutanak)`, 60, 195);

    ctx.textAlign = 'right';
    ctx.fillText(`DURUŞMA TARİHİ: ${verdict.date || '6 Ekim 2026'}`, width - 60, 155);
    ctx.fillText(`CELSE NO      : 1 (Tek Celsede İntikal)`, width - 60, 175);
    ctx.fillText(`DURUŞMA YERİ  : Vicdan & Adalet Kürsüsü`, width - 60, 195);

    // Ara ayırıcı
    ctx.strokeStyle = '#d4c7b5';
    ctx.strokeRect(60, 210, width - 120, 1);

    // 4. Taraflar ve Dava Konusu Kutusu
    ctx.textAlign = 'left';
    ctx.font = 'bold 12px "Courier New", monospace';
    ctx.fillStyle = '#1b140e';
    ctx.fillText('DAVACI (MÜŞTEKİ)  :', 60, 235);
    ctx.font = '12px "Courier New", monospace';
    ctx.fillStyle = '#4a3b32';
    ctx.fillText(this.truncateText(ctx, caseData.plaintiff || 'Merve Hanım', width - 285), 220, 235);

    ctx.font = 'bold 12px "Courier New", monospace';
    ctx.fillStyle = '#1b140e';
    ctx.fillText('DAVALI (SANIK)    :', 60, 260);
    ctx.font = '12px "Courier New", monospace';
    ctx.fillStyle = '#4a3b32';
    ctx.fillText(this.truncateText(ctx, caseData.defendant || 'Ahmet Bey', width - 285), 220, 260);

    ctx.font = 'bold 12px "Courier New", monospace';
    ctx.fillStyle = '#1b140e';
    ctx.fillText('DAVA MEVZUU       :', 60, 285);
    ctx.font = '12px "Courier New", monospace';
    ctx.fillStyle = '#8b2626';
    ctx.fillText(this.truncateText(ctx, `"${caseData.topic || 'Uyuşmazlık Mevzuu'}"`, width - 285), 220, 285);

    // Çizgi
    ctx.strokeStyle = '#8c7b64';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(60, 305);
    ctx.lineTo(width - 60, 305);
    ctx.stroke();

    // 5. GEREĞİ DÜŞÜNÜLDÜ BAŞLIĞI
    ctx.textAlign = 'center';
    ctx.font = 'bold 16px "Playfair Display", serif';
    ctx.fillStyle = '#7a1818';
    ctx.fillText('G E R E Ğ İ   D Ü Ş Ü N Ü L D Ü :', width / 2, 335);

    // 6. Haklılık Oranı Görsel Barı
    const barX = 140;
    const barY = 355;
    const barW = width - 280;
    const barH = 26;

    // Bar çerçevesi
    ctx.fillStyle = '#22c55e';
    ctx.fillRect(barX, barY, barW * (verdict.plaintiffShare / 100), barH);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(barX + barW * (verdict.plaintiffShare / 100), barY, barW * (verdict.defendantShare / 100), barH);

    ctx.strokeStyle = '#47362b';
    ctx.lineWidth = 2;
    ctx.strokeRect(barX, barY, barW, barH);

    // Bar içi yazılar
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(` %${verdict.plaintiffShare} Haklı (${caseData.plaintiff.split(' ')[0]})`, barX + 8, barY + 17);
    ctx.textAlign = 'right';
    ctx.fillText(`%${verdict.defendantShare} Haksız (${caseData.defendant.split(' ')[0]}) `, barX + barW - 8, barY + 17);

    // 7. Gerekçeli Karar Metni (Daktilo fontuyla dinamik metin sarma)
    let curY = 412;
    ctx.textAlign = 'left';
    ctx.fillStyle = '#2d241e';
    ctx.font = '12px "Courier New", monospace';

    const pName = (caseData.plaintiff || 'Davacı').split(' ')[0];
    const dName = (caseData.defendant || 'Davalı').split(' ')[0];
    const groundsText = verdict.legalGrounds ||
      `İddia, savunma, toplanan gayriresmi deliller ve çapraz sorgu neticesinde; ${dName} isimli sanığın sorumluluktan kaçındığı, Davacı ${pName}'nin ise ortam gerilimini tırmandırdığı sübuta ermiştir.`;
    const fallacyName = verdict.fallaciesDetected?.[0]?.name || 'Whataboutism / Eski Defterler';

    curY = this.wrapText(ctx, `1- GEREKÇE: ${groundsText}`, 60, curY, width - 120, 19, 4);
    curY += 8;
    curY = this.wrapText(ctx, `2- TESPİT EDİLEN SAFSATA: ${fallacyName}`, 60, curY, width - 120, 19, 2);

    // 8. Baki Bey'in Bilge ve Sivri Nasihati (Tırnak İçinde)
    curY = Math.max(curY + 14, 540);
    const adviceBoxH = 112;
    ctx.fillStyle = '#fffdf7';
    ctx.strokeStyle = '#b0997c';
    ctx.lineWidth = 1;
    ctx.fillRect(60, curY, width - 120, adviceBoxH);
    ctx.strokeRect(60, curY, width - 120, adviceBoxH);

    ctx.fillStyle = '#6b1c1c';
    ctx.font = 'bold italic 12px "Times New Roman", serif';
    ctx.fillText('HAKİM BAKİ BEY\'İN NASİHATİ VE DİVANI:', 75, curY + 22);

    ctx.font = 'italic 11.5px "Times New Roman", serif';
    ctx.fillStyle = '#302620';
    this.wrapText(ctx, verdict.bakiAdvice || 'Biriniz gurur yapıyor, öbürünüz kaytarıyor. Çayı koyun, el sıkışın!', 75, curY + 44, width - 150, 17, 4);

    curY += adviceBoxH + 18;

    // 9. HÜKÜM & YAPTIRIM (CEZA KUTUSU)
    const penaltyBoxH = 88;
    ctx.fillStyle = '#fbf0f0';
    ctx.strokeStyle = '#991b1b';
    ctx.lineWidth = 1.5;
    ctx.fillRect(60, curY, width - 120, penaltyBoxH);
    ctx.strokeRect(60, curY, width - 120, penaltyBoxH);

    ctx.fillStyle = '#991b1b';
    ctx.font = 'bold 13px "Courier New", monospace';
    ctx.fillText('HÜKÜM VE CAYDIRICI SOSYAL YAPTIRIM:', 75, curY + 24);

    ctx.fillStyle = '#1c1917';
    ctx.font = 'bold 12px "Courier New", monospace';
    this.wrapText(ctx, `CEZA: ${verdict.penalty || 'Sanık bu akşam çayı demleyecek ve bulaşıkları yıkayacaktır.'}`, 75, curY + 46, width - 150, 18, 2);

    curY += penaltyBoxH + 26;

    // 10. Temyiz Bildirimi
    ctx.font = 'italic 11px "Courier New", monospace';
    ctx.fillStyle = '#78350f';
    ctx.textAlign = 'center';
    ctx.fillText(verdict.appealStatus || 'Karar kesindir. Temyiz ve mızmızlanma yolları kapalıdır!', width / 2, curY);

    // 11. MÜHÜR, ISLAK İMZA ve BARKOD
    curY += 35;
    
    // Sol: Barkod
    this.drawBarcode(ctx, 65, curY + 20, 150, 45);
    ctx.font = '9px "Courier New", monospace';
    ctx.fillStyle = '#57534e';
    ctx.textAlign = 'left';
    ctx.fillText('KOD: TR-BAKI-2026-KADI-RESMI', 65, curY + 75);

    // Orta: Kırmızı Islak Resmi Mühür (Damga)
    this.drawCourtStamp(ctx, width / 2 - 10, curY + 45, 62);

    // Sağ: Baki Bey Islak İmzası
    ctx.textAlign = 'right';
    ctx.font = 'bold 12px "Playfair Display", serif';
    ctx.fillStyle = '#1c1917';
    ctx.fillText('Ağır Ceza Reisi (E)', width - 65, curY + 15);
    ctx.fillText('Baki SOYLU', width - 65, curY + 32);

    this.drawSignature(ctx, width - 180, curY + 38);

    return this.canvas.toDataURL('image/png');
  }

  // Yuvarlak Kırmızı Mahkeme Mührü (Kabartmalı / Eskitilmiş Mühür)
  drawCourtStamp(ctx, x, y, radius) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-0.12); // Hafif yan basılmış gerçekçi damga açısı

    ctx.strokeStyle = '#c5221f';
    ctx.fillStyle = '#c5221f';
    ctx.globalAlpha = 0.88;

    // Dış Halka
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.stroke();

    // İç İnce Halka
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(0, 0, radius - 6, 0, Math.PI * 2);
    ctx.stroke();

    // Daire çevresine yazı
    ctx.font = 'bold 8.5px "Courier New", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    
    // Üst yazı
    ctx.fillText('★ BİLİRKİŞİ BAKİ BEY MAHKEMESİ ★', 0, -radius + 15);
    
    // Orta Damga Metni
    ctx.font = 'bold 11px "Times New Roman", serif';
    ctx.fillText('RESMİ KAŞE', 0, -4);
    ctx.font = 'bold 9px sans-serif';
    ctx.fillText('İTİRAZ REDDEDİLDİ', 0, 10);

    // Alt yazı
    ctx.font = 'bold 8px "Courier New", monospace';
    ctx.fillText('GEREĞİ DÜŞÜNÜLDÜ', 0, radius - 15);

    ctx.restore();
  }

  // Hakim Baki Bey Islak İmzası (Kaligrafi)
  drawSignature(ctx, x, y) {
    ctx.save();
    ctx.strokeStyle = '#1e3a8a'; // Mavi mürekkepli dolma kalem hissi
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    ctx.beginPath();
    ctx.moveTo(x, y + 10);
    // 'Baki' akıcı imza çizgisi
    ctx.bezierCurveTo(x + 15, y - 25, x + 35, y - 10, x + 40, y + 15);
    ctx.bezierCurveTo(x + 45, y + 25, x + 60, y - 5, x + 75, y + 5);
    ctx.bezierCurveTo(x + 85, y + 12, x + 105, y - 15, x + 120, y + 15);
    // Alt çizgi ve nokta
    ctx.moveTo(x + 10, y + 22);
    ctx.lineTo(x + 130, y + 18);
    ctx.moveTo(x + 138, y + 18);
    ctx.arc(x + 138, y + 18, 2, 0, Math.PI * 2);
    ctx.stroke();

    ctx.restore();
  }

  // Barkod Çizimi
  drawBarcode(ctx, x, y, w, h) {
    ctx.save();
    ctx.fillStyle = '#292524';
    let curX = x;
    const barWidths = [2, 1, 3, 1, 4, 2, 1, 3, 2, 4, 1, 2, 3, 1, 2, 4, 2, 1, 3];
    for (const bw of barWidths) {
      if (curX + bw > x + w) break;
      ctx.fillRect(curX, y, bw, h);
      curX += bw + 2;
    }
    ctx.restore();
  }

  // Adalet Terazisi Filigranı
  drawWatermark(ctx, cx, cy) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.strokeStyle = '#ebdcc7';
    ctx.fillStyle = '#ebdcc7';
    ctx.lineWidth = 4;
    ctx.globalAlpha = 0.28;

    // Direk
    ctx.beginPath();
    ctx.moveTo(0, -90);
    ctx.lineTo(0, 90);
    ctx.stroke();

    // Taban
    ctx.fillRect(-45, 85, 90, 10);

    // Kefe Kolu
    ctx.beginPath();
    ctx.moveTo(-90, -50);
    ctx.lineTo(90, -50);
    ctx.stroke();

    // Sol Kefe
    ctx.beginPath();
    ctx.moveTo(-90, -50);
    ctx.lineTo(-120, 0);
    ctx.lineTo(-60, 0);
    ctx.closePath();
    ctx.stroke();

    // Sağ Kefe
    ctx.beginPath();
    ctx.moveTo(90, -50);
    ctx.lineTo(60, 0);
    ctx.lineTo(120, 0);
    ctx.closePath();
    ctx.stroke();

    ctx.restore();
  }

  // Köşe resmi evrak süsü
  drawCornerDeco(ctx, x, y) {
    ctx.strokeStyle = '#a89279';
    ctx.lineWidth = 1;
    ctx.strokeRect(x - 4, y - 4, 8, 8);
  }

  // Tek satır metin kırpma (taşma önleme)
  truncateText(ctx, text, maxWidth) {
    const str = String(text || '');
    if (ctx.measureText(str).width <= maxWidth) return str;
    let trimmed = str;
    while (trimmed.length > 3 && ctx.measureText(trimmed + '…').width > maxWidth) {
      trimmed = trimmed.slice(0, -1);
    }
    return trimmed + '…';
  }

  // Metin Sarma (Word Wrap, opsiyonel maxLines ile taşma korumalı)
  wrapText(ctx, text, x, y, maxWidth, lineHeight, maxLines = 10) {
    const words = String(text || '').split(/\s+/);
    let line = '';
    let linesDrawn = 0;

    for (let n = 0; n < words.length; n++) {
      const testLine = line ? `${line} ${words[n]}` : words[n];
      if (ctx.measureText(testLine).width > maxWidth && line) {
        linesDrawn++;
        if (linesDrawn >= maxLines) {
          ctx.fillText(this.truncateText(ctx, line + '…', maxWidth), x, y);
          return y + lineHeight;
        }
        ctx.fillText(line, x, y);
        line = words[n];
        y += lineHeight;
      } else {
        line = testLine;
      }
    }
    if (line) {
      ctx.fillText(this.truncateText(ctx, line, maxWidth), x, y);
      y += lineHeight;
    }
    return y;
  }

  // Görseli İndir
  downloadImage(caseData, verdict) {
    const dataUrl = this.renderDocument(caseData, verdict);
    const link = document.createElement('a');
    const safeTopic = (caseData.topic || 'Mahkeme_Karari').replace(/[^a-zA-Z0-9çşğüöıÇŞĞÜÖİ_-]/g, '_');
    link.download = `Bilirkisi_Baki_${safeTopic}.png`;
    link.href = dataUrl;
    link.click();
  }
}

window.courtCardRenderer = new CourtCardRenderer();
