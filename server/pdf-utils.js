import PDFDocument from 'pdfkit';
import fs from 'node:fs';

const GREEN = '#286B4B';
const LIGHT_GREEN = '#A8D5B5';
const SOFT_GREEN = '#E8F3EB';
const INK = '#26352D';
const MUTED = '#5C6F64';
const BORDER = '#DCE8DF';
const PAPER = '#FAFCF9';

/** Convert the small LaTeX subset used in notes into readable plain text for PDFs. */
export function latexToText(input) {
  if (input === null || input === undefined) return '';
  let s = String(input);
  if (!s.includes('\\') && !s.includes('$') && !/[{}^_]/.test(s)) return cleanPdfText(s);

  s = s.replace(/\$\$?/g, '');

  // Matrix environments (before generic brace handling)
  s = s.replace(/\\begin\{pmatrix\}([\s\S]*?)\\end\{pmatrix\}/g, (_, body) => {
    const rows = body.split(/\\\\/).map((r) => r.replace(/&/g, ', ').trim());
    return '[' + rows.join('; ') + ']';
  });

  // Text wrappers
  for (let i = 0; i < 4; i += 1) {
    s = s.replace(/\\(?:text|mathrm|mathbf|operatorname|mathbb|mathcal|boldsymbol)\{([^{}]*)\}/g, '$1');
  }
  s = s.replace(/\\mathbb\{R\}/g, 'R');

  // Fractions, roots, binomials (iterative for simple nesting)
  for (let i = 0; i < 5; i += 1) {
    s = s.replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, '($1)/($2)');
    s = s.replace(/\\dfrac\{([^{}]*)\}\{([^{}]*)\}/g, '($1)/($2)');
    s = s.replace(/\\tfrac\{([^{}]*)\}\{([^{}]*)\}/g, '($1)/($2)');
  }
  for (let i = 0; i < 4; i += 1) {
    s = s.replace(/\\sqrt\{([^{}]*)\}/g, 'sqrt($1)');
  }
  s = s.replace(/\\binom\{([^{}]*)\}\{([^{}]*)\}/g, 'C($1, $2)');
  s = s.replace(/\\overline\{([^{}]*)\}/g, 'not $1');
  s = s.replace(/\\hat\{([^{}]*)\}/g, '$1_hat');
  s = s.replace(/\\vec\{([^{}]*)\}/g, '$1');

  const commands = [
    ['times', '×'], ['div', '÷'], ['pm', '±'], ['mp', '∓'], ['cdot', '·'],
    ['leq', '<='], ['le', '<='], ['geq', '>='], ['ge', '>='], ['neq', '!='], ['ne', '!='],
    ['approx', '~='], ['equiv', '=='], ['rightarrow', '->'], ['to', '->'], ['Rightarrow', '=>'],
    ['leftarrow', '<-'], ['leftrightarrow', '<->'], ['infty', 'infinity'], ['sum', 'Sum'],
    ['int', 'Integral'], ['partial', 'd'], ['pi', 'pi'], ['theta', 'theta'], ['alpha', 'alpha'],
    ['beta', 'beta'], ['gamma', 'gamma'], ['delta', 'delta'], ['Delta', 'Delta'], ['lambda', 'lambda'],
    ['mu', 'mu'], ['sigma', 'sigma'], ['omega', 'omega'], ['Omega', 'Omega'], ['phi', 'phi'],
    ['ln', 'ln'], ['log', 'log'], ['sin', 'sin'], ['cos', 'cos'], ['tan', 'tan'], ['arcsin', 'arcsin'],
    ['arccos', 'arccos'], ['arctan', 'arctan'], ['lim', 'lim'], ['in', ' in '], ['cup', ' U '],
    ['cap', ' intersection '], ['ldots', '...'], ['dots', '...'], ['quad', '  '], ['qquad', '    '],
    ['left', ''], ['right', ''], ['displaystyle', ''], ['limits', ''],
    ['{', '{'], ['}', '}'], ['%', '%'], ['_', '_'], ['&', '&'], ['#', '#'], ['$', '$'],
  ];
  for (const [cmd, val] of commands) {
    s = s.replace(new RegExp('\\\\' + cmd.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?![a-zA-Z])', 'g'), val);
  }
  s = s.replace(/\\[,;:! ]/g, ' ');
  s = s.replace(/\\\\/g, '; ');

  // Powers and subscripts
  for (let i = 0; i < 3; i += 1) {
    s = s.replace(/\^\{([^{}]*)\}/g, '^($1)');
    s = s.replace(/_\{([^{}]*)\}/g, '_($1)');
  }
  s = s.replace(/\{/g, '(').replace(/\}/g, ')');
  s = s.replace(/\\/g, '');
  s = s.replace(/[ \t]+/g, ' ').replace(/ +([,.;:])/g, '$1').trim();
  return cleanPdfText(s);
}

