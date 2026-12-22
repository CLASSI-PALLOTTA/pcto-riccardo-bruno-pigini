// Modalità chiara / scura
// - La chiara è quella iniziale; la scelta viene salvata nel browser (localStorage) e vale
//   per tutte le pagine e per le visite successive.
// - Il tema salvato viene applicato già da uno script in <head> (src/partials/head.html),
//   prima che la pagina venga disegnata: così non c'è nessun lampo di colore.

const STORAGE_KEY = 'tema';
const THEME_COLORS = { light: '#f8f9fb', dark: '#0c0e13' };

const root = document.documentElement;
const current = () => (root.dataset.theme === 'dark' ? 'dark' : 'light');

function save(theme) {
  try {
    localStorage.setItem(STORAGE_KEY, theme === 'dark' ? 'scuro' : 'chiaro');
  } catch {
    // Archiviazione non disponibile (es. navigazione privata molto restrittiva): il tema vale solo per questa pagina
  }
}

function apply(theme, buttons) {
  // Disattiva per un attimo le transizioni, così i colori cambiano tutti insieme
  root.classList.add('theme-switching');
  if (theme === 'dark') root.dataset.theme = 'dark';
  else delete root.dataset.theme;

  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLORS[theme]);
  buttons.forEach((button) => {
    button.setAttribute('aria-pressed', String(theme === 'dark'));
    button.title = theme === 'dark' ? 'Passa alla modalità chiara' : 'Passa alla modalità scura';
  });

  requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove('theme-switching')));
}

export function initTheme() {
  const buttons = [...document.querySelectorAll('[data-theme-toggle]')];
  apply(current(), buttons);

  buttons.forEach((button) =>
    button.addEventListener('click', () => {
      const next = current() === 'dark' ? 'light' : 'dark';
      apply(next, buttons);
      save(next);
    })
  );

  // Se il tema cambia in un'altra scheda del sito, si aggiorna anche qui
  window.addEventListener('storage', (e) => {
    if (e.key === STORAGE_KEY) apply(e.newValue === 'scuro' ? 'dark' : 'light', buttons);
  });
}
