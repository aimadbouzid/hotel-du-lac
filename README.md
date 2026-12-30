# Hôtel du Lac — site vitrine immersif

Site vitrine en une page : vue aérienne 3D de l'hôtel au bord du lac → vol de caméra jusqu'à la réception → chambres (galerie multi-angles, m², prix, inclus / non inclus), restaurant, cafétéria, salle des fêtes, vidéos YouTube, contact.

📄 Documents de cadrage : [`docs/01-CAHIER-DES-CHARGES.md`](docs/01-CAHIER-DES-CHARGES.md) · [`docs/02-ARCHITECTURE.md`](docs/02-ARCHITECTURE.md) · [`docs/03-PLAN.md`](docs/03-PLAN.md)

## Lancer le site

```bash
npm install      # une seule fois
npm run dev      # http://localhost:5173
npm run build    # version en ligne dans dist/
```

## Modifier le contenu (sans toucher au code)

Tout se trouve dans **`src/data/hotel.js`** :

| Je veux… | Où |
|----------|----|
| Changer un prix de chambre | `rooms` → `priceLow` / `priceHigh` |
| Changer les services / tarifs de la réception | `spaces` → `reception` → `prices` |
| Ajouter une chambre | copier un bloc dans `rooms`, changer `id`, créer `public/photos/chambres/<id>/` |
| Ajouter une vidéo YouTube | `videos` → coller le lien dans `youtube: '…'` |
| Changer le téléphone / WhatsApp / e-mail | `hotel.contact` |
| Afficher la carte Google Maps | `hotel.contact.mapQuery` (ex. « Hôtel du Lac, Tlemcen ») |
| Changer la devise | `hotel.currency` |

## Ajouter les photos

Voir [`public/photos/LISEZMOI.md`](public/photos/LISEZMOI.md). Il suffit de déposer `1.jpg`, `2.jpg`… dans le bon dossier : la photo remplace automatiquement la vignette d'attente.

## Mise en ligne

`npm run build`, puis envoyer le dossier `dist/` sur Netlify (glisser-déposer sur app.netlify.com/drop), Vercel ou Firebase Hosting.
