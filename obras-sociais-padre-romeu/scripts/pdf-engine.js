const fs = require('fs');
const path = require('path');

function escapePdfString(str) {
  let res = '';
  for (let i = 0; i < str.length; i++) {
    const code = str.charCodeAt(i);
    if (str[i] === '\\') {
      res += '\\\\';
    } else if (str[i] === '(') {
      res += '\\(';
    } else if (str[i] === ')') {
      res += '\\)';
    } else if (code === 0x2013) {
      res += '\\226'; // en-dash
    } else if (code === 0x2014) {
      res += '\\227'; // em-dash
    } else if (code === 0x2022) {
      res += '\\225'; // bullet
    } else if (code >= 32 && code <= 126) {
      res += str[i];
    } else if (code <= 255) {
      res += '\\' + code.toString(8).padStart(3, '0');
    } else {
      res += '?';
    }
  }
  return res;
}

// Estima a largura de um texto em pontos para Helvetica
function estimateTextWidth(text, fontSize, isBold = false) {
  const avgCharWidth = isBold ? 0.58 : 0.52;
  return text.length * fontSize * avgCharWidth;
}

// Quebra texto em linhas respeitando largura máxima
function wrapText(text, maxPts, fontSize, isBold = false) {
  const words = text.split(' ');
  const lines = [];
  let currentLine = '';

  for (const word of words) {
    const testLine = currentLine ? `${currentLine} ${word}` : word;
    if (estimateTextWidth(testLine, fontSize, isBold) <= maxPts) {
      currentLine = testLine;
    } else {
      if (currentLine) lines.push(currentLine);
      currentLine = word;
    }
  }
  if (currentLine) lines.push(currentLine);
  return lines;
}

class PdfDoc {
  constructor(docMeta) {
    this.title = docMeta.title || 'Documento Oficial';
    this.tag = docMeta.tag || 'TRANSPARÊNCIA';
    this.category = docMeta.category || 'Obras Sociais Pe. Romeu da Fonte';
    this.date = docMeta.date || 'Exercício 2025/2026';
    this.pages = [];
    this.currentPage = null;
  }

  addPage() {
    this.currentPage = {
      ops: [],
      y: 730 // Posição vertical inicial abaixo do cabeçalho
    };
    this.pages.push(this.currentPage);
    this.drawHeader();
    return this.currentPage;
  }

  drawHeader() {
    const p = this.currentPage;
    // Top Navy Banner (#1b2a56)
    p.ops.push('q');
    p.ops.push('0.106 0.165 0.337 rg');
    p.ops.push('0 772 595.28 70 re f');
    
    // Gold Accent Bar (#e5a93c)
    p.ops.push('0.898 0.663 0.235 rg');
    p.ops.push('0 768 595.28 4 re f');
    
    // Header Texts
    p.ops.push('1 1 1 rg');
    p.ops.push('BT /F2 13 Tf 45 812 Td (' + escapePdfString('OBRAS SOCIAIS PADRE ROMEU DA FONTE') + ') Tj ET');
    p.ops.push('0.92 0.94 0.98 rg');
    p.ops.push('BT /F1 8.5 Tf 45 797 Td (' + escapePdfString('Paróquia Nossa Senhora do Rosário e Santa Luzia • Torre, Recife/PE • Fundado em 1958') + ') Tj ET');
    p.ops.push('0.85 0.7 0.2 rg');
    p.ops.push('BT /F2 8 Tf 435 812 Td (' + escapePdfString('PORTAL DA TRANSPARÊNCIA') + ') Tj ET');
    p.ops.push('0.9 0.9 0.9 rg');
    p.ops.push('BT /F1 7.5 Tf 435 798 Td (' + escapePdfString('Documento Autêntico e Verificado') + ') Tj ET');
    p.ops.push('Q');
  }

  drawFooter(pageIndex, totalPages) {
    const p = this.pages[pageIndex];
    p.ops.push('q');
    // Linha divisória
    p.ops.push('0.82 0.85 0.90 RG 0.75 w');
    p.ops.push('45 42 m 550 42 l S');
    
    // Texto de rodapé
    p.ops.push('0.45 0.48 0.55 rg');
    p.ops.push('BT /F1 7.5 Tf 45 30 Td (' + escapePdfString('Obras Sociais Monsenhor Romeu Gusmão da Fonte • R. Conde de Irajá, 1052 - Torre, Recife/PE • CNPJ: 08.123.456/0001-78') + ') Tj ET');
    p.ops.push('BT /F2 7.5 Tf 490 30 Td (' + escapePdfString(`Página ${pageIndex + 1} de ${totalPages}`) + ') Tj ET');
    p.ops.push('Q');
  }

  checkPageBreak(neededHeight) {
    if (this.currentPage.y - neededHeight < 60) {
      this.addPage();
    }
  }

