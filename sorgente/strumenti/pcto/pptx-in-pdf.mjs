// Converte la presentazione PCTO (PPTX) in:
//   - un PDF con una pagina per slide (stesse posizioni, colori, dimensioni e font Calibri);
//   - un'immagine PNG per ogni slide, usata sul sito per sfogliare le slide anche da smartphone.
// Funziona con presentazioni semplici come questa (rettangoli, cerchi e testo, generate con PptxGenJS):
// immagini, grafici o tabelle dentro le slide non sono supportati.
//
// Uso: node strumenti/pcto/pptx-in-pdf.mjs <file.pptx> <file.pdf> <cartella-immagini>
// Esempio (vedi package.json): npm run doc:pcto
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync, statSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { printPdf, screenshot } from '../browser.mjs';

const [, , pptx, pdfOut, imgDir] = process.argv;
if (!pptx || !pdfOut || !imgDir) {
  console.error('Uso: node strumenti/pcto/pptx-in-pdf.mjs <file.pptx> <file.pdf> <cartella-immagini>');
  process.exit(1);
}

const EMU = 9525; // EMU per pixel CSS (96 dpi)
const px = (v) => (Number(v) / EMU).toFixed(2) + 'px';
const unescapeXml = (s) =>
  s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&');
const escapeHtml = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const attr = (tag, name) => tag.match(new RegExp(`\\b${name}="([^"]*)"`))?.[1] ?? null;
const color = (xml) => {
  const m = xml && xml.match(/<a:srgbClr val="([0-9A-Fa-f]{6})"/);
  return m ? '#' + m[1] : null;
};

// 1. Estrazione del PPTX (è un archivio ZIP) con "tar", presente in Windows 10+, macOS e Linux
const dir = mkdtempSync(join(tmpdir(), 'pptx-'));
execFileSync('tar', ['-xf', resolve(pptx), '-C', dir]);
const read = (p) => readFileSync(join(dir, p), 'utf8');

