/* Animations : révélations au défilement, parallaxe, titres lettre
   par lettre, galeries de photos à faire glisser, navigation active. */
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;

/* Titres découpés en lettres */
function splitTitles() {
  document.querySelectorAll('[data-split]').forEach((el) => {
    const words = el.textContent.trim().split(/\s+/);
    el.setAttribute('aria-label', el.textContent.trim());
    let n = 0;
    el.innerHTML = words
      .map(
        (w) =>
          `<span class="w" aria-hidden="true">${[...w].map((ch) => `<span class="ch" style="--i:${n++}">${ch}</span>`).join('')}</span>`
      )
      .join(' ');
  });
}

/* Apparition au défilement */
function reveals() {
  const io = new IntersectionObserver(
    (entries) =>
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('is-in');
          io.unobserve(e.target);
        }
      }),
    { rootMargin: '0px 0px 15% 0px', threshold: 0 }
  );
  document.querySelectorAll('[data-reveal], [data-split]').forEach((el) => io.observe(el));
}

/* Parallaxe + zoom des grandes images d'espace */
function parallax() {
  if (reduced) return;
  document.querySelectorAll('[data-parallax]').forEach((el) => {
    gsap.fromTo(
      el,
      { yPercent: -8, scale: 1.18 },
      {
        yPercent: 8,
        scale: 1.02,
        ease: 'none',
        scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true },
      }
    );
  });
  // Le titre d'espace glisse légèrement plus vite que l'image : profondeur
  document.querySelectorAll('.space__titles').forEach((el) => {
    gsap.fromTo(el, { y: 60 }, { y: -40, ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
}

/* Galeries : flèches, compteur, glisser à la souris (à plat, sans 3D) */
function coverflows() {
  document.querySelectorAll('[data-coverflow]').forEach((track) => {
    const slides = [...track.children];
    if (!slides.length) return;

    // Flèches
    const wrap = track.closest('.coverflow');
    const step = (d) => {
      const w = slides[0].getBoundingClientRect().width + parseFloat(getComputedStyle(track).columnGap || 0);
      track.scrollBy({ left: d * w, behavior: 'smooth' });
    };
    // compteur « 1 / 5 » : photo la plus proche du centre
    const counter = wrap.querySelector('.coverflow__hint b');
    track.addEventListener('scroll', () => {
      const mid = track.scrollLeft + track.clientWidth / 2;
      let best = 0, d = Infinity;
      [...track.children].forEach((el, k) => {
        const dd = Math.abs(el.offsetLeft + el.offsetWidth / 2 - mid);
        if (dd < d) (d = dd), (best = k);
      });
      if (counter) counter.textContent = best + 1;
    }, { passive: true });
    wrap.querySelector('[data-cf="prev"]').addEventListener('click', () => step(-1));
    wrap.querySelector('[data-cf="next"]').addEventListener('click', () => step(1));
    track.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') step(1);
      if (e.key === 'ArrowLeft') step(-1);
    });

    // Glisser à la souris (le tactile utilise le défilement natif)
    if (fine) {
      let down = false, sx = 0, sl = 0, moved = false;
      track.addEventListener('pointerdown', (e) => {
        if (e.pointerType !== 'mouse') return;
        down = true;
        moved = false;
        sx = e.clientX;
        sl = track.scrollLeft;
        track.classList.add('is-dragging');
      });
      addEventListener('pointermove', (e) => {
        if (!down) return;
        if (Math.abs(e.clientX - sx) > 4) moved = true;
        track.scrollLeft = sl - (e.clientX - sx);
      });
      addEventListener('pointerup', () => {
        if (!down) return;
        down = false;
        track.classList.remove('is-dragging');
        // recale sur la photo la plus proche
        const w = slides[0].getBoundingClientRect().width + parseFloat(getComputedStyle(track).columnGap || 0);
        track.scrollTo({ left: Math.round(track.scrollLeft / w) * w, behavior: 'smooth' });
      });
      track.addEventListener('click', (e) => moved && e.preventDefault(), true);
    }
  });
}

/* Barre de navigation : fond au défilement + lien actif */
function nav() {
  const navEl = document.getElementById('nav');
  const intro = document.getElementById('intro');
  new IntersectionObserver(([e]) => navEl.classList.toggle('is-solid', !e.isIntersecting), { threshold: 0.12 }).observe(intro);

  const links = new Map([...document.querySelectorAll('[data-nav]')].map((a) => [a.dataset.nav, a]));
  const io = new IntersectionObserver(
    (entries) =>
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        links.forEach((a) => a.classList.remove('is-active'));
        links.get(e.target.id)?.classList.add('is-active');
      }),
    { rootMargin: '-45% 0px -50% 0px' }
  );
  links.forEach((_, id) => {
    const s = document.getElementById(id);
    if (s) io.observe(s);
  });
}

export function initMotion() {
  splitTitles();
  reveals();
  parallax();
  coverflows();
  nav();
  // Les images chargées en différé changent les hauteurs : on recalcule
  addEventListener('load', () => ScrollTrigger.refresh());
}