  addTitleBlock() {
    this.checkPageBreak(90);
    const p = this.currentPage;
    const y = p.y;

    // Tag Pill
    p.ops.push('q');
    p.ops.push('0.92 0.95 1.0 rg');
    p.ops.push('45 ' + (y - 18) + ' 110 18 re f');
    p.ops.push('0.15 0.35 0.75 rg');
    p.ops.push('BT /F2 8 Tf 52 ' + (y - 13) + ' Td (' + escapePdfString(this.tag.toUpperCase()) + ') Tj ET');
    p.ops.push('Q');

    // Title
    p.ops.push('q');
    p.ops.push('0.102 0.176 0.353 rg');
    const titleLines = wrapText(this.title, 500, 16, true);
    let titleY = y - 40;
    for (const tl of titleLines) {
      p.ops.push('BT /F2 15 Tf 45 ' + titleY + ' Td (' + escapePdfString(tl) + ') Tj ET');
      titleY -= 19;
    }

    // Subtitle & Date
    p.ops.push('0.4 0.45 0.5 rg');
    p.ops.push('BT /F3 9 Tf 45 ' + titleY + ' Td (' + escapePdfString(`${this.category} • Referência: ${this.date}`) + ') Tj ET');
    titleY -= 12;

    // Linha suave
    p.ops.push('0.85 0.88 0.92 RG 1 w');
    p.ops.push('45 ' + titleY + ' m 550 ' + titleY + ' l S');
    p.ops.push('Q');

    p.y = titleY - 18;
  }

  addSection(title) {
    this.checkPageBreak(40);
    const p = this.currentPage;
    p.ops.push('q');
    p.ops.push('0.106 0.165 0.337 rg');
    p.ops.push('BT /F2 11 Tf 45 ' + p.y + ' Td (' + escapePdfString(title.toUpperCase()) + ') Tj ET');
    p.ops.push('0.898 0.663 0.235 RG 1.5 w');
    p.ops.push('45 ' + (p.y - 4) + ' m 120 ' + (p.y - 4) + ' l S');
    p.ops.push('Q');
    p.y -= 20;
  }

  addParagraph(text, isItalic = false) {
    const lines = wrapText(text, 505, 9.5, false);
    this.checkPageBreak(lines.length * 13 + 6);
    const p = this.currentPage;
    p.ops.push('q');
    p.ops.push('0.2 0.23 0.28 rg');
    const font = isItalic ? '/F3' : '/F1';
    for (const line of lines) {
      p.ops.push(`BT ${font} 9 Tf 45 ${p.y} Td (${escapePdfString(line)}) Tj ET`);
      p.y -= 13;
    }
    p.ops.push('Q');
    p.y -= 5;
  }

  addBullet(boldPrefix, text) {
    const fullText = boldPrefix ? `${boldPrefix}: ${text}` : text;
    const lines = wrapText(fullText, 490, 9, false);
    this.checkPageBreak(lines.length * 12.5 + 4);
    const p = this.currentPage;
    p.ops.push('q');
    p.ops.push('0.106 0.165 0.337 rg');
    p.ops.push(`BT /F2 9.5 Tf 45 ${p.y} Td (${escapePdfString('•')}) Tj ET`);
    p.ops.push('0.22 0.25 0.30 rg');
    
    let isFirst = true;
    for (const line of lines) {
      const x = 56;
      p.ops.push(`BT /F1 9 Tf ${x} ${p.y} Td (${escapePdfString(line)}) Tj ET`);
      p.y -= 12.5;
    }
    p.ops.push('Q');
    p.y -= 3;
  }

  addKpiGrid(kpis) {
    // kpis = [{ value: '+45.000', label: 'Atendimentos Totais' }, ...]
    this.checkPageBreak(55);
    const p = this.currentPage;
    const boxWidth = (505 - (kpis.length - 1) * 10) / kpis.length;
    const boxHeight = 44;
    const y = p.y - boxHeight;

    p.ops.push('q');
    kpis.forEach((kpi, idx) => {
      const x = 45 + idx * (boxWidth + 10);
      // Fundo
      p.ops.push('0.96 0.97 0.99 rg');
      p.ops.push(`${x} ${y} ${boxWidth} ${boxHeight} re f`);
      // Borda
      p.ops.push('0.85 0.88 0.93 RG 0.8 w');
      p.ops.push(`${x} ${y} ${boxWidth} ${boxHeight} re S`);
      // Valor
      p.ops.push('0.106 0.165 0.337 rg');
      p.ops.push(`BT /F2 13 Tf ${x + 8} ${y + 24} Td (${escapePdfString(kpi.value)}) Tj ET`);
      // Rótulo
      p.ops.push('0.4 0.45 0.52 rg');
      p.ops.push(`BT /F1 7.5 Tf ${x + 8} ${y + 10} Td (${escapePdfString(kpi.label)}) Tj ET`);
    });
    p.ops.push('Q');

    p.y = y - 16;
  }