// 2. Dimensioni e ordine delle slide
const pres = read('ppt/presentation.xml');
const [, cx, cy] = pres.match(/<p:sldSz cx="(\d+)" cy="(\d+)"/);
const W = Number(cx) / EMU;
const H = Number(cy) / EMU;
const rels = read('ppt/_rels/presentation.xml.rels');
const relMap = Object.fromEntries([...rels.matchAll(/Id="(rId\d+)"[^>]*Target="([^"]+)"/g)].map((m) => [m[1], m[2]]));
const order = [...pres.matchAll(/<p:sldId [^>]*r:id="(rId\d+)"/g)].map((m) => relMap[m[1]]);

function renderShape(sp) {
  const off = sp.match(/<a:off x="(\d+)" y="(\d+)"\/>/);
  const ext = sp.match(/<a:ext cx="(\d+)" cy="(\d+)"\/>/);
  if (!off || !ext || ext[1] === '0') return '';
  const spPr = sp.match(/<p:spPr>([\s\S]*?)<\/p:spPr>/)?.[1] ?? '';
  const geom = spPr.match(/prst="(\w+)"/)?.[1] ?? 'rect';
  const fillXml = spPr.replace(/<a:ln[\s\S]*?<\/a:ln>/, '');
  const fill = /<a:noFill\/>/.test(fillXml) ? null : color(fillXml.match(/<a:solidFill>[\s\S]*?<\/a:solidFill>/)?.[0]);
  const line = spPr.match(/<a:ln w="(\d+)">([\s\S]*?)<\/a:ln>/);
  const isSlideNum = /type="sldNum"/.test(sp);

  const css = [`left:${px(off[1])}`, `top:${px(off[2])}`, `width:${px(ext[1])}`, `height:${px(ext[2])}`];
  if (fill) css.push(`background:${fill}`);
  if (line) css.push(`box-shadow:inset 0 0 0 ${px(line[1])} ${color(line[2])}`);
  if (geom === 'ellipse') css.push('border-radius:50%');

  let inner = '';
  const body = sp.match(/<p:txBody>([\s\S]*?)<\/p:txBody>/);
  if (body) {
    const bodyPr = body[1].match(/<a:bodyPr[^>]*\/?>/)?.[0] ?? '';
    const inset = (n, d) => px(attr(bodyPr, n) ?? d);
    css.push(`padding:${inset('tIns', 45720)} ${inset('rIns', 91440)} ${inset('bIns', 45720)} ${inset('lIns', 91440)}`);
    const anchor = { t: 'flex-start', ctr: 'center', b: 'flex-end' }[attr(bodyPr, 'anchor') || 't'];
    css.push('display:flex', 'flex-direction:column', `justify-content:${anchor}`);

    inner = [...body[1].matchAll(/<a:p>([\s\S]*?)<\/a:p>/g)]
      .map(([, p]) => {
        const pPr = p.match(/<a:pPr[^>]*\/?>/)?.[0] ?? '';
        const align = { l: 'left', ctr: 'center', r: 'right', just: 'justify' }[attr(pPr, 'algn') || 'l'];
        const runs = [...p.matchAll(/<a:(r|fld)\b[\s\S]*?<\/a:\1>/g)].map((m) => m[0]);
        if (!runs.length) return '';
        const spans = runs
          .map((r) => {
            const rPr = r.match(/<a:rPr[^>]*(?:\/>|>[\s\S]*?<\/a:rPr>)/)?.[0] ?? '';
            const text = r.match(/<a:t>([\s\S]*?)<\/a:t>/)?.[1] ?? '';
            const size = Number(attr(rPr, 'sz') ?? (isSlideNum ? 1000 : 1800)) / 100;
            const st = [`font-size:${size}pt`, `color:${color(rPr) ?? (isSlideNum ? '#6B7C93' : '#000000')}`];
            if (attr(rPr, 'b') === '1') st.push('font-weight:700');
            if (attr(rPr, 'i') === '1') st.push('font-style:italic');
            return `<span style="${st.join(';')}">${escapeHtml(unescapeXml(text))}</span>`;
          })
          .join('');
        return `<p style="text-align:${align}">${spans}</p>`;
      })
      .join('');
  }
  return `<div class="sh" style="${css.join(';')}">${inner}</div>`;
}

const slides = order.map((target) => {
  const xml = read(join('ppt', target));
  const bg = color(xml.match(/<p:bg>[\s\S]*?<\/p:bg>/)?.[0]) || '#FFFFFF';
  const shapes = [...xml.matchAll(/<p:sp>[\s\S]*?<\/p:sp>/g)].map((m) => renderShape(m[0])).join('\n');
  return `<section class="slide" style="background:${bg}">\n${shapes}\n</section>`;
});

const html = `<!doctype html>
<html lang="it"><head><meta charset="utf-8"><title>La mia esperienza di PCTO - Riccardo Bruno Pigini</title>
<style>
@page { size: ${W}px ${H}px; margin: 0; }
* { margin: 0; padding: 0; box-sizing: border-box; }
html, body { background: #fff; }
body { font-family: Calibri, Carlito, 'Segoe UI', Arial, sans-serif; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
.slide { position: relative; width: ${W}px; height: ${H}px; overflow: hidden; break-after: page; }
.slide:last-child { break-after: auto; }
.sh { position: absolute; }
.sh p { line-height: 1.2; overflow-wrap: break-word; }
</style>
<script>
  // ?slide=N mostra una sola slide (usato per creare le immagini)
  const n = new URLSearchParams(location.search).get('slide');
  if (n) document.documentElement.dataset.slide = n;
</script>
<style>${slides.map((_, i) => `[data-slide="${i + 1}"] .slide:not(:nth-of-type(${i + 1})){display:none}`).join('\n')}</style>
</head><body>
${slides.join('\n')}
</body></html>`;

const htmlFile = join(dir, 'presentazione.html');
writeFileSync(htmlFile, html);

// 3. PDF e immagini delle slide
printPdf(htmlFile, pdfOut);
console.log(`PDF creato: ${pdfOut} (${slides.length} pagine, ${Math.round(statSync(pdfOut).size / 1024)} KB)`);

mkdirSync(imgDir, { recursive: true });
slides.forEach((_, i) => {
  const name = `slide-${String(i + 1).padStart(2, '0')}.png`;
  screenshot(`${pathToFileURL(htmlFile).href}?slide=${i + 1}`, join(imgDir, name), { width: W, height: H, scale: 1.25 });
});
console.log(`Immagini delle slide create in ${imgDir} (${slides.length})`);

rmSync(dir, { recursive: true, force: true });
