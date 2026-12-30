/* =====================================================================
   ACCUEIL EN VIDÉO DRONE RÉELLE
   - version horizontale (ordinateur) ou verticale (téléphone)
   - boucle aller-retour : 0 → fin, puis fin → 0 (aucune coupure)
   - étiquettes posées sur les lieux, avec un suivi RÉEL image par image
     (trajectoires calculées par scripts/track-places.mjs → tracks.json)
   ===================================================================== */
import gsap from 'gsap';
import { esc } from './format.js';

/** Temps de la vidéo exportée → temps dans la vidéo drone d'origine */
function makeSourceTime(loop) {
  const L = loop?.length ?? 0;
  return loop?.mode === 'pingpong' ? (t) => (t <= L ? t : Math.max(0, 2 * L - t)) : (t) => t;
}

function interp(track, s) {
  if (s <= track[0][0]) return track[0].slice(1);
  for (let i = 1; i < track.length; i++) {
    const [t1, x1, y1] = track[i];
    const [t0, x0, y0] = track[i - 1];
    if (s <= t1) {
      const k = (s - t0) / (t1 - t0 || 1);
      return [x0 + (x1 - x0) * k, y0 + (y1 - y0) * k];
    }
  }
  return track[track.length - 1].slice(1);
}

function pin({ cls = '', label, detail, line = 40 }) {
  const el = document.createElement('button');
  el.type = 'button';
  el.className = `pin ${cls}`.trim();
  el.style.setProperty('--len', `${line}px`);
  el.innerHTML = `
    <span class="pin__line" aria-hidden="true"></span>
    <span class="pin__dot" aria-hidden="true"></span>
    <span class="pin__tag"><b>${esc(label)}</b>${detail ? `<small>${esc(detail)}</small>` : ''}</span>`;
  el.setAttribute('aria-label', detail ? `${label} — ${detail}` : label);
  return el;
}