/** Keep only characters supported by the standard PDF fonts (WinAnsi) plus common typographic marks. */
export function cleanPdfText(text) {
  return String(text ?? '')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\u2013/g, '-')
    .replace(/\u2014/g, ' - ')
    .replace(/\u2026/g, '...')
    .replace(/\u00A0/g, ' ')
    .replace(/\u2212/g, '-')
    .replace(/[^\x09\x0A\x0D\x20-\x7E\u00A1-\u00FF\u2013\u2014\u2018\u2019\u201C\u201D\u2022\u2026\u20AC]/g, '');
}

export function createDoc({ title, subject, footerNote } = {}) {
  const doc = new PDFDocument({
    size: 'A4',
    margins: { top: 64, bottom: 64, left: 56, right: 56 },
    bufferPages: true,
    info: {
      Title: title || 'SE-INTELLECT Resource',
      Author: 'SE-INTELLECT',
      Subject: subject || 'Educational resource',
      Creator: 'SE-INTELLECT',
    },
  });
  doc._footerNote = footerNote || 'SE-INTELLECT · Original educational resource';
  return doc;
}

export function drawCoverBand(doc, kicker, title, metaLines = []) {
  const { width } = doc.page;
  doc.save();
  doc.rect(0, 0, width, 132).fill(PAPER);
  doc.rect(0, 0, width, 8).fill(GREEN);
  doc.rect(0, 8, width, 2).fill(LIGHT_GREEN);
  // subtle graph-paper grid
  doc.save();
  doc.lineWidth(0.4).strokeColor(BORDER);
  for (let x = 28; x < width; x += 28) {
    doc.moveTo(x, 10).lineTo(x, 132).stroke();
  }
  for (let y = 38; y < 132; y += 28) {
    doc.moveTo(0, y).lineTo(width, y).stroke();
  }
  doc.restore();
  doc.fillColor(GREEN).font('Helvetica-Bold').fontSize(8).text(cleanPdfText((kicker || 'SE-INTELLECT').toUpperCase()), 56, 30, { characterSpacing: 1.6 });
  doc.fillColor(INK).font('Times-Bold').fontSize(23).text(cleanPdfText(title), 56, 46, { width: width - 112, lineGap: 1 });
  let y = 100;
  for (const line of metaLines.slice(0, 2)) {
    doc.fillColor(MUTED).font('Helvetica').fontSize(9).text(cleanPdfText(line), 56, y, { width: width - 112 });
    y += 13;
  }
  doc.restore();
  doc.y = 152;
}

export function h2(doc, text, opts = {}) {
  ensureSpace(doc, 34);
  doc.moveDown(opts.before ?? 0.4);
  doc.fillColor(GREEN).font('Helvetica-Bold').fontSize(9).text(cleanPdfText(text.toUpperCase()), { characterSpacing: 1.1 });
  doc.moveDown(0.35);
}

export function h3(doc, text) {
  ensureSpace(doc, 26);
  doc.moveDown(0.2);
  doc.fillColor(INK).font('Times-Bold').fontSize(13).text(cleanPdfText(text));
  doc.moveDown(0.25);
}

export function para(doc, text, opts = {}) {
  doc.fillColor(opts.color || INK).font(opts.bold ? 'Helvetica-Bold' : 'Helvetica').fontSize(opts.size || 10.2)
    .text(cleanPdfText(text), { lineGap: opts.lineGap ?? 3, align: opts.align || 'left', width: opts.width });
  doc.moveDown(opts.after ?? 0.45);
}

