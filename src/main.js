import '@fontsource-variable/inter';
// Titres : Plus Jakarta Sans (moderne, lisible)
import '@fontsource-variable/plus-jakarta-sans';
// Accueil et grands titres : capitales condensées
import '@fontsource/barlow-condensed/500.css';
import '@fontsource/barlow-condensed/600.css';
import './styles/main.css';
// le design est chargé : on retire l'écran d'attente (index.html)
document.getElementById('boot')?.remove();

import gsap from 'gsap';
import { hotel } from './data/hotel.js';
import { renderSite } from './ui/sections.js';
import { initRoomViewer } from './ui/room-viewer.js';
import { initBooking } from './ui/booking.js';
import { initLightbox } from './ui/lightbox.js';
import { telLink, esc } from './ui/format.js';
import { initMotion } from './ui/motion.js';
import { initPager } from './ui/pager.js';
import { NAV } from './ui/sections.js';

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s) => document.querySelector(s);

/* 0. Logo : premier fichier trouvé parmi hotel.logo (sinon le nom écrit reste) */
(async () => {
  for (const src of hotel.logo ?? []) {
    const ok = await new Promise((res) => {
      const img = new Image();
      img.onload = () => res(img.naturalWidth > 0);
      img.onerror = () => res(false);
      img.src = src;
    });
    if (!ok) continue;
    const tag = (cls = '') => `<img src="${src}" alt="${esc(hotel.name)}" class="${cls}" />`;
    // deux versions : blanche sur la vidéo de l'accueil, noire ailleurs
    $('.nav__brand').innerHTML = `<img src="${src}" alt="${esc(hotel.name)}" class="logo-dark" /><img src="logo/logo.png" alt="" aria-hidden="true" class="logo-light" />`;
    $('.curtain__mark').innerHTML = `<span class="curtain__logo">${tag()}</span>`;
    document.querySelectorAll('.footer__brand').forEach((el) => (el.innerHTML = tag('footer__logo')));
    break;
  }
})();

/* 1. Contenu */
$('#tagline').textContent = hotel.tagline;
$('#nav-cta').dataset.book = ''; // ouvre le volet de réservation
$('#nav-tel').href = telLink();
renderSite($('#sections'), $('#nav-links'));
initRoomViewer($('#room'));
initBooking();
initLightbox();
initMotion();

/* 2. Accueil : vidéo drone réelle (téléphone) ou photo du hall (écran large).
   Toucher l'hôtel sur la vidéo = entrer dans l'hôtel. */
let scene = null;
document.body.classList.add('hero-video');
let slides = null;
const phone = matchMedia('(max-width: 1099px)').matches;
const sceneReady = import('./ui/hero-video.js').then(async ({ setupVideoHero }) => {
  scene = setupVideoHero({ section: $('#intro'), config: hotel.hero, onHotel: () => travel('reception') });
  // téléphone : l'accueil défile (vidéo → hall → chambres)
  if (phone) {
    const { initHeroSlides } = await import('./ui/hero-slides.js');
    slides = initHeroSlides({ section: $('#intro'), video: scene.video });
    if (document.body.classList.contains('is-ready') && pager.current === 'accueil') slides.start();
  }
});

/* Note Google, en évidence sur l'accueil */
if (hotel.rating) {
  const r = $('#hero-rating');
  r.innerHTML = `<span aria-hidden="true">★</span> ${esc(hotel.rating.score)}${hotel.rating.count ? ` · ${hotel.rating.count} avis` : ''} ${esc(hotel.rating.source)}`;
  r.setAttribute('aria-label', `Note ${hotel.rating.source} : ${hotel.rating.score} sur ${hotel.rating.max}, ${hotel.rating.count} avis`);
  r.hidden = false;
}

