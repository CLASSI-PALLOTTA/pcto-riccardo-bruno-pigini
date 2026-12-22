// Funzioni comuni: trovare Edge/Chrome e usarlo in modalità "headless" (senza finestra)
// per stampare PDF o salvare screenshot di pagine HTML locali.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const CANDIDATES = [
  process.env.BROWSER_PATH,
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
].filter(Boolean);

export function findBrowser() {
  const browser = CANDIDATES.find((p) => existsSync(p));
  if (!browser) throw new Error('Nessun browser trovato: installare Edge o Chrome, oppure impostare BROWSER_PATH.');
  return browser;
}

function run(args, url) {
  const profile = mkdtempSync(join(tmpdir(), 'browser-profile-'));
  try {
    execFileSync(findBrowser(), ['--headless=new', '--disable-gpu', '--hide-scrollbars', `--user-data-dir=${profile}`, ...args, url], { stdio: 'ignore' });
  } finally {
    rmSync(profile, { recursive: true, force: true });
  }
}

const toUrl = (input) => (/^(https?|file):/.test(input) ? input : pathToFileURL(resolve(input)).href);

/** Stampa una pagina HTML in PDF (le dimensioni di pagina vengono dalla regola CSS @page). */
export function printPdf(input, output) {
  const out = resolve(output);
  mkdirSync(dirname(out), { recursive: true });
  run(['--no-pdf-header-footer', `--print-to-pdf=${out}`], toUrl(input));
  return out;
}

/** Salva uno screenshot PNG della pagina con la dimensione indicata (scale = densità dei pixel).
 *  Adatto a pagine statiche (senza animazioni d'ingresso), come l'anteprima social. */
export function screenshot(input, output, { width, height, scale = 1 }) {
  const out = resolve(output);
  mkdirSync(dirname(out), { recursive: true });
  run([`--window-size=${width},${height}`, `--force-device-scale-factor=${scale}`, `--screenshot=${out}`], toUrl(input));
  return out;
}
