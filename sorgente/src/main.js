// Gli stili (e i font) sono collegati in src/partials/head.html con <link rel="stylesheet">:
// non vanno importati qui, altrimenti in sviluppo comparirebbero solo dopo l'avvio
// di JavaScript, mostrando per un istante la pagina senza grafica (FOUC).

import { initNav } from './scripts/nav.js';
import { initReveal } from './scripts/reveal.js';
import { initTilt } from './scripts/tilt.js';
import { initParallax } from './scripts/parallax.js';
import { initGallery } from './scripts/gallery.js';
import { initTheme } from './scripts/theme.js';

initTheme();
initNav();
initReveal();
initTilt();
initParallax();
initGallery();

document.querySelectorAll('[data-year]').forEach((el) => {
  el.textContent = String(new Date().getFullYear());
});
