// Stampa una pagina HTML in PDF con Edge o Chrome.
// Uso: node strumenti/genera-pdf.mjs <pagina.html> <file.pdf>
// Esempio (vedi package.json): npm run pdf:cv
import { statSync } from 'node:fs';
import { printPdf } from './browser.mjs';

const [, , input, output] = process.argv;
if (!input || !output) {
  console.error('Uso: node strumenti/genera-pdf.mjs <pagina.html> <file.pdf>');
  process.exit(1);
}

const out = printPdf(input, output);
console.log(`PDF creato: ${output} (${Math.round(statSync(out).size / 1024)} KB)`);