export function setupVideoHero({ section, config, onHotel }) {
  const sourceTime = makeSourceTime(config.loop);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const portraitMQ = matchMedia('(max-aspect-ratio: 4/5)');
  const layer = section.querySelector('.intro__labels');
  const tracks = config.tracks?.places ?? {};
  const crop = config.crop ?? {};

  const video = document.createElement('video');
  video.className = 'intro__video';
  video.muted = true;
  video.defaultMuted = true;
  video.loop = true;
  video.playsInline = true;
  video.setAttribute('playsinline', '');
  video.setAttribute('aria-hidden', 'true');
  video.preload = 'auto';
  section.prepend(video);

  // Photo de couverture pour l'ordinateur (fichier d'origine, jamais recadré)
  const still = config.landscape?.photo;
  let photoEl = null;
  if (still) {
    photoEl = document.createElement('img');
    photoEl.className = 'intro__photo';
    photoEl.alt = still.alt ?? '';
    photoEl.decoding = 'async';
    // proportions lues sur la photo elle-même (n'importe quelle photo choisie dans l'admin)
    const ratio = (w, h) => {
      photoEl.width = w;
      photoEl.height = h;
      section.style.setProperty('--photo-ar', `${w} / ${h}`);
    };
    ratio(still.width || 16, still.height || 9);
    photoEl.addEventListener('load', () => photoEl.naturalWidth && ratio(photoEl.naturalWidth, photoEl.naturalHeight));
    section.prepend(photoEl);
  }
  let photoMode = false;

  /* ---------- Étiquettes ---------- */
  const hotelPin = pin({ cls: 'pin--hotel', label: config.hotelLabel || 'Hôtel du Lac', line: 48 });
  const hit = document.createElement('span');
  hit.className = 'pin__hit';
  hit.setAttribute('aria-hidden', 'true');
  hotelPin.prepend(hit);
  hotelPin.addEventListener('click', () => onHotel?.());
  layer.appendChild(hotelPin);

  const places = (config.places ?? [])
    .filter((pl) => tracks[pl.id])
    .map((pl) => {
      const el = pin({ cls: 'pin--place', label: pl.label, detail: pl.detail, line: pl.line });
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        const open = !el.classList.contains('is-open');
        places.forEach((p) => p.el.classList.remove('is-open'));
        el.classList.toggle('is-open', open);
      });
      layer.appendChild(el);
      return { el, id: pl.id };
    });
  section.addEventListener('click', (e) => {
    if (!e.target.closest('.pin--place')) places.forEach((p) => p.el.classList.remove('is-open'));
  });

  if (config.caption) {
    const cap = document.createElement('p');
    cap.className = 'intro__caption';
    cap.textContent = config.caption;
    section.appendChild(cap);
  }

  /* ---------- Source vidéo (orientation, qualité) ---------- */
  let orientation = null;
  let framing = [0.5, 0.5];
  function pickSource() {
    const next = portraitMQ.matches ? 'portrait' : 'landscape';
    if (next === orientation) return;
    orientation = next;
    photoMode = next === 'landscape' && !!photoEl;
    section.classList.toggle('is-photo', photoMode);
    if (photoMode) {
      if (!photoEl.src) photoEl.src = still.src;
      video.pause();
      video.removeAttribute('src');
      video.load();
      return;
    }
    const { sources = [], light, poster } = config[next];
    const conn = navigator.connection;
    const slowNet = conn && (conn.saveData || /(^|-)2g|3g/.test(conn.effectiveType || ''));
    const best = sources.find((s) => video.canPlayType(s.type) !== '') ?? sources[sources.length - 1];
    const src = slowNet && light ? light : best?.src ?? light;
    // En vertical : on montre le bas de l'image pour faire remonter l'hôtel
    // au-dessus du texte, et on cale à gauche (l'hôtel est sur la rive gauche).
    framing = next === 'portrait' ? [0.2, 0.85] : [0.5, 0.5];
    video.style.objectPosition = `${framing[0] * 100}% ${framing[1] * 100}%`;
    video.poster = poster;
    video.src = src;
    if (!reduced) video.play().catch(() => {});
  }
  pickSource();
  portraitMQ.addEventListener('change', pickSource);

  /** Position d'un lieu dans l'image affichée (0–1), selon le temps */
  function norm(id) {
    const [x, y] = interp(tracks[id], sourceTime(video.currentTime || 0));
    const c = crop[orientation]; // cadre horizontal découpé dans l'image verticale
    return c ? [x, (y - c[0]) / c[1]] : [x, y];
  }

  /** Image → écran (recadrage « cover » + object-position) */
  function layout() {
    const W = section.clientWidth, H = section.clientHeight;
    const vw = video.videoWidth || (orientation === 'portrait' ? 2160 : 2160);
    const vh = video.videoHeight || (orientation === 'portrait' ? 3840 : 1214);
    const s = Math.max(W / vw, H / vh);
    return { W, H, vw, vh, s, ox: (W - vw * s) * framing[0], oy: (H - vh * s) * framing[1] };
  }
  const toScreen = (L, [nx, ny]) => [L.ox + nx * L.vw * L.s, L.oy + ny * L.vh * L.s];

  function place(el, L, [x, y], margin = 12) {
    const on = x > 6 && x < L.W - 6 && y > 64 && y < L.H - 16;
    // l'étiquette reste dans l'écran : décalage horizontal si besoin
    const tw = (el._tw ??= el.querySelector('.pin__tag').offsetWidth);
    const shift = Math.min(0, L.W - margin - (x + tw / 2)) + Math.max(0, margin - (x - tw / 2));
    el.style.setProperty('--shift', `${shift}px`);
    el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    el.style.opacity = on ? '' : '0';
    el.style.pointerEvents = on ? '' : 'none';
  }

  let raf = 0;
  let visible = true;
  function tick() {
    raf = requestAnimationFrame(tick);
    if (!visible || photoMode) return;
    const L = layout();
    if (tracks.hotel) {
      place(hotelPin, L, toScreen(L, norm('hotel')));
      const [hw, hh] = config.hotelSize[orientation];
      hit.style.width = `${hw * L.vw * L.s}px`;
      hit.style.height = `${hh * L.vh * L.s}px`;
    }
    places.forEach(({ el, id }) => {
      if (el.classList.contains('is-open') !== el._open) {
        el._open = el.classList.contains('is-open');
        el._tw = undefined; // la largeur change quand le détail s'ouvre
      }
      place(el, L, toScreen(L, norm(id)));
    });
  }
  tick();
  addEventListener('resize', () => [hotelPin, ...places.map((p) => p.el)].forEach((el) => (el._tw = undefined)));
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (reduced || photoMode) return;
    if (visible) video.play().catch(() => {});
    else video.pause();
  }).observe(section);

  /** Retour à l'état initial (quand on remonte en haut de page) */
  function release() {
    gsap.set(video, { scale: 1, filter: 'none' });
    layer.classList.remove('is-hidden');
  }

  function resume() {
    gsap.set(video, { scale: 1, filter: 'none' });
    layer.classList.remove('is-hidden');
    if (!reduced && !photoMode) video.play().catch(() => {});
  }

  return {
    video,
    resume,
    release,
    dispose() {
      cancelAnimationFrame(raf);
      video.pause();
    },
  };
}
