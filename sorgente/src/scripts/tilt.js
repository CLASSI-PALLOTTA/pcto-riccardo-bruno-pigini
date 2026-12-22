import { hasFinePointer, prefersReducedMotion } from './motion.js';

/**
 * Inclinazione 3D delle card al passaggio del mouse.
 * Uso: <a class="card" data-tilt> (oppure data-tilt="12" per l'intensità in gradi).
 * Disattivata su touch e con "riduci movimento".
 */
export function initTilt() {
  if (!hasFinePointer() || prefersReducedMotion()) return;

  document.querySelectorAll('[data-tilt]').forEach((el) => {
    const max = Number(el.dataset.tilt) || 5;

    el.addEventListener('pointermove', (e) => {
      const rect = el.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;
      const y = (e.clientY - rect.top) / rect.height;
      el.style.setProperty('--ry', `${(x - 0.5) * max}deg`);
      el.style.setProperty('--rx', `${(0.5 - y) * max}deg`);
      el.style.setProperty('--mx', `${x * 100}%`);
      el.style.setProperty('--my', `${y * 100}%`);
    });

    el.addEventListener('pointerleave', () => {
      el.style.setProperty('--rx', '0deg');
      el.style.setProperty('--ry', '0deg');
    });
  });
}
