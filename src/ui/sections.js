/* Génère toutes les sections du site à partir de src/data/hotel.js */
import { hotel, spaces, rooms, videos, location, amenities, faq, gallery } from '../data/hotel.js';
import { photo } from './photo.js';
import { price, minRoomPrice, waLink, waAttrs, msgIcon, hasWhatsApp, telLink, esc, ICONS } from './format.js';
import { renderVideos } from './videos.js';

/* Menu : les espaces suivent l'ordre choisi dans l'admin (les chambres
   viennent juste après le premier), puis les pages fixes. */
const FIXED_END = [
  { id: 'infos', label: 'Services' },
  ...(videos.length ? [{ id: 'videos', label: 'Vidéos' }] : []),
  { id: 'situation', label: 'Situation' },
  { id: 'contact', label: 'Contact' },
];
const SPACE_NAV = spaces.map((s) => ({ id: s.id, label: s.title, short: s.short, space: s }));
export const NAV = [...SPACE_NAV.slice(0, 1), { id: 'chambres', label: 'Chambres' }, ...SPACE_NAV.slice(1), ...FIXED_END];

const surfaceText = (r) => esc(r.surfaceLabel ?? (r.surface ? `${r.surface} m²` : '—'));
const indicative = () =>
  hotel.pricesToConfirm ? '<span class="tag-indicatif" title="Tarifs à confirmer par l’hôtel">Tarifs indicatifs</span>' : '';

const html = (s) => {
  const t = document.createElement('template');
  t.innerHTML = s.trim();
  return t.content.firstElementChild;
};

/* ---------------- Galerie des photos d'un espace (à plat) ---------------- */
function coverflow(list, hue) {
  const wrap = html(`
    <div class="coverflow" data-reveal>
      <div class="coverflow__track" data-coverflow tabindex="0" aria-label="Photos — faites glisser"></div>
      <div class="coverflow__nav">
        <button class="icon-btn" data-cf="prev" type="button" aria-label="Photo précédente">${ICONS.left}</button>
        <span class="coverflow__hint" aria-live="polite"><b>1</b> / ${list.length}</span>
        <button class="icon-btn" data-cf="next" type="button" aria-label="Photo suivante">${ICONS.right}</button>
      </div>
    </div>`);
  const track = wrap.querySelector('.coverflow__track');
  list.forEach((p, i) => {
    const slide = document.createElement('div');
    slide.className = 'coverflow__slide';
    const fig = photo(p, { hue, index: i });
    const cap = document.createElement('figcaption');
    cap.innerHTML = `<span>${String(i + 1).padStart(2, '0')}</span> ${esc(p.angle)}`;
    fig.appendChild(cap);
    slide.appendChild(fig);
    track.appendChild(slide);
  });
  return wrap;
}

function ctaButton(cta) {
  if (!cta) return '';
  if (cta.type === 'phone')
    return `<a class="btn btn--gold" href="${telLink()}">${ICONS.phone}${esc(cta.label)}</a>`;
  return `<a class="btn btn--gold" href="${waLink(cta.message)}"${waAttrs()}>${msgIcon()}${esc(cta.label)}</a>`;
}

