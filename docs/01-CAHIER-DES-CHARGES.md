# Cahier des charges — Site vitrine « Hôtel du Lac »

> Version 1.0 — 1er décembre 2026
> Statut : à valider avec le client (les points marqués **[À CONFIRMER]** attendent une réponse de l'hôtel).

---

## 1. Contexte

L'Hôtel du Lac souhaite un **site vitrine moderne et immersif** qui montre l'ensemble de l'établissement : vue extérieure, réception, chambres, cafétéria, restaurant, salle des fêtes.
Le site ne vend pas en ligne (pas de paiement). Il doit **donner envie**, **informer clairement (prix, surfaces, équipements)** et **pousser au contact** (téléphone, WhatsApp, e-mail).

### 1.1 Ce que l'on sait de l'hôtel (recherche publique, déc. 2026)

| Élément | Information relevée | Fiabilité |
|---------|--------------------|-----------|
| Adresse | Rue Hassiba Ben Bouali, Amriw, **face au lac Mézaïa**, Béjaïa (certaines fiches indiquent « Route de la Briqueterie ») | **[À CONFIRMER]** |
| Classement | 3 étoiles | Une seule source |
| Taille | **124 chambres** climatisées | 3 sources concordantes |
| Catégories & prix (Petit Futé) | Single 7 300 DA · Double 8 300 DA · Triple 9 300 DA · Suite 12 500 DA · Appartement 15 500 DA, petit-déjeuner inclus | Date inconnue → **[À CONFIRMER]** |
| Appartement | Plus de 100 m² | DarBooking |
| Espaces | Restaurant (dit « gastronomique »), **cafétéria**, **salle polyvalente** (mariages, fiançailles, anniversaires), **salle de conférence** | Plusieurs sources |
| Services | Réception 24 h/24, Wi-Fi gratuit, parking privé gratuit, blanchisserie, ménage quotidien, coffre-fort | Plusieurs sources |
| Horaires | Arrivée 14 h, départ 12 h, petit-déjeuner 6 h 30 – 10 h 30 | Concordant |
| Règles | Animaux non admis | ZenHotels |
| Avis | **Google 4,3/5 (474 avis)**. Points forts : propreté, petit-déjeuner, emplacement central et calme, vue sur le lac. Points faibles cités : isolation phonique des fenêtres côté lac, accueil parfois peu chaleureux | Google, Tripadvisor, ZenHotels |
| Architecture | Immeuble moderne de 7 étages + rez-de-chaussée, **façade blanche à mosaïque de vitrages noirs**, colonne de balcons sur le côté, **enseigne rouge** sur un auvent gris au-dessus de l'entrée | Photos Google |
| Environnement | Lac urbain Mézaïa (roseaux, palmiers, oiseaux d'eau), parc d'attractions, ville en gradins, mont Gouraya | Photos Google |
| Nom alternatif | « Hôtel du Lac Vert » (selon une fiche) | **[À CONFIRMER]** |
| Téléphone | +213 44 20 20 22 (Google / Petit Futé) | **[À CONFIRMER]** |

**Conséquences pour le site :**
- La scène 3D reproduit le vrai bâtiment et le vrai décor (tour blanche et noire, lac Mézaïa, Béjaïa, Gouraya).
- Les atouts mis en avant sont ceux que les clients citent : **face au lac, centre-ville à pied, petit-déjeuner inclus, propreté, parking gratuit**.
- Les vrais types de chambres (Single, Double, Triple, Suite, Appartement) remplacent les exemples.
- Point d'attention : prévoir une réponse sur l'isolation phonique (ex. préciser « chambres côté cour » vs « côté lac »).
- Les photos trouvées en ligne **ne seront pas réutilisées** (elles appartiennent aux plateformes et aux visiteurs) : un shooting est nécessaire.

## 2. Objectifs

| # | Objectif | Indicateur de réussite |
|---|----------|------------------------|
| O1 | Effet « waouh » dès l'arrivée : expérience 3D (vue aérienne de l'hôtel puis entrée dans la réception) | Le visiteur clique sur « Entrer » / explore au moins 2 espaces |
| O2 | Montrer chaque chambre en détail : 4 à 6 photos sous plusieurs angles, superficie, prix, équipements inclus **et non inclus** | Fiche chambre complète pour 100 % des types de chambres |
| O3 | Afficher les tarifs : chambres, services de la réception, restauration, cafétéria, salle des fêtes | Tous les prix visibles sans contacter l'hôtel |
| O4 | Intégrer les vidéos de l'hôtel hébergées sur YouTube | Vidéos lisibles directement sur le site |
| O5 | Générer des demandes de réservation / devis | Clics sur WhatsApp, téléphone, e-mail |
| O6 | Rapide et parfait sur téléphone | Score Lighthouse mobile ≥ 85, chargement < 3 s en 4G |

## 3. Cibles

- **Familles et touristes** : cherchent une chambre, regardent les photos et le prix.
- **Organisateurs d'événements** (mariages, fiançailles, séminaires) : regardent la salle des fêtes, sa capacité et ses formules.
- **Clients de passage** : cafétéria et restaurant (horaires, carte, prix).
- **Professionnels** en déplacement : Wi-Fi, parking, horaires de la réception.

## 4. Périmètre fonctionnel

### 4.1 Expérience d'arrivée immersive (page d'accueil)
- Scène **3D temps réel** : l'hôtel vu du ciel, au bord du lac, la caméra tourne lentement (effet drone).
- **Points interactifs** sur la scène : Réception, Chambres, Restaurant, Cafétéria, Salle des fêtes.
- Bouton **« Entrer dans l'hôtel »** : la caméra plonge vers l'entrée, traverse la porte, et le visiteur arrive dans la **Réception** (transition fluide).
- Phase 2 (option) : remplacer ou compléter la scène par une **vidéo drone réelle** ou des **photos 360°** de chaque espace (visite virtuelle).

### 4.2 Réception
- Photos (accueil, hall, salon d'attente).
- Horaires : arrivée (check-in), départ (check-out), réception 24 h/24 ou non **[À CONFIRMER]**.
- **Tarifs des services** : petit-déjeuner, parking, navette, blanchisserie, lit supplémentaire, lit bébé, départ tardif, etc.
- Conditions : pièce d'identité, acompte, annulation, animaux **[À CONFIRMER]**.

### 4.3 Chambres (cœur du site)
- Liste des types de chambres sous forme de cartes (photo, nom, surface, prix « à partir de »).
- **Fiche chambre** (s'ouvre en plein écran avec animation) :
  - Galerie de **4 à 6 photos** avec le nom de l'angle (vue d'ensemble, lit, salle de bain, vue fenêtre, rangement…), défilement au doigt (swipe), au clavier et en plein écran.
  - **Superficie** (m²), **capacité** (adultes / enfants), **type de lit**, **vue**, **étage**.
  - **Prix par nuit** (basse saison / haute saison), petit-déjeuner inclus ou non.
  - **Équipements inclus** (✓) et **non inclus** (✗), affichés clairement.
  - Bouton **« Réserver sur WhatsApp »** avec message pré-rempli (« Bonjour, je souhaite réserver la chambre Suite Lac… »).

### 4.4 Restaurant
- Photos, horaires (petit-déjeuner, déjeuner, dîner), formules et prix, spécialités.

### 4.5 Cafétéria
- Photos, horaires, carte des boissons et snacks avec prix.

### 4.6 Salle des fêtes
- Photos, **capacité** (assis / debout / cocktail), superficie.
- **Formules** (mariage, fiançailles, anniversaire, séminaire) avec prix « à partir de ».
- Équipements (sono, éclairage, climatisation, cuisine traiteur, parking…).
- Bouton **« Demander un devis »** (WhatsApp / e-mail).

### 4.7 Vidéos
- Galerie de vidéos **YouTube** (le client fournit les liens).
- Chargement **à la demande** : la vignette s'affiche, la vidéo ne se charge qu'au clic (rapide, respect de la vie privée via `youtube-nocookie.com`).
- Ajouter une vidéo = coller son lien dans le fichier de contenu.

### 4.8 Contact & accès
- Adresse, téléphone (clic pour appeler), WhatsApp, e-mail, réseaux sociaux.
- Carte Google Maps intégrée.
- Pas de formulaire avec serveur en V1 (tout passe par WhatsApp / e-mail : zéro maintenance).

### 4.9 Hors périmètre V1
- Réservation en ligne avec paiement, espace client, back-office.
- Ces éléments peuvent être ajoutés en V2 (ex. : connexion à Booking ou à un moteur de réservation).

## 5. Arborescence

```
Accueil (scène 3D)
├── Réception        (services, horaires, tarifs)
├── Chambres         (liste)
│   └── Fiche chambre (galerie 4–6 photos, m², prix, inclus / non inclus)
├── Restaurant       (horaires, formules, prix)
├── Cafétéria        (carte, prix)
├── Salle des fêtes  (capacité, formules, devis)
├── Vidéos           (YouTube)
├── Situation        (chiffres clés, note Google, lieux à proximité)
└── Contact & accès  (carte, WhatsApp, téléphone)
```

Le site est une **page unique à défilement immersif** (« one-page ») : chaque espace est une « scène ». Chaque section a sa propre adresse (`#chambres`, `#salle-des-fetes`…), donc elle peut être partagée directement.

## 6. Exigences non fonctionnelles

| Domaine | Exigence |
|---------|----------|
| **Responsive** | Conçu d'abord pour mobile ; tablette et grand écran parfaits. |
| **Performance** | Photos en WebP/AVIF, chargées au fur et à mesure (lazy-loading) ; scène 3D allégée sur mobile ; vidéos chargées au clic. |
| **Accessibilité** | Contrastes AA, navigation au clavier, textes alternatifs sur les photos, respect du réglage « réduire les animations » du téléphone. |
| **SEO** | Balises title / description, Open Graph (bel aperçu sur WhatsApp / Facebook), données structurées `Hotel` (schema.org), sitemap. |
| **Langues** | Français en V1. Structure prête pour **arabe (RTL)** et **anglais** en V2 **[À CONFIRMER]**. |
| **Maintenance** | Tout le contenu (prix, textes, photos, vidéos) dans **un seul fichier** de contenu : pas besoin de toucher au code. |
| **Hébergement** | Site statique : Netlify, Vercel, Firebase Hosting ou OVH. Coût d'hébergement ≈ 0. Nom de domaine **[À CONFIRMER]**. |
| **Compatibilité** | Chrome, Safari (iPhone), Samsung Internet, Firefox, Edge — 2 dernières versions. |

## 7. Charte graphique (proposition)

- **Ambiance** : calme, lac, lumière dorée du soir — luxe accessible.
- **Couleurs** : bleu nuit du lac `#0E1A24`, sable / crème `#F4EDE2`, or doux `#C8A96A`, eau `#5E8C99`.
- **Typographies** : titres en serif élégant (*Cormorant Garamond*), textes en sans-serif lisible (*Inter*).
- **Animations** : transitions lentes et fluides, effets de profondeur (parallaxe, perspective 3D), jamais agressives.
- Logo de l'hôtel **[À FOURNIR]**.

## 8. Contenus à fournir par l'hôtel

### 8.1 Photos (qualité professionnelle, format paysage, ≥ 2400 px de large)

| Espace | Nombre | Angles demandés |
|--------|--------|-----------------|
| Extérieur / drone | 4–6 | Vue aérienne, façade, entrée, lac, coucher de soleil, nuit éclairée |
| Réception | 4–5 | Comptoir, hall, salon d'attente, détail décoration |
| **Chaque type de chambre** | **5–6** | 1. Vue d'ensemble depuis la porte · 2. Lit · 3. Salle de bain · 4. Vue depuis la fenêtre / balcon · 5. Coin bureau / rangement · 6. Détail (linge, déco) |
| Restaurant | 4–6 | Salle, tables dressées, plats, terrasse |
| Cafétéria | 3–5 | Comptoir, salle, boissons / pâtisseries |
| Salle des fêtes | 5–8 | Vide, décorée pour un mariage, scène / estrade, éclairage, entrée |

Organisation des fichiers : voir `public/photos/LISEZMOI.md`.

### 8.2 Vidéos
- Liens YouTube (visite de l'hôtel, drone, mariage dans la salle, chambres…).
- Idéal : 1 vidéo drone de 30–60 s pour la page d'accueil (phase 2).

### 8.3 Informations
- Liste des types de chambres : nom, nombre, superficie, capacité, lit, vue, prix basse et haute saison, équipements.
- Tarifs des services, de la restauration, de la cafétéria, des formules de la salle des fêtes.
- Horaires, adresse exacte, coordonnées, liens vers les réseaux sociaux.
- Textes de présentation (ou validation des textes proposés).

## 9. Livrables

1. Ce cahier des charges + l'architecture + le planning (`docs/`).
2. Le site complet, prêt à mettre en ligne (code source + version compilée).
3. Le fichier de contenu commenté pour modifier prix / textes / photos / vidéos.
4. Un guide court « Comment ajouter une photo / une vidéo / changer un prix ».
5. La mise en ligne sur l'hébergement choisi + le nom de domaine.

## 10. Critères de validation (recette)

- [ ] La scène 3D s'affiche et la transition « Entrer » fonctionne sur iPhone, Android et ordinateur.
- [ ] Chaque type de chambre a sa fiche : 4 à 6 photos, superficie, prix, inclus / non inclus.
- [ ] Tous les prix sont à jour et validés par l'hôtel.
- [ ] Les vidéos YouTube se lisent.
- [ ] Les boutons WhatsApp / téléphone / e-mail fonctionnent.
- [ ] Lighthouse mobile ≥ 85 (performance), ≥ 90 (accessibilité, SEO).
