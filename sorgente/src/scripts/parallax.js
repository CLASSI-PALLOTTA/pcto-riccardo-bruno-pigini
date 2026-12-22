import { hasFinePointer, prefersReducedMotion } from './motion.js';

/**
 * La scena 3D della hero ruota leggermente seguendo il mouse.
 * Movimento ammorbidito con requestAnimationFrame; si ferma quando è a riposo.
 */
export function initParallax() {
  const scene = document.querySelector('[data-parallax]');
  if (!scene || !hasFinePointer() || prefersReducedMotion()) return;

  const MAX_X = 14; // gradi
  const MAX_Y = 10;
  let target = { x: 0, y: 0 };
  let current = { x: 0, y: 0 };
  let frame = null;

  const tick = () => {
    current.x += (target.x - current.x) * 0.08;
    current.y += (target.y - current.y) * 0.08;
    scene.style.setProperty('--px', `${current.x * MAX_X}deg`);
    scene.style.setProperty('--py', `${-current.y * MAX_Y}deg`);

    const moving =
      Math.abs(target.x - current.x) > 0.001 || Math.abs(target.y - current.y) > 0.001;
    frame = moving ? requestAnimationFrame(tick) : null;
  };

  window.addEventListener(
    'pointermove',
    (e) => {
      target.x = (e.clientX / window.innerWidth - 0.5) * 2;
      target.y = (e.clientY / window.innerHeight - 0.5) * 2;
      if (!frame) frame = requestAnimationFrame(tick);
    },
    { passive: true }
  );
}
