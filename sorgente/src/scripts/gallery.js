/**
 * Galleria di immagini con visualizzazione ingrandita.
 * Uso: un contenitore [data-gallery] con link <a href="immagine-grande.jpg"><img alt="…"></a>.
 * Senza JavaScript i link aprono semplicemente l'immagine.
 * Comandi: frecce sinistra/destra per scorrere, Esc o clic sullo sfondo per chiudere.
 */
export function initGallery() {
  const galleries = document.querySelectorAll('[data-gallery]');
  if (!galleries.length || typeof HTMLDialogElement !== 'function') return;

  const dialog = document.createElement('dialog');
  dialog.className = 'lightbox';
  dialog.setAttribute('aria-label', 'Immagine ingrandita');
  dialog.innerHTML = `
    <figure class="lightbox__figure">
      <img class="lightbox__img" alt="" />
      <figcaption class="lightbox__caption"></figcaption>
    </figure>
    <button class="lightbox__btn lightbox__close" type="button" aria-label="Chiudi">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>
    </button>
    <button class="lightbox__btn lightbox__prev" type="button" aria-label="Immagine precedente">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>
    </button>
    <button class="lightbox__btn lightbox__next" type="button" aria-label="Immagine successiva">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>
    </button>`;
  document.body.append(dialog);

  const img = dialog.querySelector('.lightbox__img');
  const caption = dialog.querySelector('.lightbox__caption');
  let items = [];
  let index = 0;

  const show = (i) => {
    index = (i + items.length) % items.length;
    const link = items[index];
    const thumb = link.querySelector('img');
    img.src = link.href;
    img.alt = thumb?.alt ?? '';
    caption.textContent = link.dataset.caption || thumb?.alt || '';
  };

  galleries.forEach((gallery) => {
    const links = [...gallery.querySelectorAll('a[href]')];
    links.forEach((link, i) => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        items = links;
        dialog.classList.toggle('lightbox--single', links.length < 2);
        show(i);
        dialog.showModal();
      });
    });
  });

  dialog.querySelector('.lightbox__close').addEventListener('click', () => dialog.close());
  dialog.querySelector('.lightbox__prev').addEventListener('click', () => show(index - 1));
  dialog.querySelector('.lightbox__next').addEventListener('click', () => show(index + 1));

  // Scorrimento con il dito (smartphone): verso sinistra → successiva, verso destra → precedente
  let startX = null;
  let swiped = false;
  dialog.addEventListener('pointerdown', (e) => {
    startX = e.pointerType === 'mouse' ? null : e.clientX;
    swiped = false;
  });
  dialog.addEventListener('pointerup', (e) => {
    if (startX === null || items.length < 2) return;
    const dx = e.clientX - startX;
    startX = null;
    if (Math.abs(dx) > 50) {
      swiped = true;
      show(dx < 0 ? index + 1 : index - 1);
    }
  });

  // Clic sullo sfondo scuro (fuori dall'immagine e dai pulsanti) → chiude
  dialog.addEventListener('click', (e) => {
    if (swiped) {
      swiped = false;
      return;
    }
    if (e.target === dialog) dialog.close();
  });

  dialog.addEventListener('keydown', (e) => {
    if (items.length < 2) return;
    if (e.key === 'ArrowLeft') show(index - 1);
    if (e.key === 'ArrowRight') show(index + 1);
  });

  // Libera l'immagine alla chiusura
  dialog.addEventListener('close', () => img.removeAttribute('src'));
}
