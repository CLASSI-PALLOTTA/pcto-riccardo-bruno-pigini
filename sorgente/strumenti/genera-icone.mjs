// Crea le icone per smartphone a partire da strumenti/icone/icona.html.
// Uso: npm run img:icone
//   public/apple-touch-icon.png  180×180  (iPhone/iPad: "Aggiungi alla schermata Home")
//   public/icona-192.png         192×192  (Android, indicata in public/site.webmanifest)
//   public/icona-512.png         512×512  (Android, schermata di avvio)
import { statSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { screenshot } from './browser.mjs';

const source = pathToFileURL(resolve('strumenti/icone/icona.html')).href;
const icons = [
  ['public/apple-touch-icon.png', 180],
  ['public/icona-192.png', 192],
  ['public/icona-512.png', 512],
];

for (const [output, size] of icons) {
  const out = screenshot(`${source}?s=${size}`, output, { width: size, height: size });
  console.log(`Icona creata: ${output} (${size}×${size}, ${Math.round(statSync(out).size / 1024)} KB)`);
}