/* ---------------- Section « espace » ---------------- */
function spaceSection(s, theme) {
  const sec = html(`
    <section class="space" id="${s.id}" data-theme="${theme}" style="--h:${s.hue}" aria-labelledby="t-${s.id}">
      <header class="space__head">
        <div class="space__cover"></div>
        <div class="space__veil"></div>
        <div class="space__titles container">
          <h2 class="space__title" id="t-${s.id}" data-split>${esc(s.title)}</h2>
        </div>
      </header>
      <div class="space__body container">
        <div class="space__intro" data-reveal>
          <p class="lead">${esc(s.intro)}</p>
          <ul class="chips">${(s.highlights ?? []).map((h) => `<li>${esc(h)}</li>`).join('')}</ul>
        </div>
        <div class="space__gallery"></div>
        <div class="space__grid">
          ${
            s.facts
              ? `<article class="card card--facts" data-reveal>
                  <h3 class="card__title">Capacités</h3>
                  <dl class="facts">${s.facts.map((f) => `<div><dt>${esc(f.label)}</dt><dd>${esc(f.value)}</dd></div>`).join('')}</dl>
                </article>`
              : ''
          }
          <article class="card" data-reveal>
            ${
              s.hours?.length
                ? `<h3 class="card__title">Horaires</h3>
                   <dl class="hours">${s.hours.map((h) => `<div><dt>${esc(h.label)}</dt><dd>${esc(h.value)}</dd></div>`).join('')}</dl>`
                : ''
            }
            ${
              s.included
                ? `<h3 class="card__title card__title--sub">Inclus dans la location</h3>
                   <ul class="ticks">${s.included.map((i) => `<li>${ICONS.check}${esc(i)}</li>`).join('')}</ul>`
                : ''
            }
          </article>
          <article class="card card--prices" data-reveal>
            <h3 class="card__title">${esc(s.pricesTitle)}${s.prices.some((p) => p.price > 0) ? indicative() : ''}</h3>
            <ul class="prices">
              ${s.prices
                .map(
                  (p) => `<li>
                    <span class="prices__label">${esc(p.label)}${p.note ? `<small>${esc(p.note)}</small>` : ''}</span>
                    <span class="prices__dots" aria-hidden="true"></span>
                    <span class="prices__value${p.price == null ? ' prices__value--ask' : ''}">${p.from && p.price ? '<small>dès</small> ' : ''}${price(p.price)}${p.unit && p.price ? ` <small>${esc(p.unit)}</small>` : ''}</span>
                  </li>`
                )
                .join('')}
            </ul>
            ${s.notes ? `<ul class="notes">${s.notes.map((n) => `<li>${esc(n)}</li>`).join('')}</ul>` : ''}
          </article>
        </div>
        ${s.cta ? `<div class="space__cta" data-reveal>${ctaButton(s.cta)}</div>` : ''}
      </div>
    </section>`);
  // sans photo (supprimées dans l'admin) : ni couverture ni galerie
  if (s.photos.length) {
    sec.querySelector('.space__cover').appendChild(photo(s.photos[0], { hue: s.hue, eager: false }));
    // la 1re photo est déjà en couverture : la galerie commence à la suivante
    const rest = s.photos.length > 2 ? s.photos.slice(1) : s.photos;
    sec.querySelector('.space__gallery').appendChild(coverflow(rest, s.hue));
  } else {
    sec.querySelector('.space__cover')?.remove();
    sec.querySelector('.space__gallery')?.remove();
  }
  return sec;
}

