/* =====================================================================
   HÔTEL DU LAC — BÉJAÏA — CONTENU DU SITE
   ---------------------------------------------------------------------
   Le contenu (textes, prix, chambres, photos, horaires, contact…) est
   dans  src/content/*.json  et se modifie depuis l'espace d'administration
   (adresse-du-site/admin/). Ce fichier ne fait que le mettre en forme
   pour le site : inutile d'y toucher pour changer un texte ou un prix.
   Seuls les réglages techniques de la vidéo d'accueil restent ici.
   ===================================================================== */

import tracks from './tracks.json';
import G from '../content/general.json';
import A from '../content/accueil.json';
import E from '../content/espaces.json';
import C from '../content/chambres.json';
import GAL from '../content/galerie.json';
import S from '../content/situation.json';
import V from '../content/videos.json';
import EQ from '../content/equipements.json';
import F from '../content/faq.json';

const list = (a) => (Array.isArray(a) ? a.filter((x) => x != null && x !== '') : []);
const num = (v) => (v === '' || v == null || Number.isNaN(+v) ? null : +v);
/* Chemin d'une image : l'admin peut écrire « /photos/… » ; le site
   fonctionne aussi dans un sous-dossier, donc chemin relatif. */
const src = (s) => (/^https?:/.test(s ?? '') ? s : String(s ?? '').replace(/^\/+/, '').replace(/^public\//, ''));
const txt = (v) => String(v ?? '').trim();
/* identifiants uniques et sûrs pour les adresses (#chambre-xxx, #piscine…) */
const slug = (t) =>
  String(t ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const uniqueIds = (items, idOf, fallback, reserved = []) => {
  const seen = new Set(reserved);
  return items.map((it, i) => {
    let id = idOf(it) || `${fallback}-${i + 1}`;
    while (seen.has(id)) id += '-2';
    seen.add(id);
    return id;
  });
};
const lieu = (id, def) => list(A.lieux).find((l) => l.id === id)?.label || def;

/* Photo : { src, legende, credit? } → format utilisé par le site.
   Une photo Unsplash (illustration) reçoit plusieurs tailles et son crédit. */
const U = 'https://images.unsplash.com/photo-';
const photo = (p) => {
  const angle = p.legende || '';
  const s = src(p.src);
  if (s.startsWith(U)) {
    const base = s.split('?')[0];
    return {
      src: `${base}?auto=format&fit=crop&w=1600&q=80`,
      srcset: [800, 1200, 1600].map((w) => `${base}?auto=format&fit=crop&w=${w}&q=80 ${w}w`).join(', '),
      angle,
      alt: `${angle} — photo d’illustration`,
      credit: p.credit || 'Unsplash',
      stock: true,
    };
  }
  return { src: s, angle, alt: `${angle} — Hôtel du Lac, Béjaïa` };
};
const photos = (a) => list(a).filter((p) => p.src).map(photo);
const pairs = (a) => list(a).map((x) => ({ label: x.libelle, value: x.valeur }));

export const hotel = {
  name: G.nom,
  logo: ['logo/logo-dark.png'], // site en clair : logo à traits noirs (logo.png = version blanche)
  hero: {
    mode: 'video',
    // Qualité d'origine : résolution native, 60 i/s, vitesse réelle.
    // HEVC (comme l'original) si le navigateur sait le lire, sinon H.264.
    // « light » ne sert qu'en connexion lente / mode économie de données.
    landscape: {
      sources: [
        { src: 'video/hero-16x9-hevc.mp4', type: 'video/mp4; codecs="hvc1"' },
        { src: 'video/hero-16x9.mp4', type: 'video/mp4' },
      ],
      light: 'video/hero-16x9-light.mp4',
      poster: 'video/hero-16x9.jpg',
      // Sur ordinateur (écran large) : photo du hall en pleine résolution
      // (5720 × 3216, fichier d'origine), au lieu de la vidéo verticale
      // recadrée qui serait agrandie et floue sur un grand écran.
      photo: A.photoOrdinateur?.src ? { src: src(A.photoOrdinateur.src), alt: A.photoOrdinateur.legende || 'Hôtel du Lac, Béjaïa' } : null,
    },
    portrait: {
      sources: [
        { src: 'video/hero-9x16-hevc.mp4', type: 'video/mp4; codecs="hvc1"' },
        { src: 'video/hero-9x16.mp4', type: 'video/mp4' },
      ],
      light: 'video/hero-9x16-light.mp4',
      poster: 'video/hero-9x16.jpg',
    },
    caption: 'Vue aérienne réelle · Lac Mézaïa, Béjaïa',
    // Boucle aller-retour : la vidéo avance pendant « length » secondes,
    // puis repart à l'envers (aucune coupure).
    loop: { mode: 'pingpong', length: 7.6 },
    // Trajectoires RÉELLES des lieux, calculées image par image dans la vidéo
    // (node scripts/track-places.mjs → src/data/tracks.json)
    tracks,
    // Lieux signalés sur la vidéo (« line » = hauteur du trait, en px)
    places: [
      { id: 'gouraya', label: lieu('gouraya', 'Gouraya'), line: 40 },
      { id: 'lac', label: lieu('lac', 'Lac Mézaïa'), line: 34 },
    ],
    hotelLabel: lieu('hotel', 'Hôtel du Lac'),
    // Taille de l'hôtel dans l'image (largeur, hauteur, 0–1) pour le relief 3D
    hotelSize: { landscape: [0.11, 0.19], portrait: [0.11, 0.06] },
    // Cadre horizontal découpé dans l'image verticale : [haut, hauteur] (0–1)
    crop: { landscape: [1250 / 3840, 1215 / 3840] },
  },
  stars: num(G.etoiles) ?? 3,
  tagline: G.slogan,
  city: G.ville,
  currency: G.devise || 'DA',
  roomsCount: num(G.nombreChambres),
  // true : un petit libellé « Tarifs indicatifs » s'affiche près des prix
  pricesToConfirm: !!G.tarifsIndicatifs,
  // pas de note saisie → rien n'est affiché
  rating: txt(G.note?.valeur) && !Number.isNaN(parseFloat(txt(G.note.valeur).replace(',', '.')))
    ? { score: txt(G.note.valeur), max: num(G.note?.max) || 5, count: num(G.note?.avis) ?? 0, source: G.note?.source || 'Google' }
    : null,
  contact: {
    phone: G.contact.telephone,
    // WhatsApp : chiffres uniquement, format international (ex. 213555123456)
    whatsapp: String(G.contact.whatsapp ?? '').replace(/\D/g, ''),
    email: G.contact.email,
    // Chaque demande de réservation est adressée à toutes ces adresses à la fois
    bookingEmails: (() => { const l = list(G.contact.emailsReservation).map(txt).filter(Boolean); return l.length ? l : [txt(G.contact.email)].filter(Boolean); })(),
    address: G.contact.adresse,
    mapQuery: G.contact.rechercheCarte || G.contact.adresse,
    socials: list(G.contact.reseaux).map((r) => ({ label: r.nom, url: r.lien || '#' })),
  },
};

/* Vues de l'accueil qui défilent (téléphone) */
export const heroSlides = list(A.vues).map((v) => ({
  eyebrow: v.petitTexte || '',
  title: [v.titre1 || '', v.titre2 || ''],
  cta: v.bouton || 'Découvrir',
  target: v.section || 'reception',
  ms: Math.max(3, num(v.duree) ?? 6) * 1000,
  photo: v.photo ? { src: src(v.photo), alt: `${v.titre1 || ''} ${v.titre2 || ''}`.trim() } : null,
}));

/* ESPACES */
const RESERVED = ['accueil', 'top', 'intro', 'chambres', 'infos', 'videos', 'situation', 'contact', 'room', 'sections'];
const SP = list(E.espaces).filter((s) => s.visible !== false && txt(s.titre));
const SP_IDS = uniqueIds(SP, (s) => slug(s.id) || slug(s.titre), 'espace', RESERVED);
export const spaces = SP.map((s, i) => ({
  id: SP_IDS[i],
  title: s.titre,
  ...(s.menu ? { short: s.menu } : {}),
  hue: 210,
  intro: s.intro,
  highlights: list(s.pointsForts),
  photos: photos(s.photos),
  ...(list(s.capacites).length ? { facts: pairs(s.capacites) } : {}),
  hours: pairs(s.horaires),
  pricesTitle: s.titrePrix || 'Tarifs',
  prices: list(s.prix).map((p) => ({
    label: p.libelle,
    price: num(p.prix),
    unit: p.unite || '',
    ...(p.precision ? { note: p.precision } : {}),
    ...(p.aPartirDe ? { from: true } : {}),
  })),
  ...(list(s.inclus).length ? { included: list(s.inclus) } : {}),
  ...(list(s.remarques).length ? { notes: list(s.remarques) } : {}),
  cta: s.bouton?.texte
    ? s.bouton.action === 'appeler'
      ? { label: s.bouton.texte, type: 'phone' }
      : { label: s.bouton.texte, type: 'whatsapp', message: s.bouton.message || '' }
    : null,
}));

/* CHAMBRES */
const HUES = [210, 30, 175, 42, 340, 280];
const RM = list(C.chambres).filter((r) => txt(r.nom));
const RM_IDS = uniqueIds(RM, (r) => slug(r.id) || slug(r.nom), 'chambre');
export const rooms = RM.map((r, i) => ({
  id: RM_IDS[i],
  guests: num(r.personnesMax) ?? 2,
  name: r.nom,
  tagline: r.accroche,
  surface: num(r.surface) || null,
  ...(r.surfaceTexte ? { surfaceLabel: r.surfaceTexte } : {}),
  capacity: r.capacite,
  bed: r.literie,
  view: r.vue,
  floor: r.etage,
  priceLow: num(r.prix),
  ...(num(r.prixHauteSaison) ? { priceHigh: num(r.prixHauteSaison) } : {}),
  breakfastIncluded: !!r.petitDejeunerInclus,
  hue: HUES[i % HUES.length],
  photos: photos(r.photos),
  included: list(r.equipements),
  notIncluded: list(r.nonInclus),
}));

/* Photos de l'hôtel et des services */
export const gallery = photos(GAL.photos);

/* SITUATION */
export const location = {
  title: S.titre,
  photo: S.photo?.src ? { src: src(S.photo.src), alt: S.photo?.legende || '' } : null,
  photoCaption: S.photo?.legende || '',
  intro: S.intro,
  figures: list(S.chiffres).map((f) => ({ value: f.valeur, label: f.libelle })),
  nearby: list(S.aProximite).map((n) => ({ place: n.lieu, distance: n.distance })),
};

/* EXTÉRIEUR */
export const exterior = {
  photos: [
    { src: 'photos/exterieur/1.jpg', angle: 'Béjaïa et le mont Gouraya', alt: 'Béjaïa et le mont Gouraya — Hôtel du Lac, Béjaïa' },
  ],
};

/* VIDÉOS : fichier hébergé sur le site, sinon lien YouTube */
export const videos = list(V.videos).filter((v) => txt(v.fichier) || txt(v.youtube)).map((v) =>
  v.fichier
    ? { src: src(v.fichier), poster: v.image ? src(v.image) : '', title: v.titre, duration: v.duree || '' }
    : { youtube: v.youtube || '', title: v.titre, duration: v.duree || '' }
);

/* ÉQUIPEMENTS (icônes) */
export const amenities = list(EQ.equipements).map((a) => ({ icon: a.icone, label: a.libelle }));

/* QUESTIONS FRÉQUENTES */
export const faq = list(F.questions).map((x) => ({ q: x.question, a: x.reponse }));
