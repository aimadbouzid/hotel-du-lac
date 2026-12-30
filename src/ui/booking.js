/* =====================================================================
   RÉSERVATION RAPIDE (comme sur les grands sites d'hôtels)
   - barre fixe en bas de l'écran sur téléphone : Réserver · Appeler · WhatsApp
   - volet de réservation : dates, personnes, chambre → prix estimé
     → coordonnées du client → SA messagerie (Gmail, Outlook, Yahoo, Mail)
       s'ouvre avec l'e-mail déjà rédigé, adressé en même temps aux adresses
       de réservation (hotel.contact.bookingEmails) : il appuie sur Envoyer
   ===================================================================== */
import { hotel, rooms } from '../data/hotel.js';
import { price, waLink, waAttrs, msgIcon, telLink, esc, ICONS } from './format.js';

// date du jour à l'heure locale (Algérie), pas en UTC : à 00 h 30 on est bien « aujourd'hui »
const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const CAL = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/><circle cx="15.5" cy="15.5" r="2.2"/><path d="m17.2 17.2 1.6 1.6"/></svg>';
const MINUS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12h12"/></svg>';
const PLUS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12h12M12 6v12"/></svg>';
/* Fins d'adresse proposées au client (un toucher complète l'e-mail) */
const DOMAINS = ['gmail.com', 'hotmail.com', 'outlook.com', 'yahoo.fr', 'icloud.com', 'hotmail.fr'];
// fautes de frappe courantes → bonne adresse
const TYPOS = {
  'gmial.com': 'gmail.com', 'gmai.com': 'gmail.com', 'gmail.co': 'gmail.com', 'gmail.fr': 'gmail.com', 'gamil.com': 'gmail.com', 'gmal.com': 'gmail.com', 'gnail.com': 'gmail.com', 'gmail.con': 'gmail.com',
  'hotmal.com': 'hotmail.com', 'hotmial.com': 'hotmail.com', 'hotmail.co': 'hotmail.com', 'hotmai.com': 'hotmail.com', 'hotmail.con': 'hotmail.com', 'homail.com': 'hotmail.com',
  'outlok.com': 'outlook.com', 'outlook.co': 'outlook.com', 'yahoo.com.fr': 'yahoo.fr', 'yaho.fr': 'yahoo.fr', 'yahou.fr': 'yahoo.fr', 'icloud.co': 'icloud.com',
};
const frDate = (s) => (s ? new Date(s + 'T12:00').toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'long' }) : '');