/* ---------------- Section chambres ---------------- */
function roomsSection() {
  const minPrice = minRoomPrice(rooms);
  const seasons = rooms.some((r) => r.priceHigh);
  const allBreakfast = rooms.every((r) => r.breakfastIncluded);
  const sec = html(`
    <section class="rooms" id="chambres" data-theme="light" aria-labelledby="t-chambres">
      <div class="container">
        <header class="section-head" data-reveal>
          <h2 class="section-title" id="t-chambres" data-split>Chambres</h2>
          <p class="lead">${hotel.roomsCount ? `${hotel.roomsCount} chambres climatisées en ` : ''}${rooms.length} catégorie${rooms.length > 1 ? 's' : ''}${minPrice ? `, dès <strong>${price(minPrice)}</strong> la nuit` : ''}${allBreakfast && rooms.length ? ', petit-déjeuner compris' : ''}.
</p>
        </header>
        <div class="rooms__filter" role="group" aria-label="Filtrer par nombre de personnes">
          ${[['0', 'Toutes'], ['1', '1 pers.'], ['2', '2 pers.'], ['3', '3 pers. +']]
            .map(([v, l], k) => `<button type="button" data-guests="${v}" aria-pressed="${k === 0}">${l}</button>`)
            .join('')}
        </div>
        <div class="rooms__grid"></div>
        <p class="rooms__empty" hidden>Aucune chambre pour ce nombre de personnes.</p>

        <div class="compare" data-reveal>
          <h3 class="compare__title">Comparer les chambres ${indicative()}</h3>
          <div class="compare__scroll" tabindex="0" role="region" aria-label="Tableau comparatif des chambres">
            <table>
              <thead><tr><th scope="col">Chambre</th><th scope="col">Surface</th><th scope="col">Capacité</th><th scope="col">Literie</th><th scope="col">Petit-déj.</th>${
                seasons ? '<th scope="col">Basse saison</th><th scope="col">Haute saison</th>' : '<th scope="col">Prix / nuit</th>'
              }</tr></thead>
              <tbody>
                ${rooms
                  .map(
                    (r) => `<tr>
                      <th scope="row"><button type="button" class="link" data-room="${esc(r.id)}">${esc(r.name)}</button></th>
                      <td>${surfaceText(r)}</td><td>${esc(r.capacity)}</td><td>${esc(r.bed)}</td>
                      <td>${r.breakfastIncluded ? `<span class="yes">${ICONS.check}Inclus</span>` : `<span class="no">${ICONS.cross}En option</span>`}</td>
                      <td>${r.priceLow ? price(r.priceLow) : 'Sur demande'}</td>${seasons ? `<td>${r.priceHigh ? price(r.priceHigh) : '—'}</td>` : ''}
                    </tr>`
                  )
                  .join('')}
              </tbody>
            </table>
          </div>
          <p class="compare__note">Prix par nuit et par chambre${allBreakfast ? ', petit-déjeuner inclus' : ''}.${seasons ? ' Haute saison : juillet – août, fêtes et jours fériés.' : ''}</p>
        </div>
      </div>
    </section>`);
  const grid = sec.querySelector('.rooms__grid');
  rooms.forEach((r, i) => {
    const card = html(`
      <button class="room-card" type="button" data-room="${esc(r.id)}" data-reveal style="--d:${i * 0.07}s">
        <div class="room-card__media"><div class="room-card__track"></div><div class="room-card__dots" aria-hidden="true">${r.photos.map((_, k) => `<i class="${k ? '' : 'is-on'}"></i>`).join('')}</div></div>
        <span class="room-card__badge">${r.photos.length} photos · glissez</span>
        <div class="room-card__body">
          <h3 class="room-card__name">${esc(r.name)}</h3>
          <p class="room-card__specs">
            <span>${ICONS.surface}${surfaceText(r)}</span>
            <span>${ICONS.people}${esc(r.capacity)}</span>
            <span>${ICONS.view}${esc(r.view)}</span>
          </p>
          <div class="room-card__foot">
            <p class="room-card__price">${r.priceLow ? `<small>dès</small> ${price(r.priceLow)} <small>/ nuit</small>` : 'Prix sur demande'}</p>
            <span class="room-card__more">Voir ${ICONS.arrow}</span>
            <span class="room-card__book" data-book="${esc(r.id)}" role="button" tabindex="0">Réserver</span>
          </div>
        </div>
      </button>`);
    // photos qu'on fait glisser directement dans la carte (comme sur les grands sites)
    const track = card.querySelector('.room-card__track');
    r.photos.forEach((p, k) => track.appendChild(photo(p, { hue: r.hue, index: k })));
    const dots = [...card.querySelectorAll('.room-card__dots i')];
    track.addEventListener('scroll', () => {
      const k = Math.round(track.scrollLeft / track.clientWidth);
      dots.forEach((d, j) => d.classList.toggle('is-on', j === k));
    }, { passive: true });
    grid.appendChild(card);
  });
  // filtre par nombre de personnes
  const filter = sec.querySelector('.rooms__filter');
  filter.addEventListener('click', (e) => {
    const b = e.target.closest('[data-guests]');
    if (!b) return;
    const n = +b.dataset.guests;
    filter.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', x === b));
    let shown = 0;
    sec.querySelectorAll('.room-card').forEach((card) => {
      const r = rooms.find((x) => x.id === card.dataset.room);
      const ok = !n || (n === 3 ? r.guests >= 3 : r.guests >= n && r.guests <= n + 1);
      card.hidden = !ok;
      shown += ok;
    });
    sec.querySelector('.rooms__empty').hidden = shown > 0;
  });
  return sec;
}

/* ---------------- Vidéos ---------------- */
function videosSection() {
  const sec = html(`
    <section class="videos" id="videos" data-theme="light" aria-labelledby="t-videos">
      <div class="container">
        <header class="section-head" data-reveal>
          <h2 class="section-title" id="t-videos" data-split>Vidéos</h2>
          
        </header>
        <div class="videos__grid"></div>
      </div>
    </section>`);
  renderVideos(sec.querySelector('.videos__grid'), videos);
  return sec;
}