export function bullet(doc, text, opts = {}) {
  ensureSpace(doc, 20);
  const x = doc.x;
  doc.fillColor(GREEN).font('Helvetica-Bold').fontSize(10.2).text('•', x, doc.y, { continued: false, width: 12 });
  const bulletY = doc.y - doc.currentLineHeight();
  doc.fillColor(INK).font('Helvetica').fontSize(opts.size || 10.2).text(cleanPdfText(text), x + 14, bulletY, { width: doc.page.width - doc.page.margins.left - doc.page.margins.right - 14, lineGap: 2.5 });
  doc.x = x;
  doc.moveDown(0.22);
}

export function labelValue(doc, label, value) {
  ensureSpace(doc, 20);
  doc.fillColor(GREEN).font('Helvetica-Bold').fontSize(8.4).text(cleanPdfText(label.toUpperCase()), { characterSpacing: 0.7 });
  doc.fillColor(INK).font('Helvetica').fontSize(10.2).text(cleanPdfText(value), { lineGap: 2.5 });
  doc.moveDown(0.4);
}

export function rule(doc, color = BORDER) {
  ensureSpace(doc, 14);
  doc.moveDown(0.3);
  const y = doc.y;
  doc.save().strokeColor(color).lineWidth(0.8).moveTo(doc.page.margins.left, y).lineTo(doc.page.width - doc.page.margins.right, y).stroke().restore();
  doc.moveDown(0.55);
}

export function softBox(doc, title, lines, opts = {}) {
  const width = doc.page.width - doc.page.margins.left - doc.page.margins.right;
  const padding = 12;
  const contentWidth = width - padding * 2;
  doc.font('Helvetica').fontSize(9.6);
  let height = 16;
  for (const line of lines) {
    height += doc.heightOfString(cleanPdfText(line), { width: contentWidth, lineGap: 2.5 }) + 3;
  }
  if (title) height += 14;
  height += padding;
  ensureSpace(doc, height + 10);
  const x = doc.page.margins.left;
  const y = doc.y;
  doc.save();
  doc.roundedRect(x, y, width, height, 6).fill(opts.fill || SOFT_GREEN);
  doc.restore();
  let cy = y + padding;
  if (title) {
    doc.fillColor(GREEN).font('Helvetica-Bold').fontSize(8.6).text(cleanPdfText(title.toUpperCase()), x + padding, cy, { width: contentWidth, characterSpacing: 0.8 });
    cy += 14;
  }
  for (const line of lines) {
    doc.fillColor(INK).font('Helvetica').fontSize(9.6).text(cleanPdfText(line), x + padding, cy, { width: contentWidth, lineGap: 2.5 });
    cy += doc.heightOfString(cleanPdfText(line), { width: contentWidth, lineGap: 2.5 }) + 3;
  }
  doc.x = x;
  doc.y = y + height + 8;
}

export function ensureSpace(doc, needed) {
  const bottom = doc.page.height - doc.page.margins.bottom - 10;
  if (doc.y + needed > bottom) {
    doc.addPage();
  }
}

export function finishDoc(doc, outputStream) {
  return new Promise((resolve, reject) => {
    const range = doc.bufferedPageRange();
    const total = range.count;
    for (let i = 0; i < total; i += 1) {
      doc.switchToPage(i);
      const bottom = doc.page.height - 38;
      doc.save();
      doc.strokeColor(BORDER).lineWidth(0.6).moveTo(56, bottom - 12).lineTo(doc.page.width - 56, bottom - 12).stroke();
      doc.fillColor(MUTED).font('Helvetica').fontSize(7.8)
        .text(cleanPdfText(doc._footerNote || 'SE-INTELLECT · Original educational resource'), 56, bottom, { width: 380, lineBreak: false });
      doc.fillColor(MUTED).font('Helvetica').fontSize(7.8)
        .text(`Page ${i + 1} of ${total}`, doc.page.width - 156, bottom, { width: 100, align: 'right', lineBreak: false });
      doc.restore();
    }
    if (outputStream) {
      outputStream.on('finish', resolve);
      outputStream.on('error', reject);
      doc.pipe(outputStream);
      doc.end();
    } else {
      doc.end();
      resolve();
    }
  });
}

export function writeDocToFile(doc, filePath) {
  return finishDoc(doc, fs.createWriteStream(filePath));
}

export { GREEN, LIGHT_GREEN, SOFT_GREEN, INK, MUTED, BORDER, PAPER };