export function initBooking() {
  /* ---------- Barre fixe (téléphone) ---------- */
  const bar = document.createElement('div');
  bar.className = 'bookbar';
  bar.innerHTML = `
    <a class="bookbar__icon bookbar__msg" href="${waLink()}"${waAttrs()} aria-label="Écrire à l’hôtel">${msgIcon()}</a>
    <button class="btn btn--gold bookbar__cta" type="button" data-book>${CAL}<span class="bookbar__label">Vérifier les disponibilités<small class="bookbar__dates"></small></span></button>`;
  document.body.appendChild(bar);

  /* ---------- Volet de réservation ---------- */
  const today = new Date();
  const tomorrow = new Date(Date.now() + 864e5);
  const sheet = document.createElement('div');
  sheet.className = 'booksheet';
  sheet.hidden = true;
  sheet.setAttribute('role', 'dialog');
  sheet.setAttribute('aria-modal', 'true');
  sheet.setAttribute('aria-labelledby', 'booksheet-title');
  // vignette de 64 px : petite copie (public/photos/vignettes) pour ne pas
  // télécharger 6 photos originales de 5 Mo juste pour des miniatures
  const thumb = (r) => {
    const src = r.photos[0]?.src ?? '';
    return src.startsWith('photos/hotel/') ? src.replace('photos/', 'photos/vignettes/') : src.replace(/w=\d+/, 'w=240');
  };
  const stepper = (name, label, hint, min, max, val) => `
    <div class="bk-row">
      <div><strong>${label}</strong><small>${hint}</small></div>
      <div class="bk-step">
        <button type="button" data-step="-1" data-for="${name}" aria-label="${label} : un de moins">${MINUS}</button>
        <input name="${name}" type="number" min="${min}" max="${max}" value="${val}" readonly aria-label="${label}">
        <button type="button" data-step="1" data-for="${name}" aria-label="${label} : un de plus">${PLUS}</button>
      </div>
    </div>`;
  sheet.innerHTML = `
    <div class="booksheet__backdrop" data-close></div>
    <form class="booksheet__panel bk">
      <span class="booksheet__grip" aria-hidden="true"></span>
      <header class="bk-head">
        <div>
          <h2 id="booksheet-title">Réserver</h2>
          <p>${esc(hotel.name)} · ${esc(hotel.city ?? 'Béjaïa')}</p>
        </div>
        <button class="bk-close" type="button" data-close aria-label="Fermer">${ICONS.close}</button>
      </header>

      <div class="bk-body">
        <div class="bk-dates">
          <label class="bk-date">
            <span>Arrivée</span><b data-show="in"></b>
            <input type="date" name="in" required min="${iso(today)}" value="${iso(today)}">
          </label>
          <span class="bk-nights" aria-live="polite"></span>
          <label class="bk-date bk-date--out">
            <span>Départ</span><b data-show="out"></b>
            <input type="date" name="out" required min="${iso(tomorrow)}" value="${iso(tomorrow)}">
          </label>
        </div>

        <h3 class="bk-label">Voyageurs</h3>
        <div class="bk-card">
          ${stepper('adults', 'Adultes', '13 ans et plus', 1, 8, 2)}
          ${stepper('kids', 'Enfants', 'De 2 à 12 ans', 0, 6, 0)}
        </div>

        <h3 class="bk-label">Chambre</h3>
        <div class="bk-rooms" role="radiogroup" aria-label="Chambre">
          ${rooms
            .map(
              (r, i) => `
            <label class="bk-room">
              <input type="radio" name="room" value="${esc(r.id)}"${i === 0 ? ' checked' : ''}>
              <span class="bk-room__img"><img data-src="${esc(thumb(r))}" alt="" decoding="async"></span>
              <span class="bk-room__name">${esc(r.name.replace(/^Chambre /, ''))}</span>
              <span class="bk-room__meta">${r.guests ? `${r.guests} pers. max` : ''}</span>
              <span class="bk-room__price">${r.priceLow ? `${price(r.priceLow)}<small> / nuit</small>` : 'Sur demande'}</span>
            </label>`
            )
            .join('')}
        </div>
        <p class="bk-warn" hidden></p>

        <h3 class="bk-label">Vos coordonnées</h3>
        <div class="bk-card bk-fields">
          <label class="bk-field"><span>Nom et prénom</span>
            <input name="name" type="text" autocomplete="name" required maxlength="80" placeholder="Ex. Karim Benali"></label>
          <label class="bk-field"><span>Téléphone</span>
            <input name="phone" type="tel" autocomplete="tel" inputmode="tel" required pattern="[0-9+ \\(\\)\\.\\-]{8,20}" placeholder="Ex. 0555 12 34 56"></label>
          <label class="bk-field"><span>E-mail</span>
            <input name="email" type="email" autocomplete="email" inputmode="email" autocapitalize="off" spellcheck="false" required maxlength="120" placeholder="Ex. karim.benali@gmail.com" list="bk-mails"></label>
          <datalist id="bk-mails"></datalist>
          <div class="bk-domains" role="group" aria-label="Choisir la fin de l’adresse">
            ${DOMAINS.map((dm) => `<button type="button" data-domain="${dm}">@${dm}</button>`).join('')}
          </div>
          <p class="bk-mailfix" hidden></p>
          <label class="bk-field"><span>Message <small>(facultatif)</small></span>
            <textarea name="note" rows="2" maxlength="600" placeholder="Heure d’arrivée, lit bébé, demande particulière…"></textarea></label>
          <input class="bk-hp" name="website" type="text" tabindex="-1" autocomplete="off" aria-hidden="true">
        </div>
        <p class="bk-error" role="alert" hidden></p>
      </div>

      <footer class="bk-foot">
        <div class="bk-total" aria-live="polite"></div>
        <button class="bk-send" type="submit">${ICONS.mail}<span>Réserver par e-mail</span></button>
      </footer>
      <p class="bk-note">Votre messagerie s’ouvre avec le message prêt : il ne reste qu’à appuyer sur Envoyer · aucun paiement en ligne${hotel.pricesToConfirm ? ' · tarifs indicatifs' : ''}</p>

      <div class="bk-done" hidden>
        <span class="bk-done__icon" aria-hidden="true">${ICONS.mail}</span>
        <h3>Votre e-mail est prêt</h3>
        <p class="bk-done__text"></p>
        <div class="bk-apps"></div>
        <details class="bk-preview"><summary>Voir le message préparé</summary><pre></pre></details>
        <p class="bk-hint">Rien ne s’ouvre ? Choisissez une autre messagerie ci-dessus, ou copiez le message.</p>
        <button class="bk-copy" type="button">Copier le message</button>
        <p class="bk-links"><button class="bk-back" type="button">← Modifier la demande</button><button class="bk-back" type="button" data-close>Fermer</button></p>
      </div>
    </form>`;
  document.body.appendChild(sheet);
  const form = sheet.querySelector('form');
  const total = sheet.querySelector('.bk-total');
  const nightsEl = sheet.querySelector('.bk-nights');
  const warn = sheet.querySelector('.bk-warn');
  const shortDate = (v) => {
    const t = new Date(v + 'T12:00').toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' });
    return t.charAt(0).toUpperCase() + t.slice(1); // « Jeu. 10 déc. »
  };
  // un toucher n'importe où sur la date ouvre le calendrier
  sheet.querySelectorAll('.bk-date').forEach((l) =>
    l.addEventListener('click', () => {
      try { l.querySelector('input').showPicker(); } catch {}
    })
  );

  const nights = () => Math.max(0, Math.round((new Date(form.out.value) - new Date(form.in.value)) / 864e5));
  function refresh() {
    // date d'arrivée effacée (bouton « Effacer » de l'iPhone) : on remet aujourd'hui
    if (!form.in.value) form.in.value = iso(new Date());
    if (form.out.value <= form.in.value) {
      const d = new Date(form.in.value + 'T12:00');
      d.setDate(d.getDate() + 1);
      form.out.value = iso(d);
    }
    form.out.min = iso(new Date(new Date(form.in.value + 'T12:00').getTime() + 864e5));
    const r = rooms.find((x) => x.id === form.elements.room?.value);
    const n = nights();
    sheet.querySelector('[data-show="in"]').textContent = shortDate(form.in.value);
    sheet.querySelector('[data-show="out"]').textContent = shortDate(form.out.value);
    nightsEl.textContent = `${n} nuit${n > 1 ? 's' : ''}`;
    total.innerHTML = r?.priceLow && n
      ? `<strong>${price(r.priceLow * n)}</strong><span>${n} nuit${n > 1 ? 's' : ''} · estimation</span>`
      : '';
    // boutons − / + grisés aux limites
    form.querySelectorAll('[data-step]').forEach((b) => {
      const i = form[b.dataset.for];
      b.disabled = +b.dataset.step < 0 ? +i.value <= +i.min : +i.value >= +i.max;
    });
    const people = +form.adults.value + +form.kids.value;
    // la barre du bas affiche les dates et les personnes choisies
    const tiny = (v) => new Date(v + 'T12:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
    bar.querySelector('.bookbar__dates').textContent = `${tiny(form.in.value)} → ${tiny(form.out.value)} · ${people} pers.`;
    warn.hidden = !(r?.guests && people > r.guests);
    if (!warn.hidden) warn.textContent = `La ${r.name.replace(/^Chambre /, 'chambre ')} accueille ${r.guests} personne${r.guests > 1 ? 's' : ''} au maximum.`;
  }
  form.addEventListener('input', refresh);
  form.addEventListener('change', refresh); // certains téléphones n'envoient que « change » pour les dates
  refresh();
  form.addEventListener('click', (e) => {
    const b = e.target.closest('[data-step]');
    if (!b) return;
    const input = form[b.dataset.for];
    input.value = Math.min(+input.max, Math.max(+input.min, +input.value + +b.dataset.step));
    refresh();
  });
  /* ---------- E-mail : fins d'adresse en un toucher + correction des fautes ---------- */
  const mail = form.email;
  const list = sheet.querySelector('#bk-mails');
  const fix = sheet.querySelector('.bk-mailfix');
  const local = () => mail.value.split('@')[0].trim();
  function checkMail() {
    const [user, dom = ''] = mail.value.trim().toLowerCase().split('@');
    // suggestions pendant la frappe : karim@ → karim@gmail.com, karim@hotmail.com…
    list.innerHTML = user ? DOMAINS.filter((d) => d.startsWith(dom)).map((d) => `<option value="${esc(user)}@${d}">`).join('') : '';
    sheet.querySelectorAll('[data-domain]').forEach((b) => b.classList.toggle('is-on', dom === b.dataset.domain));
    const good = TYPOS[dom];
    fix.hidden = !good;
    if (good) fix.innerHTML = `Vouliez-vous dire <button type="button" data-fix="${esc(user)}@${good}">${esc(user)}@${good}</button> ?`;
  }
  mail.addEventListener('input', checkMail);
  sheet.querySelector('.bk-domains').addEventListener('click', (e) => {
    const b = e.target.closest('[data-domain]');
    if (!b) return;
    mail.value = `${local()}@${b.dataset.domain}`;
    checkMail();
    mail.focus({ preventScroll: true });
    // rien avant le @ : le curseur se place au début pour taper le nom
    if (!local()) {
      // un champ « email » ne permet pas de placer le curseur : on passe un instant en texte
      mail.type = 'text';
      mail.setSelectionRange(0, 0);
      mail.addEventListener('blur', () => (mail.type = 'email'), { once: true });
    }
  });
  fix.addEventListener('click', (e) => {
    const b = e.target.closest('[data-fix]');
    if (!b) return;
    mail.value = b.dataset.fix;
    checkMail();
  });

  /* ---------- Envoi : le client envoie l'e-mail depuis SA messagerie ---------- */
  const errorEl = sheet.querySelector('.bk-error');
  const done = sheet.querySelector('.bk-done');
  const summary = () => {
    const r = rooms.find((x) => x.id === form.elements.room?.value);
    const n = nights();
    return {
      room: r?.name ?? '',
      arrival: frDate(form.in.value),
      departure: frDate(form.out.value),
      arrivalISO: form.in.value,
      departureISO: form.out.value,
      nights: n,
      adults: +form.adults.value,
      kids: +form.kids.value,
      estimate: r?.priceLow && n ? price(r.priceLow * n) : '',
      name: form.elements.name.value.trim(),
      phone: form.phone.value.trim(),
      email: form.email.value.trim(),
      note: form.note.value.trim(),
      website: form.website.value, // piège à robots (doit rester vide)
    };
  };
  /* Le message que le client envoie à l'hôtel (écrit à sa place, à la 1re personne) */
  const longDate = (iso) => {
    const t = new Date(iso + 'T12:00').toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    return t.charAt(0).toUpperCase() + t.slice(1); // « Jeudi 17 décembre 2026 »
  };
  const plural = (n, w) => `${n} ${w}${n > 1 ? 's' : ''}`;
  const asText = (d) =>
    `Bonjour,\n\n` +
    `Je souhaite réserver une chambre à l’${hotel.name} :\n\n` +
    `• Chambre : ${d.room}\n` +
    `• Arrivée : ${longDate(d.arrivalISO)}\n` +
    `• Départ : ${longDate(d.departureISO)} (${plural(d.nights, 'nuit')})\n` +
    `• Personnes : ${plural(d.adults, 'adulte')}${d.kids ? ` et ${plural(d.kids, 'enfant')}` : ''}\n` +
    (d.estimate ? `• Prix indiqué sur le site : ${d.estimate} pour ${plural(d.nights, 'nuit')}\n` : '') +
    `\nMes coordonnées :\n` +
    `• Nom : ${d.name}\n` +
    `• Téléphone : ${d.phone}\n` +
    `• E-mail : ${d.email}\n` +
    (d.note ? `\nPrécision : ${d.note}\n` : '') +
    `\nMerci de me confirmer la disponibilité et le prix.\n\n` +
    `Cordialement,\n${d.name}`;

  const TO = hotel.contact.bookingEmails.join(',');
  const enc = encodeURIComponent;
  const isIOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const touch = matchMedia('(pointer: coarse)').matches;
  /* Messageries : lien qui ouvre un nouvel e-mail déjà rempli (destinataires, objet, texte) */
  const APPS = {
    gmail: { name: 'Gmail', test: /@(gmail|googlemail)\.com$/i,
      url: (su, body) => !touch
        ? `https://mail.google.com/mail/?view=cm&fs=1&to=${enc(TO)}&su=${enc(su)}&body=${enc(body)}` // ordinateur : Gmail web
        : isIOS
          ? `googlegmail:///co?to=${enc(TO)}&subject=${enc(su)}&body=${enc(body)}` // application Gmail de l'iPhone
          : `mailto:${TO}?subject=${enc(su)}&body=${enc(body)}` }, // Android : ouvre l'application Gmail
    outlook: { name: 'Outlook / Hotmail', test: /@(hotmail|outlook|live|msn)\.[a-z.]+$/i,
      url: (su, body) => `https://outlook.live.com/mail/0/deeplink/compose?to=${enc(TO)}&subject=${enc(su)}&body=${enc(body)}` },
    yahoo: { name: 'Yahoo Mail', test: /@(yahoo|ymail)\.[a-z.]+$/i,
      url: (su, body) => `https://compose.mail.yahoo.com/?to=${enc(TO)}&subject=${enc(su)}&body=${enc(body)}` },
    ...(touch ? { gmailweb: { name: 'Gmail dans le navigateur', test: /.^/,
      url: (su, body) => `https://mail.google.com/mail/?view=cm&fs=1&to=${enc(TO)}&su=${enc(su)}&body=${enc(body)}` } } : {}),
    mail: { name: touch ? 'Application Mail du téléphone' : 'Application Mail de l’ordinateur', test: /.^/,
      url: (su, body) => `mailto:${TO}?subject=${enc(su)}&body=${enc(body)}` },
  };
  const appsEl = done.querySelector('.bk-apps');
  let message = '';

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    errorEl.hidden = true;
    form.email.type = 'email'; // contrôle d'adresse toujours actif
    form.email.value = form.email.value.trim();
    if (!form.reportValidity()) return;
    if (form.website.value) return; // robot
    const d = summary();
    const subject = `Demande de réservation — ${d.name} — ${d.arrival} (${plural(d.nights, 'nuit')})`;
    message = asText(d);
    // la messagerie du client d'abord, puis les autres
    const mine = Object.keys(APPS).find((k) => APPS[k].test.test(d.email)) ?? 'mail';
    const order = [mine, ...Object.keys(APPS).filter((k) => k !== mine)];
    appsEl.innerHTML = order
      .map((k, i) => `<a class="bk-app${i === 0 ? ' bk-app--main' : ''}" href="${esc(APPS[k].url(subject, message))}"${k === 'mail' || APPS[k].url('', '').startsWith('googlegmail') ? '' : ' target="_blank" rel="noopener"'}>${i === 0 ? `Ouvrir ${APPS[k].name}` : APPS[k].name}</a>`)
      .join('');
    done.querySelector('.bk-done__text').innerHTML =
      `Le message est adressé à <b>${hotel.contact.bookingEmails.map(esc).join('</b> et <b>')}</b> en même temps. ` +
      `Appuyez sur <b>Envoyer</b> dans votre messagerie : la réception vous répond à <b>${esc(d.email)}</b> ou au ${esc(d.phone)}.`;
    done.querySelector('.bk-preview pre').textContent = `À : ${TO.replace(',', ', ')}\nObjet : ${subject}\n\n${message}`;
    done.hidden = false;
    form.classList.add('is-done');
    // ouverture immédiate de la bonne messagerie (dans le geste du client : pas de blocage)
    const main = appsEl.querySelector('.bk-app--main');
    if (main.target) window.open(main.href, '_blank', 'noopener');
    else location.href = main.href;
  });
  done.querySelector('.bk-copy').addEventListener('click', async (e) => {
    const b = e.currentTarget;
    try {
      await navigator.clipboard.writeText(`À : ${TO.replace(',', ', ')}\n\n${message}`);
      b.textContent = 'Message copié ✓';
    } catch {
      b.textContent = 'Copie impossible';
    }
    setTimeout(() => (b.textContent = 'Copier le message'), 2500);
  });
  done.querySelector('.bk-back:not([data-close])').addEventListener('click', () => {
    done.hidden = true;
    form.classList.remove('is-done');
  });

  let lastFocus = null;
  function open(roomId) {
    lastFocus = document.activeElement;
    if (roomId) form.room.value = roomId;
    // vignettes chargées seulement à la première ouverture (photos d'origine, lourdes)
    sheet.querySelectorAll('img[data-src]').forEach((img) => {
      img.src = img.dataset.src;
      img.removeAttribute('data-src');
    });
    form.classList.remove('is-done');
    done.hidden = true;
    errorEl.hidden = true;
    refresh();
    clearTimeout(hideTimer); // fermé puis rouvert très vite : on garde le volet ouvert
    sheet.hidden = false;
    document.documentElement.classList.add('is-locked');
    requestAnimationFrame(() => {
      sheet.classList.add('is-open');
      // la chambre choisie est visible dans la liste
      const list = sheet.querySelector('.bk-rooms');
      const card = list.querySelector('input:checked')?.closest('.bk-room');
      if (card) list.scrollLeft = card.offsetLeft - list.offsetLeft - 20;
    });
    sheet.querySelector('.bk-close').focus({ preventScroll: true });
  }
  let hideTimer = 0;
  function close() {
    sheet.classList.remove('is-open');
    if (document.getElementById('room')?.hidden !== false) document.documentElement.classList.remove('is-locked');
    clearTimeout(hideTimer);
    hideTimer = setTimeout(() => (sheet.hidden = true), 350);
    lastFocus?.focus?.({ preventScroll: true });
  }
  sheet.addEventListener('click', (e) => e.target.closest('[data-close]') && close());
  addEventListener('keydown', (e) => e.key === 'Escape' && !sheet.hidden && close());
  // tout bouton [data-book] (ou [data-book="id-chambre"]) ouvre le volet
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-book]');
    if (!t) return;
    e.preventDefault();
    e.stopPropagation();
    if (sheet.contains(t)) return;
    open(t.dataset.book || undefined);
  }, true); // phase de capture : passe avant l'ouverture des fiches chambres

  /* La barre n'apparaît qu'après l'accueil (elle ne cache pas la vidéo) */
  const intro = document.getElementById('intro');
  // visible tout de suite, aussi sur l'accueil (comme les grands sites d'hôtels)
  if (intro) bar.classList.add('is-visible');

  return { open, close };
}