/* ---------------- Situation ---------------- */
function locationSection() {
  const r = hotel.rating;
  return html(`
    <section class="situation" id="situation" data-theme="light" aria-labelledby="t-situation">
      <div class="situation__ripples" aria-hidden="true"><span></span><span></span><span></span></div>
      <div class="container">
        <header class="section-head" data-reveal>
          <h2 class="section-title" id="t-situation" data-split>${esc(location.title)}</h2>
          <p class="lead">${esc(location.intro)}</p>
        </header>
        ${
          location.photo
            ? `<figure class="situation__photo" data-reveal>
                <img src="${esc(location.photo.src)}" alt="${esc(location.photo.alt)}" loading="lazy" decoding="async" />
                ${location.photoCaption ? `<figcaption>${esc(location.photoCaption)}</figcaption>` : ''}
              </figure>`
            : ''
        }
        <ul class="figures">
          ${location.figures
            .map((f, i) => `<li data-reveal style="--d:${i * 0.08}s"><strong data-count>${esc(f.value)}</strong><span>${esc(f.label)}</span></li>`)
            .join('')}
        </ul>
        <div class="situation__grid">
          <div class="card" data-reveal>
            <h3 class="card__title">Autour de l’hôtel</h3>
            <ul class="prices nearby">
              ${location.nearby
                .map(
                  (n) => `<li><span class="prices__label">${esc(n.place)}</span><span class="prices__dots" aria-hidden="true"></span><span class="nearby__dist">${esc(n.distance)}</span></li>`
                )
                .join('')}
            </ul>
          </div>
          ${
            r
              ? `<div class="card rating" data-reveal>
                  <p class="rating__score"><strong>${esc(r.score)}</strong><span>/ ${r.max}</span></p>
                  <p class="rating__stars" aria-hidden="true">${(() => { const n = Math.max(0, Math.min(r.max, Math.round(parseFloat(r.score.replace(',', '.'))) || 0)); return '★'.repeat(n) + '☆'.repeat(r.max - n); })()}</p>
                  <p class="rating__label">Note moyenne sur ${esc(r.source)}<br><small>${r.count} avis de clients</small></p>
                  <a class="btn btn--ghost" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(hotel.contact.mapQuery || hotel.name)}" target="_blank" rel="noopener">Lire les avis</a>
                </div>`
              : ''
          }
        </div>
      </div>
    </section>`);
}


const AMENITY_ICONS = {
  wifi: '<path d="M2.5 9a14 14 0 0 1 19 0M5.5 12.5a9.5 9.5 0 0 1 13 0M8.6 16a5 5 0 0 1 6.8 0"/><circle cx="12" cy="19.2" r="1"/>',
  parking: '<rect x="4" y="3.5" width="16" height="17" rx="3"/><path d="M10 16.5v-9h3a2.8 2.8 0 0 1 0 5.6h-3"/>',
  breakfast: '<path d="M4 10h12v3a6 6 0 0 1-12 0zM16 11h1.5a2.5 2.5 0 0 1 0 5H15M7 3.5c0 1.5 1 1.5 1 3M11 3.5c0 1.5 1 1.5 1 3"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  snow: '<path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9M9.5 4.5 12 7l2.5-2.5M9.5 19.5 12 17l2.5 2.5"/>',
  restaurant: '<path d="M7 3v8a2 2 0 0 0 2 2v8M11 3v8a2 2 0 0 1-2 2M9 3v5M17 21V3c-2 1.5-3 4-3 8h3"/>',
  coffee: '<path d="M4 9h12v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM16 10h1.5a2.5 2.5 0 0 1 0 5H16M8 3.5c0 1.3 1 1.3 1 2.6M12 3.5c0 1.3 1 1.3 1 2.6"/>',
  party: '<path d="M4 20 9 7l8 8zM14 4l1 2M19 6l-2 1M20 11l-2-.5M12 9c2-3 5-3 6-2"/>',
  meeting: '<rect x="3" y="4" width="18" height="11" rx="1.5"/><path d="M8 20h8M12 15v5"/>',
  laundry: '<rect x="4" y="3" width="16" height="18" rx="2"/><circle cx="12" cy="13" r="4.5"/><path d="M7.5 6.5h.01M10.5 6.5h3"/>',
  lake: '<path d="M3 15c2 0 2-1.5 4.5-1.5S10 15 12 15s2-1.5 4.5-1.5S19 15 21 15M3 19c2 0 2-1.5 4.5-1.5S10 19 12 19s2-1.5 4.5-1.5S19 19 21 19M8 11l4-6 4 6"/>',
  city: '<path d="M3 21h18M5 21V9h5v12M10 21V4h6v17M16 21v-8h3v8"/>',
};
const aIcon = (k) => `<svg viewBox="0 0 24 24" aria-hidden="true">${AMENITY_ICONS[k] ?? ''}</svg>`;