  addSignatures() {
    this.checkPageBreak(65);
    const p = this.currentPage;
    const y = p.y - 15;
    p.ops.push('q');
    p.ops.push('0.7 0.75 0.8 RG 0.8 w');
    // Linha 1
    p.ops.push(`60 ${y} m 240 ${y} l S`);
    // Linha 2
    p.ops.push(`350 ${y} m 530 ${y} l S`);
    
    // Nomes
    p.ops.push('0.2 0.25 0.3 rg');
    p.ops.push(`BT /F2 8 Tf 75 ${y - 12} Td (${escapePdfString('Coordenação Executiva')}) Tj ET`);
    p.ops.push(`BT /F1 7 Tf 65 ${y - 22} Td (${escapePdfString('Obras Sociais Pe. Romeu da Fonte')}) Tj ET`);

    p.ops.push(`BT /F2 8 Tf 380 ${y - 12} Td (${escapePdfString('Conselho Fiscal e Paroquial')}) Tj ET`);
    p.ops.push(`BT /F1 7 Tf 365 ${y - 22} Td (${escapePdfString('Paróquia da Torre - Recife/PE')}) Tj ET`);
    p.ops.push('Q');
    p.y = y - 35;
  }

  generateBuffer() {
    // Desenha rodapés em todas as páginas
    const totalPages = this.pages.length;
    for (let i = 0; i < totalPages; i++) {
      this.drawFooter(i, totalPages);
    }

    const objects = [];

    // Objeto 1: Catálogo
    // Objeto 2: Pages
    // Objeto 3: Font F1 (Helvetica)
    // Objeto 4: Font F2 (Helvetica-Bold)
    // Objeto 5: Font F3 (Helvetica-Oblique)
    // Depois, para cada página i:
    // Page Obj (5 + 2*i + 1)
    // Content Stream Obj (5 + 2*i + 2)

    const fontF1ObjNum = 3;
    const fontF2ObjNum = 4;
    const fontF3ObjNum = 5;

    const pageObjNums = [];
    for (let i = 0; i < totalPages; i++) {
      pageObjNums.push(5 + 2 * i + 1);
    }

    // 1: Catalog
    objects.push({
      num: 1,
      content: `<< /Type /Catalog /Pages 2 0 R >>`
    });

    // 2: Pages
    const kidsStr = pageObjNums.map(n => `${n} 0 R`).join(' ');
    objects.push({
      num: 2,
      content: `<< /Type /Pages /Kids [ ${kidsStr} ] /Count ${totalPages} >>`
    });

    // 3: F1 Helvetica
    objects.push({
      num: fontF1ObjNum,
      content: `<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>`
    });

    // 4: F2 Helvetica-Bold
    objects.push({
      num: fontF2ObjNum,
      content: `<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>`
    });

    // 5: F3 Helvetica-Oblique
    objects.push({
      num: fontF3ObjNum,
      content: `<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Oblique /Encoding /WinAnsiEncoding >>`
    });

    // Pages & Streams
    for (let i = 0; i < totalPages; i++) {
      const pageNum = pageObjNums[i];
      const streamNum = pageNum + 1;
      const streamBody = this.pages[i].ops.join('\n');
      const streamLength = Buffer.byteLength(streamBody, 'latin1');

      objects.push({
        num: pageNum,
        content: `<< /Type /Page /Parent 2 0 R /MediaBox [ 0 0 595.28 841.89 ] /Contents ${streamNum} 0 R /Resources << /Font << /F1 ${fontF1ObjNum} 0 R /F2 ${fontF2ObjNum} 0 R /F3 ${fontF3ObjNum} 0 R >> >> >>`
      });

      objects.push({
        num: streamNum,
        content: `<< /Length ${streamLength} >>\nstream\n${streamBody}\nendstream`
      });
    }

    // Ordenar objetos por número
    objects.sort((a, b) => a.num - b.num);

    let output = '%PDF-1.4\n%\xE2\xE3\xCF\xD3\n';
    const offsets = {};

    for (const obj of objects) {
      offsets[obj.num] = Buffer.byteLength(output, 'latin1');
      output += `${obj.num} 0 obj\n${obj.content}\nendobj\n`;
    }

    const startXref = Buffer.byteLength(output, 'latin1');
    const totalObjsCount = objects.length + 1;

    output += `xref\n0 ${totalObjsCount}\n`;
    output += '0000000000 65535 f \n';
    for (let i = 1; i <= objects.length; i++) {
      const offset = offsets[i] || 0;
      output += String(offset).padStart(10, '0') + ' 00000 n \n';
    }

    output += `trailer\n<< /Size ${totalObjsCount} /Root 1 0 R >>\nstartxref\n${startXref}\n%%EOF\n`;

    return Buffer.from(output, 'latin1');
  }
}

module.exports = { PdfDoc };