/* 3. Ouverture : rideau + titre */
// l'ouverture n'attend jamais plus de 1,2 s, même sur un réseau lent
Promise.race([sceneReady, new Promise((r) => setTimeout(r, 1200))]).finally(() => {
  const tl = gsap.timeline({ delay: 0.05 });
  if (reduced) {
    gsap.set('.curtain', { autoAlpha: 0 });
    document.body.classList.add('is-ready');
    return;
  }
  tl.to('.curtain__mark', { autoAlpha: 0, y: -10, duration: 0.35 })
    .to('.curtain', { yPercent: -100, duration: 0.8, ease: 'expo.inOut' }, '-=0.1')
    .add(() => {
      document.body.classList.add('is-ready');
      if (pager.current === 'accueil') slides?.start();
    }, '-=0.4')
    .from('.intro__line > span', { yPercent: 110, duration: 0.9, stagger: 0.08, ease: 'expo.out' }, '-=0.4')
    .from(['.intro__tagline', '.intro__actions'], { autoAlpha: 0, y: 14, duration: 0.7, stagger: 0.08, ease: 'expo.out' }, '-=0.7')
    // l'en-tête et les onglets apparaissent ensemble, sans glisser (ils restent alignés)
    .from('.nav', { autoAlpha: 0, duration: 0.8, ease: 'power1.out' }, '<');
  // filet de sécurité : si le navigateur a mis les animations en pause
  // (page ouverte en arrière-plan), on affiche le site directement
  setTimeout(() => tl.progress() < 1 && tl.progress(1), 3500);
});

/* 4. Entrer : fondu au noir, puis la section */
let travelling = false;
async function travel(id) {
  // section supprimée ou renommée dans l'admin : on va à la première
  if (!document.getElementById(id) || id === 'intro') id = NAV[0]?.id;
  const target = document.getElementById(id);
  if (!target || travelling) return;
  if (reduced) return pager.show(id, { dir: 1 });
  travelling = true;
  document.body.classList.add('is-travelling');
  gsap.to('.intro__content, .intro__scroll', { autoAlpha: 0, y: -20, duration: 0.4, ease: 'power2.in' });
  gsap.to('.veil', { autoAlpha: 1, duration: 0.45, ease: 'power1.in' });
  await new Promise((r) => setTimeout(r, 480));
  pager.show(id, { instant: true });
  gsap.to('.veil', { autoAlpha: 0, duration: 0.6, delay: 0.05, ease: 'power2.out' });
  document.body.classList.remove('is-travelling');
  travelling = false;
}
$('#enter').addEventListener('click', (e) => travel(e.currentTarget.dataset.target || 'reception'));

/* 5. Navigation par sections : une section à l'écran à la fois.
   Retour à l'accueil : la vidéo reprend, le texte réapparaît. */
const pager = initPager({
  pages: [{ id: 'accueil', label: 'Accueil', el: $('#intro') }, ...NAV.map((n) => ({ id: n.id, label: n.short ?? n.label, el: document.getElementById(n.id) }))].filter((p) => p.el),
  tabsEl: $('#tabs'),
  onEnterHome() {
    slides?.start();
    scene?.release?.();
    scene?.resume?.();
    gsap.to('.intro__content, .intro__scroll', { autoAlpha: 1, y: 0, duration: 0.6, ease: 'expo.out' });
  },
  onLeaveHome() {
    slides?.stop();
    scene?.video?.pause(); // la vidéo ne tourne pas en arrière-plan
  },
});

/* 6. Menu mobile */
const burger = $('#burger');
const navEl = $('#nav');
burger.addEventListener('click', () => {
  const open = navEl.classList.toggle('is-open');
  burger.setAttribute('aria-expanded', open);
  document.documentElement.classList.toggle('is-locked', open);
});
$('#nav-links').addEventListener('click', (e) => {
  if (!e.target.closest('a')) return;
  // le menu se ferme pendant que la section s'ouvre
  navEl.classList.remove('is-open');
  burger.setAttribute('aria-expanded', 'false');
  document.documentElement.classList.remove('is-locked');
});
