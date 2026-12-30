/* =====================================================================
   NAVIGATION PAR SECTIONS (comme une application)
   Une seule section à l'écran à la fois :
   - onglets fixes sous l'en-tête (défilent horizontalement sur téléphone)
   - glisser le doigt à gauche / à droite pour passer à la section voisine
   - boutons « précédent / suivant » en bas de chaque section
   - adresse partageable : …/#chambres, …/#restaurant, etc.
   ===================================================================== */
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { loadSection } from './photo.js';
import { esc } from './format.js';

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Zones qui défilent déjà horizontalement : le glissement n'y change pas de section */
const H_SCROLL = '.coverflow, .coverflow__track, .infos__gallery, .room-card__track, .compare__scroll, .tabs, .intro__chips, .room, .booksheet, .lightbox, .intro.is-exploring, input, select, textarea';

export function initPager({ pages, tabsEl, onEnterHome, onLeaveHome }) {
  let current = null;
  const ids = pages.map((p) => p.id);
  const byId = Object.fromEntries(pages.map((p) => [p.id, p]));

  /* ---------- Onglets ---------- */
  tabsEl.innerHTML = pages
    .map((p) => `<a href="#${p.id}" data-page="${p.id}" role="tab" aria-selected="false">${esc(p.label)}</a>`)
    .join('');
  const tabs = new Map([...tabsEl.querySelectorAll('[data-page]')].map((a) => [a.dataset.page, a]));

  /* ---------- Précédent / suivant en bas de chaque section ---------- */
  pages.forEach((p, i) => {
    if (i === 0) return; // l'accueil a déjà ses boutons
    const prev = pages[i - 1], next = pages[i + 1];
    const nav = document.createElement('nav');
    nav.className = 'pagenav container';
    nav.setAttribute('aria-label', 'Sections voisines');
    nav.innerHTML = `
      <a href="#${prev.id}" data-page="${prev.id}" class="pagenav__prev"><small>Précédent</small><span>← ${esc(prev.label)}</span></a>
      ${next ? `<a href="#${next.id}" data-page="${next.id}" class="pagenav__next"><small>Suivant</small><span>${esc(next.label)} →</span></a>` : ''}`;
    const footer = p.el.querySelector('.footer');
    footer ? footer.before(nav) : p.el.appendChild(nav);
  });

  function show(id, { dir = 0, instant = false, keepHash = false } = {}) {
    if (!byId[id]) id = ids[0];
    if (id === current) return;
    const prevId = current;
    current = id;
    pages.forEach((p) => {
      const on = p.id === id;
      p.el.hidden = !on;
      p.el.classList.toggle('is-page', on);
      if (on) loadSection(p.el);
    });
    // lien actif du menu ☰
    document.querySelectorAll('#nav-links [data-nav]').forEach((a) => a.classList.toggle('is-active', a.dataset.nav === id));
    tabs.forEach((a, k) => {
      a.classList.toggle('is-active', k === id);
      a.setAttribute('aria-selected', k === id);
    });
    tabs.get(id)?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: instant ? 'auto' : 'smooth' });
    window.scrollTo({ top: 0, behavior: 'instant' });
    if (!keepHash) history.replaceState(null, '', id === ids[0] ? location.pathname : `#${id}`);
    document.body.classList.toggle('on-home', id === ids[0]);
    // animation d'entrée : la section glisse depuis le côté du geste
    if (!instant && !reduced) {
      gsap.fromTo(byId[id].el, { autoAlpha: 0, x: dir * 40 }, { autoAlpha: 1, x: 0, duration: 0.45, ease: 'power2.out', clearProps: 'transform,opacity,visibility' });
    }
    requestAnimationFrame(() => ScrollTrigger.refresh());
    if (id === ids[0] && prevId) onEnterHome?.();
    if (prevId === ids[0] && id !== ids[0]) onLeaveHome?.();
  }
  const go = (delta) => {
    const i = ids.indexOf(current) + delta;
    if (i >= 0 && i < ids.length) show(ids[i], { dir: delta });
  };

  /* ---------- Liens internes : onglets, menu, boutons ---------- */
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute('href').slice(1);
    if (!byId[id] && id !== 'top') return;
    e.preventDefault();
    const target = id === 'top' ? ids[0] : id;
    show(target, { dir: Math.sign(ids.indexOf(target) - ids.indexOf(current)) });
  });

  /* ---------- Glisser à gauche / à droite ---------- */
  let sx = 0, sy = 0, st = 0, ok = false;
  addEventListener('touchstart', (e) => {
    const t = e.touches[0];
    ok = e.touches.length === 1 && !e.target.closest(H_SCROLL) && !document.documentElement.classList.contains('is-locked');
    sx = t.clientX;
    sy = t.clientY;
    st = performance.now();
  }, { passive: true });
  addEventListener('touchend', (e) => {
    if (!ok) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - sx, dy = t.clientY - sy;
    if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.6 && performance.now() - st < 700) go(dx < 0 ? 1 : -1);
  }, { passive: true });
  // au clavier : flèches gauche / droite (hors champs et fenêtres ouvertes)
  addEventListener('keydown', (e) => {
    if (e.defaultPrevented || e.target.closest?.(H_SCROLL) || document.documentElement.classList.contains('is-locked')) return;
    if (e.key === 'ArrowRight') go(1);
    if (e.key === 'ArrowLeft') go(-1);
  });

  /* ---------- Adresse : …/#section (et …/#chambre-xxx → Chambres) ---------- */
  const fromHash = () => {
    const h = location.hash.slice(1);
    if (h.startsWith('chambre-')) return 'chambres';
    return byId[h] ? h : ids[0];
  };
  addEventListener('hashchange', () => show(fromHash(), { keepHash: true }));
  show(fromHash(), { instant: true, keepHash: true });

  return { show, go, get current() { return current; } };
}
