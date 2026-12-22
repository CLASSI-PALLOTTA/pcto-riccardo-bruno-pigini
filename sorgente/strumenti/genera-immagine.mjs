// Salva uno screenshot PNG di una pagina HTML statica.
// Uso: node strumenti/genera-immagine.mjs <pagina.html> <file.png> <larghezza> <altezza> [scala]
// Esempio (vedi package.json): npm run img:og → immagine di anteprima per i social (1200×630)
import { statSync } from 'node:fs';
import { screenshot } from './browser.mjs';

const [, , input, output, w, h, scale = '1'] = process.argv;
if (!input || !output || !w || !h) {
  console.error('Uso: node strumenti/genera-immagine.mjs <pagina.html> <file.png> <larghezza> <altezza> [scala]');
  process.exit(1);
}

const out = screenshot(input, output, { width: Number(w), height: Number(h), scale: Number(scale) });
console.log(`Immagine creata: ${output} (${Math.round(statSync(out).size / 1024)} KB)`);
