# Plan de réalisation — Site « Hôtel du Lac »

## Phases

```mermaid
gantt
    title Planning indicatif
    dateFormat  YYYY-MM-DD
    axisFormat  %d/%m
    section Cadrage
    Cahier des charges & architecture     :done,    c1, 2026-12-01, 1d
    Validation client + collecte infos    :active,  c2, 2026-12-02, 5d
    section Production
    Prototype immersif (3D + structure)   :done,    p1, 2026-12-01, 2d
    Shooting photo & vidéo (hôtel)        :         p2, 2026-12-03, 7d
    Intégration photos, prix, vidéos      :         p3, after p2, 3d
    section Finition
    SEO, performance, accessibilité       :         f1, after p3, 2d
    Recette avec le client                :         f2, after f1, 2d
    Mise en ligne + nom de domaine        :milestone, f3, after f2, 1d
```

## Détail

| # | Étape | Qui | Résultat |
|---|-------|-----|----------|
| 1 | Cahier des charges, architecture, schémas | Développeur | `docs/` ✅ |
| 2 | Prototype : scène 3D, transition, tous les espaces, fiches chambres, vidéos, contact (avec contenu d'exemple) | Développeur | Site fonctionnel à montrer au client ✅ |
| 3 | Présentation du prototype + validation du cahier des charges | Développeur + Hôtel | Liste des corrections, réponses aux **[À CONFIRMER]** |
| 4 | Shooting photo (liste des angles §8.1 du cahier des charges) + vidéos YouTube | Hôtel / photographe | Photos HD + liens YouTube |
| 5 | Remplir `src/data/hotel.js` (vrais prix, chambres, horaires) et déposer les photos dans `public/photos/` | Développeur | Site avec le contenu réel |
| 6 | Optimisation des photos (WebP, tailles), SEO, aperçu WhatsApp/Facebook | Développeur | Lighthouse ≥ 85 / 90 |
| 7 | Recette sur iPhone, Android, ordinateur | Les deux | Grille §10 du cahier des charges validée |
| 8 | Mise en ligne (Netlify / Vercel / Firebase) + nom de domaine | Développeur | Site en ligne en HTTPS |

## Commandes utiles

```bash
npm install        # une seule fois
npm run dev        # développement : http://localhost:5173
npm run build      # version finale dans dist/
npm run preview    # tester la version finale
```
