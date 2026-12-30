/* =====================================================================
   ACCUEIL QUI DÉFILE (téléphone, vidéo verticale)
   3 vues en fondu, avec 3 points : la vidéo drone, le hall, les chambres.
   Les photos s'affichent ENTIÈRES, à leurs proportions exactes
   (jamais recadrées), sur fond sombre. Le texte et le bouton changent
   avec la vue.
   ===================================================================== */
import { rooms, heroSlides } from '../data/hotel.js';
import { price, minRoomPrice } from './format.js';

/* texte de l'admin → HTML sûr ; *mot* = mot en italique */
const rich = (t) =>
  String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]).replace(/\*([^*]+)\*/g, '<em>$1</em>');

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

export function initHeroSlides({ section, video }) {
  const minPrice = minRoomPrice(rooms);
  // {categories} et {prixMin} dans le petit texte sont remplacés automatiquement
  const fill = (t) =>
    t.replace('{categories}', rooms.length).replace(/\s*·?\s*dès \{prixMin\}|\{prixMin\}/, (m) => (minPrice ? m.replace('{prixMin}', price(minPrice)) : ''));
  const SLIDES = heroSlides.map((s) => ({ ...s, eyebrow: fill(s.eyebrow) }));
  if (SLIDES.length < 2) return { start() {}, stop() {} };

  const layer = document.createElement('div');
  layer.className = 'hslides';
  layer.innerHTML = SLIDES.map((s, i) =>
    s.photo
      ? `<figure class="hslide" data-i="${i}"><img data-src="${s.photo.src}" alt="${s.photo.alt.replace(/"/g, '&quot;')}" decoding="async"></figure>`
      : ''
  ).join('');
  section.querySelector('.intro__shade').before(layer);

  const dots = document.createElement('div');
  dots.className = 'hdots';
  dots.setAttribute('role', 'tablist');
  dots.setAttribute('aria-label', 'Vues de l’accueil');
  dots.innerHTML = SLIDES.map((_, i) => `<button type="button" role="tab" aria-label="Vue ${i + 1}" data-dot="${i}"></button>`).join('');
  section.querySelector('.intro__content').appendChild(dots);

  const eyebrow = section.querySelector('.intro__eyebrow');
  const lines = section.querySelectorAll('.intro__line > span');
  const cta = section.querySelector('#enter');
  const textEls = [eyebrow, section.querySelector('.intro__title'), cta];
  section.querySelector('.intro__title').setAttribute('aria-label', 'Hôtel du Lac');

  let cur = 0, timer = 0, swapTimer = 0, running = false, loaded = false;

  function loadPhotos() {
    if (loaded) return;
    loaded = true;
    layer.querySelectorAll('img[data-src]').forEach((img) => (img.src = img.dataset.src));
  }

  function show(i, { animate = true } = {}) {
    cur = (i + SLIDES.length) % SLIDES.length;
    const s = SLIDES[cur];
    layer.querySelectorAll('.hslide').forEach((f) => f.classList.toggle('is-on', +f.dataset.i === cur));
    section.classList.toggle('is-slide-photo', !!s.photo);
    dots.querySelectorAll('[data-dot]').forEach((d) => {
      const on = +d.dataset.dot === cur;
      d.classList.toggle('is-on', on);
      d.setAttribute('aria-selected', on);
    });
    // la vidéo ne tourne que lorsqu'on la voit
    if (s.photo) video?.pause();
    else if (running && !reduced) video?.play().catch(() => {});
    const swap = () => {
      eyebrow.textContent = s.eyebrow;
      lines[0].innerHTML = rich(s.title[0]);
      lines[1].innerHTML = rich(s.title[1]);
      cta.textContent = s.cta;
      cta.dataset.target = s.target;
    };
    clearTimeout(swapTimer);
    if (!animate || reduced) {
      textEls.forEach((el) => el.classList.remove('is-swapping'));
      return swap();
    }
    textEls.forEach((el) => el.classList.add('is-swapping'));
    swapTimer = setTimeout(() => {
      swap();
      textEls.forEach((el) => el.classList.remove('is-swapping'));
    }, 280);
  }

  function schedule() {
    clearTimeout(timer);
    if (!running || reduced) return;
    timer = setTimeout(() => {
      show(cur + 1);
      schedule();
    }, SLIDES[cur].ms);
  }

  dots.addEventListener('click', (e) => {
    const d = e.target.closest('[data-dot]');
    if (!d) return;
    loadPhotos();
    show(+d.dataset.dot);
    schedule();
  });

  show(0, { animate: false });
  return {
    /** l'accueil est à l'écran : le défilement démarre (photos chargées après la vidéo) */
    start() {
      running = true;
      setTimeout(loadPhotos, 2500);
      schedule();
    },
    /** on quitte l'accueil : tout s'arrête, retour à la vidéo */
    stop() {
      running = false;
      clearTimeout(timer);
      if (cur !== 0) show(0, { animate: false });
    },
  };
}
