/* Fiche chambre plein écran : galerie multi-angles (swipe, clavier,
   miniatures) + superficie, prix, inclus / non inclus, réservation. */
import gsap from 'gsap';
import { rooms, hotel } from '../data/hotel.js';
import { photo } from './photo.js';
import { price, waLink, telLink, esc, ICONS } from './format.js';

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

export function initRoomViewer(dialog) {
  let current = null; // chambre ouverte
  let index = 0; // photo affichée
  let origin = null; // élément cliqué (pour l'animation et le focus)
  let slides = [];
  let thumbs = [];

  function build(room) {
    const i = rooms.indexOf(room);
    const prev = rooms[(i - 1 + rooms.length) % rooms.length];
    const next = rooms[(i + 1) % rooms.length];
    dialog.style.setProperty('--h', room.hue);
    dialog.innerHTML = `
      <div class="room__backdrop" data-close></div>
      <div class="room__panel">
        <button class="room__close icon-btn" type="button" data-close aria-label="Fermer la fiche">${ICONS.close}</button>

        <div class="room__stage">
          <div class="room__slides" aria-live="polite"></div>
          <div class="room__caption">
            <span class="room__count"><b>01</b> / ${String(room.photos.length).padStart(2, '0')}</span>
            <span class="room__angle"></span>
          </div>
          <button class="room__arrow room__arrow--prev icon-btn" type="button" data-step="-1" aria-label="Photo précédente">${ICONS.left}</button>
          <button class="room__arrow room__arrow--next icon-btn" type="button" data-step="1" aria-label="Photo suivante">${ICONS.right}</button>
          <div class="room__thumbs" role="tablist" aria-label="Angles de la chambre"></div>
        </div>

        <aside class="room__info">
          <p class="eyebrow" data-in>Chambre ${String(i + 1).padStart(2, '0')} / ${String(rooms.length).padStart(2, '0')}</p>
          <h2 class="room__title" id="room-title" data-in>${esc(room.name)}</h2>
          <p class="room__tagline" data-in>${esc(room.tagline)}</p>

          <dl class="room__specs" data-in>
            <div><dt>${ICONS.surface}Superficie</dt><dd>${esc(room.surfaceLabel ?? (room.surface ? `${room.surface} m²` : "—"))}</dd></div>
            <div><dt>${ICONS.people}Capacité</dt><dd>${esc(room.capacity)}</dd></div>
            <div><dt>${ICONS.bed}Literie</dt><dd>${esc(room.bed)}</dd></div>
            <div><dt>${ICONS.view}Vue</dt><dd>${esc(room.view)}</dd></div>
            <div><dt>${ICONS.stairs}Étage</dt><dd>${esc(room.floor)}</dd></div>
          </dl>

          <div class="room__price${room.priceHigh ? '' : ' room__price--single'}" data-in>
            <div>
              <span class="room__price-label">${room.priceHigh ? 'Basse saison' : 'Prix par nuit'}</span>
              <span class="room__price-value">${room.priceLow ? price(room.priceLow) : 'Sur demande'}</span>
              <span class="room__price-unit">/ nuit${room.priceHigh ? '' : ' · par chambre'}</span>
            </div>
            ${
              room.priceHigh
                ? `<div>
                    <span class="room__price-label">Haute saison</span>
                    <span class="room__price-value">${price(room.priceHigh)}</span>
                    <span class="room__price-unit">/ nuit</span>
                  </div>`
                : hotel.pricesToConfirm
                  ? '<div class="room__price-note">Tarif indicatif, à confirmer à la réservation.</div>'
                  : ''
            }
            <p class="room__breakfast ${room.breakfastIncluded ? 'yes' : 'no'}">
              ${room.breakfastIncluded ? `${ICONS.check}Petit-déjeuner inclus` : `${ICONS.cross}Petit-déjeuner non inclus`}
            </p>
          </div>

          <div class="room__lists" data-in>
            <div>
              <h3>Inclus</h3>
              <ul class="ticks">${room.included.map((x) => `<li>${ICONS.check}${esc(x)}</li>`).join('')}</ul>
            </div>
            <div>
              <h3>Non inclus</h3>
              <ul class="ticks ticks--no">${room.notIncluded.map((x) => `<li>${ICONS.cross}${esc(x)}</li>`).join('')}</ul>
            </div>
          </div>

          <div class="room__actions" data-in>
            <button type="button" class="btn btn--gold btn--lg" data-book="${room.id}">Réserver cette chambre</button>
            <a class="btn btn--ghost" href="${telLink()}">${ICONS.phone}Appeler</a>
          </div>

          <nav class="room__others" data-in aria-label="Autres chambres">
            <button type="button" class="link" data-goto="${prev.id}">${ICONS.left}${esc(prev.name)}</button>
            <button type="button" class="link" data-goto="${next.id}">${esc(next.name)}${ICONS.right}</button>
          </nav>
        </aside>
      </div>`;

    const slidesEl = dialog.querySelector('.room__slides');
    const thumbsEl = dialog.querySelector('.room__thumbs');
    slides = room.photos.map((p, k) => {
      const fig = photo(p, { hue: room.hue, eager: k < 2, className: 'room__slide', index: k });
      slidesEl.appendChild(fig);
      return fig;
    });
    thumbs = room.photos.map((p, k) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'room__thumb';
      b.setAttribute('role', 'tab');
      b.setAttribute('aria-label', p.angle);
      b.appendChild(photo(p, { hue: room.hue }));
      const t = document.createElement('span');
      t.textContent = p.angle;
      b.appendChild(t);
      b.addEventListener('click', () => show(k));
      thumbsEl.appendChild(b);
      return b;
    });
    index = 0;
    show(0, true);
  }

  function show(k, instant = false) {
    if (!current) return;
    const n = slides.length;
    if (!n) return; // chambre sans photo : rien à faire défiler
    const nextIdx = (k + n) % n;
    const dir = nextIdx > index || (index === n - 1 && nextIdx === 0) ? 1 : -1;
    const out = slides[index];
    const inn = slides[nextIdx];
    index = nextIdx;
    slides.forEach((s) => s.classList.toggle('is-active', s === inn));
    thumbs.forEach((t, j) => {
      t.classList.toggle('is-active', j === index);
      t.setAttribute('aria-selected', j === index);
    });
    thumbs[index].scrollIntoView({ block: 'nearest', inline: 'center', behavior: instant ? 'auto' : 'smooth' });
    dialog.querySelector('.room__count b').textContent = String(index + 1).padStart(2, '0');
    dialog.querySelector('.room__angle').textContent = current.photos[index].angle;

    if (instant || reduced || out === inn) {
      gsap.set(slides, { autoAlpha: 0 });
      gsap.set(inn, { autoAlpha: 1, clipPath: 'inset(0% 0% 0% 0%)', scale: 1 });
      return;
    }
    gsap.killTweensOf([out, inn]);
    gsap.set(inn, { autoAlpha: 1, zIndex: 2, clipPath: dir > 0 ? 'inset(0% 0% 0% 100%)' : 'inset(0% 100% 0% 0%)', scale: 1.12 });
    gsap.set(out, { zIndex: 1 });
    gsap.to(inn, { clipPath: 'inset(0% 0% 0% 0%)', scale: 1, duration: 0.9, ease: 'expo.out' });
    gsap.to(out, { scale: 0.94, autoAlpha: 0.35, duration: 0.9, ease: 'expo.out', onComplete: () => gsap.set(out, { autoAlpha: 0, scale: 1 }) });
    gsap.fromTo(dialog.querySelector('.room__angle'), { y: 12, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.5 });
  }

  function open(roomId, fromEl) {
    const room = rooms.find((r) => r.id === roomId);
    if (!room || closing) return;
    const wasOpen = !!current;
    current = room;
    origin = fromEl ?? origin;
    build(room);
    dialog.hidden = false;
    document.documentElement.classList.add('is-locked');
    history.replaceState(null, '', `#chambre-${room.id}`);
    dialog.querySelector('.room__close').focus({ preventScroll: true });

    const panel = dialog.querySelector('.room__panel');
    const items = dialog.querySelectorAll('[data-in]');
    if (reduced) return;
    if (!wasOpen && origin) {
      const r = origin.getBoundingClientRect();
      gsap.fromTo(
        panel,
        { clipPath: `inset(${r.top}px ${innerWidth - r.right}px ${innerHeight - r.bottom}px ${r.left}px round 22px)` },
        { clipPath: 'inset(0px 0px 0px 0px round 0px)', duration: 1, ease: 'expo.inOut' }
      );
      gsap.fromTo(dialog.querySelector('.room__backdrop'), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.6 });
    }
    gsap.fromTo(items, { y: 28, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.8, stagger: 0.06, ease: 'expo.out', delay: wasOpen ? 0 : 0.45 });
  }

  let closing = false;
  function close() {
    if (!current || closing) return;
    closing = true;
    let finished = false;
    const done = () => {
      if (finished) return;
      finished = true;
      closing = false;
      gsap.killTweensOf([dialog.querySelector('.room__panel'), dialog.querySelector('.room__backdrop')]);
      dialog.hidden = true;
      dialog.innerHTML = '';
      current = null;
      document.documentElement.classList.remove('is-locked');
      history.replaceState(null, '', '#chambres');
      origin?.focus({ preventScroll: true });
    };
    const panel = dialog.querySelector('.room__panel');
    if (reduced || !origin || !origin.isConnected) return done();
    const r = origin.getBoundingClientRect();
    gsap.to(dialog.querySelector('.room__backdrop'), { autoAlpha: 0, duration: 0.5, delay: 0.3 });
    gsap.to(panel, {
      clipPath: `inset(${r.top}px ${innerWidth - r.right}px ${innerHeight - r.bottom}px ${r.left}px round 22px)`,
      duration: 0.8,
      ease: 'expo.inOut',
      onComplete: done,
    });
    // filet de sécurité : si le navigateur met les animations en pause
    // (onglet en arrière-plan, économie d'énergie), la fiche se ferme quand même
    setTimeout(done, 1100);
  }

  /* ---------- Événements ---------- */
  document.addEventListener('click', (e) => {
    const trigger = e.target.closest('[data-room]');
    if (trigger) {
      e.preventDefault();
      open(trigger.dataset.room, trigger.closest('.room-card') ?? trigger);
    }
  });

  dialog.addEventListener('click', (e) => {
    if (e.target.closest('[data-close]')) close();
    const step = e.target.closest('[data-step]');
    if (step) show(index + Number(step.dataset.step));
    const go = e.target.closest('[data-goto]');
    if (go) {
      const card = document.querySelector(`.room-card[data-room="${go.dataset.goto}"]`);
      origin = card ?? origin;
      open(go.dataset.goto);
    }
  });

  document.addEventListener('keydown', (e) => {
    if (!current) return;
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowRight') show(index + 1);
    else if (e.key === 'ArrowLeft') show(index - 1);
    else if (e.key === 'Tab') {
      // Garde le focus dans la fiche
      const f = [...dialog.querySelectorAll('button, a[href]')].filter((el) => el.offsetParent !== null);
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });

  // Swipe au doigt / à la souris sur la photo
  let startX = null, startY = 0;
  dialog.addEventListener('pointerdown', (e) => {
    if (!e.target.closest('.room__slides')) return;
    startX = e.clientX;
    startY = e.clientY;
  });
  dialog.addEventListener('pointerup', (e) => {
    if (startX == null) return;
    const dx = e.clientX - startX, dy = e.clientY - startY;
    startX = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) show(index + (dx < 0 ? 1 : -1));
  });

  // Lien direct : …/#chambre-suite (au chargement ou en cours de visite)
  const openFromHash = (delay) => {
    const m = location.hash.match(/^#chambre-(.+)$/);
    if (!m || current?.id === m[1]) return;
    const card = document.querySelector(`.room-card[data-room="${m[1]}"]`);
    if (!card) return;
    card.scrollIntoView({ block: 'center' });
    setTimeout(() => open(m[1], card), delay);
  };
  openFromHash(400);
  addEventListener('hashchange', () => openFromHash(100));

  return { open, close };
}
