// Prepara la cartella pubblicazione/ con i file da copiare nella radice del repository GitHub
// (CLASSI-PALLOTTA/pcto-riccardo-bruno-pigini, branch main, pubblicato con GitHub Pages).
//
//   npm run pubblicazione   (esegue prima "vite build", poi questo script)
//
// Contenuto di pubblicazione/:
//   - il sito compilato (cartella dist/) → radice del repository
//   - README.md del repository (strumenti/repository/README.md)
//   - sorgente/ → codice sorgente del progetto, SENZA node_modules, dist e strumenti/originali
//     (gli originali contengono dati personali e non vanno mai pubblicati)
//
// I file del modello del professore già presenti nel repository (css/layout.css, css/variables.css,
// data/, docs/) non sono qui: copiando pubblicazione/ nel repository restano come sono.

import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, statSync } from 'node:fs';
import { join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const dist = join(root, 'dist');
const out = join(root, 'pubblicazione');

if (!existsSync(join(dist, 'index.html'))) {
  console.error('Manca dist/: eseguire prima "npm run build" (oppure "npm run pubblicazione").');
  process.exit(1);
}

// Cartelle e file del progetto da includere nel codice sorgente
const SOURCE = [
  'index.html', '404.html', 'chi-sono', 'percorso', 'competenze', 'progetti', 'curriculum',
  'public', 'src', 'strumenti', 'package.json', 'package-lock.json', 'vite.config.js', 'README.md', '.gitignore',
];
// Mai pubblicati, ovunque si trovino
const EXCLUDE = ['node_modules', 'dist', 'pubblicazione', join('strumenti', 'originali')];
const excluded = (path) => {
  const rel = relative(root, path);
  return rel.split(sep).includes('node_modules') || EXCLUDE.some((e) => rel === e || rel.startsWith(e + sep));
};

// Svuota la cartella (senza eliminarla: su Windows può essere aperta in Esplora file o in un terminale)
mkdirSync(out, { recursive: true });
for (const name of readdirSync(out)) rmSync(join(out, name), { recursive: true, force: true });

// 1) Sito compilato
cpSync(dist, out, { recursive: true });

// 2) README del repository
cpSync(join(root, 'strumenti', 'repository', 'README.md'), join(out, 'README.md'));

// 3) Codice sorgente
for (const item of SOURCE) {
  const from = join(root, item);
  if (!existsSync(from)) continue;
  cpSync(from, join(out, 'sorgente', item), { recursive: true, filter: (p) => !excluded(p) });
}

// Riepilogo
const list = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? list(p) : [p];
  });
const files = list(out);
const size = files.reduce((s, f) => s + statSync(f).size, 0);
const inSource = files.filter((f) => relative(out, f).startsWith('sorgente' + sep)).length;
console.log(`pubblicazione/ pronta: ${files.length} file (${(size / 1024 / 1024).toFixed(1)} MB)`);
console.log(`  sito compilato + README: ${files.length - inSource} file · sorgente/: ${inSource} file`);