/* ---------------- Bon à savoir : équipements + questions fréquentes ---------------- */
function infoSection() {
  const sec = html(`
    <section class="infos" id="infos" data-theme="light" aria-labelledby="t-infos">
      <div class="container">
        <header class="section-head" data-reveal>
          <h2 class="section-title" id="t-infos" data-split>Hôtel &amp; services</h2>
        </header>
        <div class="infos__gallery" data-reveal></div>
        <ul class="amenities" data-reveal>
          ${amenities.map((a) => `<li>${aIcon(a.icon)}<span>${esc(a.label)}</span></li>`).join('')}
        </ul>
        <div class="faq" data-reveal>
          <h3 class="compare__title">Questions fréquentes</h3>
          ${faq.map((f, i) => `<details${i === 0 ? ' open' : ''}><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join('')}
        </div>
      </div>
    </section>`);
  const g = sec.querySelector('.infos__gallery');
  gallery.forEach((p, k) => g.appendChild(photo(p, { hue: 30, index: k })));
  if (!gallery.length) g.remove();
  return sec;
}

/* ---------------- Contact ---------------- */
function contactSection() {
  const c = hotel.contact;
  const map = c.mapQuery
    ? `<iframe title="Carte : ${esc(hotel.name)}" loading="lazy" referrerpolicy="no-referrer-when-downgrade"
         src="https://www.google.com/maps?q=${encodeURIComponent(c.mapQuery)}&output=embed"></iframe>`
    : `<div class="map-ph">${ICONS.pin}<span>La carte Google Maps s’affichera ici<br><small>(renseigner <code>mapQuery</code> dans hotel.js)</small></span></div>`;
  return html(`
    <section class="contact" id="contact" data-theme="light" aria-labelledby="t-contact">
      <div class="container contact__inner">
        <div class="contact__text" data-reveal>
          <h2 class="section-title" id="t-contact" data-split>Contact</h2>
          <p class="lead">Réservation, question ou devis : ${hasWhatsApp ? 'par WhatsApp, par e-mail' : 'par e-mail'} ou par téléphone.</p>
          <div class="contact__actions">
            <button class="btn btn--gold btn--lg" type="button" data-book>Réserver</button>
            ${hasWhatsApp ? `<a class="btn btn--ghost btn--lg" href="${waLink()}"${waAttrs()}>${ICONS.whatsapp}WhatsApp</a>` : ''}
            <a class="btn btn--ghost btn--lg" href="${telLink()}">${ICONS.phone}${esc(c.phone)}</a>
          </div>
          <ul class="contact__list">
            <li>${ICONS.pin}<span>${esc(c.address)}<br><a href="https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(c.mapQuery || hotel.name + ' ' + hotel.city)}" target="_blank" rel="noopener">Itinéraire Google Maps →</a></span></li>
            <li>${ICONS.mail}<a href="mailto:${esc(c.email)}">${esc(c.email)}</a></li>
            <li>${ICONS.phone}<span>Réception ouverte 24 h/24</span></li>
          </ul>
        </div>
        <div class="contact__map" data-reveal>${map}</div>
      </div>
      <footer class="footer">
        <div class="container footer__inner">
          <p class="footer__brand">Hôtel <em>du</em> Lac <small>${hotel.stars ? '★'.repeat(hotel.stars) : ''} · ${esc(hotel.city)}</small></p>
          <ul class="footer__social">${c.socials.filter((s) => s.url && s.url !== '#').map((s) => `<li><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.label)}</a></li>`).join('')}</ul>
          <p class="footer__copy">© ${new Date().getFullYear()} ${esc(hotel.name)} · Tous droits réservés</p>
        </div>
      </footer>
    </section>`);
}

/* ---------------- Assemblage ---------------- */
export function renderSite(root, navEl) {
  const pages = {
    chambres: roomsSection,
    infos: infoSection,
    videos: videosSection,
    situation: locationSection,
    contact: contactSection,
  };
  root.append(...NAV.map((n) => (n.space ? spaceSection(n.space, 'light') : pages[n.id]())));
  // masquées dès le départ : la navigation affiche une section à la fois,
  // et les photos des sections cachées ne se téléchargent pas pour rien
  [...root.children].forEach((sec) => (sec.hidden = true));
  navEl.innerHTML = `<a href="#top" data-nav="accueil">Accueil</a>` + NAV.map((n) => `<a href="#${n.id}" data-nav="${n.id}">${esc(n.label)}</a>`).join('') +
    `<p class="nav__menu-foot">${esc(hotel.contact.phone)} · ${esc(hotel.contact.email)}</p>`;
}
