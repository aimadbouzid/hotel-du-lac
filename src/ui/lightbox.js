/* =====================================================================
   VISIONNEUSE PLEIN ÉCRAN
   Un toucher sur une photo d'un espace l'ouvre en grand, au format
   exact du fichier d'origine (rien n'est coupé). On glisse pour passer
   aux photos voisines de la même section ; Échap / croix pour fermer.
   ===================================================================== */
import { ICONS } from './format.js';

const EXCLUDE = '.room-card, .room, .booksheet, .bk-room, .intro';

export function initLightbox() {
  const box = document.createElement('div');
  box.className = 'lightbox';
  box.hidden = true;
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-modal', 'true');
  box.setAttribute('aria-label', 'Photos en grand');
  box.innerHTML = `
    <div class="lightbox__track" tabindex="-1"></div>
    <div class="lightbox__bar">
      <span class="lightbox__count" aria-live="polite"></span>
      <span class="lightbox__cap"></span>
      <button class="lightbox__close" type="button" aria-label="Fermer">${ICONS.close}</button>
    </div>
    <button class="lightbox__nav lightbox__nav--prev" type="button" aria-label="Photo précédente">${ICONS.left}</button>
    <button class="lightbox__nav lightbox__nav--next" type="button" aria-label="Photo suivante">${ICONS.right}</button>`;
  document.body.appendChild(box);
  const track = box.querySelector('.lightbox__track');
  const count = box.querySelector('.lightbox__count');
  const cap = box.querySelector('.lightbox__cap');
  let items = [];
  let lastFocus = null;

  const srcOf = (img) => img.currentSrc || img.getAttribute('src') || img.dataset.src || '';
  const index = () => Math.round(track.scrollLeft / Math.max(1, track.clientWidth));
  const update = () => {
    const k = Math.min(items.length - 1, Math.max(0, index()));
    count.textContent = `${k + 1} / ${items.length}`;
    cap.textContent = items[k]?.alt ?? '';
    box.querySelector('.lightbox__nav--prev').disabled = k === 0;
    box.querySelector('.lightbox__nav--next').disabled = k === items.length - 1;
  };
  const go = (d) => track.scrollTo({ left: (index() + d) * track.clientWidth, behavior: 'smooth' });

  function open(list, start) {
    items = list;
    track.innerHTML = list
      .map(
        (p, k) => `<figure class="lightbox__slide"><img ${k === start ? 'src' : 'data-src'}="${p.src.replace(/"/g, '&quot;')}" alt="${p.alt.replace(/"/g, '&quot;')}" decoding="async"></figure>`
      )
      .join('');
    clearTimeout(hideTimer);
    lastFocus = document.activeElement;
    box.hidden = false;
    document.documentElement.classList.add('is-locked');
    requestAnimationFrame(() => {
      track.scrollLeft = start * track.clientWidth;
      update();
      box.classList.add('is-open');
      box.querySelector('.lightbox__close').focus({ preventScroll: true });
      // les photos voisines se chargent juste après la photo touchée
      setTimeout(() => track.querySelectorAll('img[data-src]').forEach((i) => (i.src = i.dataset.src)), 400);
    });
  }
  let hideTimer = 0;
  function close() {
    if (box.hidden) return;
    box.classList.remove('is-open');
    document.documentElement.classList.remove('is-locked');
    clearTimeout(hideTimer);
    hideTimer = setTimeout(() => {
      box.hidden = true;
      track.innerHTML = '';
    }, 250);
    lastFocus?.focus?.({ preventScroll: true });
  }

  track.addEventListener('scroll', () => requestAnimationFrame(update), { passive: true });
  box.querySelector('.lightbox__close').addEventListener('click', close);
  box.querySelector('.lightbox__nav--prev').addEventListener('click', () => go(-1));
  box.querySelector('.lightbox__nav--next').addEventListener('click', () => go(1));
  // toucher le fond (hors photo) ferme
  track.addEventListener('click', (e) => e.target === e.currentTarget || e.target.classList.contains('lightbox__slide') ? close() : null);
  addEventListener('keydown', (e) => {
    if (box.hidden) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowRight') go(1);
    if (e.key === 'ArrowLeft') go(-1);
    e.stopPropagation();
  }, true);

  /* Ouverture : un toucher sur une photo chargée d'une section */
  document.addEventListener('click', (e) => {
    if (e.defaultPrevented) return; // glisser à la souris dans la galerie
    const fig = e.target.closest('.ph');
    if (!fig || fig.closest(EXCLUDE) || e.target.closest('a, button:not(.ph)')) return;
    const img = fig.querySelector('img');
    if (!img || !srcOf(img)) return;
    const scope = fig.closest('section') ?? document;
    const seen = new Set();
    const list = [...scope.querySelectorAll('.ph img')]
      .filter((i) => !i.closest(EXCLUDE))
      .map((i) => ({ src: srcOf(i), alt: i.alt }))
      .filter((p) => p.src && !seen.has(p.src) && seen.add(p.src));
    const start = Math.max(0, list.findIndex((p) => p.src === srcOf(img)));
    open(list, start);
  });
}
