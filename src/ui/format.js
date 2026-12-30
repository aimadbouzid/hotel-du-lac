import { hotel } from '../data/hotel.js';

const nf = new Intl.NumberFormat('fr-FR');

/** 7500 → « 7 500 DA » ; 0 → « Gratuit » ; null → « Sur demande » */
export const price = (n) =>
  n == null ? 'Sur demande' : n === 0 ? 'Gratuit' : `${nf.format(n)} ${hotel.currency}`;

/** Vrai seulement si un vrai numéro WhatsApp est renseigné */
export const hasWhatsApp = /^\d{11,15}$/.test(hotel.contact.whatsapp ?? '') && !/^\d{3}0{6,}$/.test(hotel.contact.whatsapp);

/** E-mail prérempli, envoyé aux adresses de réservation */
export const mailLink = (message = '', subject = `Demande — ${hotel.name}`) =>
  `mailto:${hotel.contact.bookingEmails.join(',')}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`;

/** Lien « écrire à l'hôtel » : WhatsApp s'il existe, sinon e-mail */
export const waLink = (message = `Bonjour, je souhaite des informations sur l’${hotel.name}.`) =>
  hasWhatsApp ? `https://wa.me/${hotel.contact.whatsapp}?text=${encodeURIComponent(message)}` : mailLink(message);

/** Attributs du lien (WhatsApp s'ouvre dans un nouvel onglet, pas l'e-mail) */
export const waAttrs = () => (hasWhatsApp ? ' target="_blank" rel="noopener"' : '');

export const telLink = () => `tel:${String(hotel.contact.phone ?? '').replace(/[^\d+]/g, '')}`;

export const esc = (s = '') =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

export const ICONS = {
  check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.2 4.2L19 7"/></svg>',
  cross: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  arrow: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  left: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',
  right: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>',
  close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z"/></svg>',
  phone: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.6 3.5h3l1.5 4-2 1.3a11 11 0 0 0 6.1 6.1l1.3-2 4 1.5v3a2 2 0 0 1-2.2 2A17 17 0 0 1 4.6 5.7a2 2 0 0 1 2-2.2z"/></svg>',
  whatsapp:
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1.2-4.2A8.2 8.2 0 1 1 8.4 19z"/><path d="M9 8.6c.2 2.9 2.6 5.5 5.6 6l1.2-1.3-1.8-1-1 .8a5 5 0 0 1-2.6-2.6l.8-1-1-1.8z"/></svg>',
  mail: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5.5" width="17" height="13" rx="2"/><path d="M4 7l8 6 8-6"/></svg>',
  pin: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.4"/></svg>',
  surface: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="1"/><path d="M4 9h5V4M20 15h-5v5"/></svg>',
  people: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3"/><path d="M3.5 19a5.5 5.5 0 0 1 11 0M16 5.5a3 3 0 0 1 0 5.6M17.5 14a5 5 0 0 1 3 5"/></svg>',
  bed: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 18v-8M3 14h18v4M21 14v-2a3 3 0 0 0-3-3h-7v5"/><circle cx="7" cy="11.5" r="1.7"/></svg>',
  view: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 12s3.5-6.5 9.5-6.5S21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/></svg>',
  stairs: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 20h5v-4h4v-4h4V8h5"/></svg>',
};

/** Icône du moyen de contact écrit (WhatsApp ou e-mail) */
export const msgIcon = () => (hasWhatsApp ? ICONS.whatsapp : ICONS.mail);

/** Prix le plus bas parmi les chambres qui ont un prix (null s'il n'y en a aucun) */
export const minRoomPrice = (rooms) => {
  const p = rooms.map((r) => r.priceLow).filter((n) => n > 0);
  return p.length ? Math.min(...p) : null;
};
