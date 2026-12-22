import { prefersReducedMotion } from './motion.js';

/**
 * Animazioni d'ingresso allo scorrimento.
 * - data-reveal              → l'elemento compare quando entra nello schermo
 * - data-reveal="scale"      → variante con leggero zoom
 * - data-reveal-delay="120"  → ritardo in millisecondi
 * - data-reveal-group        → i figli [data-reveal] compaiono in sequenza
 */
export function initReveal() {
  const items = document.querySelectorAll('[data-reveal]');
  if (!items.length) return;

  document.querySelectorAll('[data-reveal-group]').forEach((group) => {
    group.querySelectorAll('[data-reveal]').forEach((el, i) => {
      el.style.setProperty('--reveal-delay', `${i * 90}ms`);
    });
  });

  items.forEach((el) => {
    if (el.dataset.revealDelay) {
      el.style.setProperty('--reveal-delay', `${el.dataset.revealDelay}ms`);
    }
  });

  if (!('IntersectionObserver' in window) || prefersReducedMotion()) {
    items.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.12 }
  );

  items.forEach((el) => observer.observe(el));
}
