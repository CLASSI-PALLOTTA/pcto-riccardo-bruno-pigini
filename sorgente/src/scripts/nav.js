// Navigazione: voce attiva, header allo scorrimento, menu mobile

export function initNav() {
  const header = document.querySelector('[data-header]');
  if (!header) return;

  // Evidenzia la pagina corrente (body data-page="...")
  const page = document.body.dataset.page;
  document.querySelectorAll('[data-nav-link], [data-footer-link]').forEach((link) => {
    if ((link.dataset.navLink ?? link.dataset.footerLink) === page) {
      link.setAttribute('aria-current', 'page');
    }
  });

  // Sfondo dell'header dopo un piccolo scorrimento
  const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 8);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  // Menu mobile
  const toggle = header.querySelector('[data-nav-toggle]');
  if (!toggle) return;
  const label = toggle.querySelector('.sr-only');

  const setOpen = (open) => {
    header.classList.toggle('is-open', open);
    document.body.classList.toggle('menu-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    if (label) label.textContent = open ? 'Chiudi il menu' : 'Apri il menu';
  };

  toggle.addEventListener('click', () => setOpen(!header.classList.contains('is-open')));

  header.querySelectorAll('[data-nav-link]').forEach((link) => {
    link.addEventListener('click', () => setOpen(false));
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && header.classList.contains('is-open')) {
      setOpen(false);
      toggle.focus();
    }
  });

  // Chiude il menu se la finestra torna larga (es. rotazione tablet)
  window.matchMedia('(max-width: 900px)').addEventListener('change', (e) => {
    if (!e.matches) setOpen(false);
  });
}
