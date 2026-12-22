// Preferenze dell'utente e capacità del dispositivo

export const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// true su PC con mouse; false su touch (smartphone, tablet)
export const hasFinePointer = () =>
  window.matchMedia('(hover: hover) and (pointer: fine)').matches;
