# Architecture technique & schémas — Site « Hôtel du Lac »

## 1. Choix techniques

| Besoin | Choix | Pourquoi |
|--------|-------|----------|
| Outil de build | **Vite** | Très rapide, génère un site statique optimisé, zéro serveur à maintenir. |
| Langage | **JavaScript (modules ES)**, HTML, CSS | Simple à reprendre par n'importe quel développeur. |
| 3D temps réel | **Three.js** | Référence du web 3D : scène de l'hôtel, lac animé, vol de caméra. |
| Animations | **GSAP + ScrollTrigger** | Transitions fluides (vol de caméra, révélations au défilement). |
| Contenu | **Un fichier `src/data/hotel.js`** | Prix, textes, photos, vidéos au même endroit — modifiable sans toucher au code. |
| Vidéos | **YouTube (`youtube-nocookie.com`)** | Hébergement gratuit, chargement à la demande. |
| Contact | **Liens WhatsApp / tel / mailto** | Aucun serveur, aucune maintenance. |
| Hébergement | **Statique** (Netlify / Vercel / Firebase Hosting) | Gratuit ou presque, HTTPS automatique, CDN mondial. |

## 2. Schéma d'architecture

```mermaid
flowchart LR
    subgraph Contenu["Contenu (modifiable par l'hôtel)"]
        DATA["src/data/hotel.js<br/>prix · chambres · horaires · vidéos"]
        PHOTOS["public/photos/<br/>réception · chambres · salle…"]
    end

    subgraph App["Application (navigateur)"]
        MAIN["main.js<br/>démarrage"]
        SCENE["three/scene.js<br/>Scène 3D : hôtel + lac + vol caméra"]
        SECTIONS["ui/sections.js<br/>génère les espaces"]
        ROOM["ui/room-viewer.js<br/>fiche chambre + galerie"]
        VIDEO["ui/videos.js<br/>YouTube à la demande"]
        MOTION["ui/motion.js<br/>animations au défilement"]
    end

    subgraph Externe["Services externes"]
        YT["YouTube"]
        WA["WhatsApp"]
        MAPS["Google Maps"]
    end

    DATA --> MAIN
    PHOTOS --> SECTIONS
    MAIN --> SCENE
    MAIN --> SECTIONS
    SECTIONS --> ROOM
    SECTIONS --> VIDEO
    MAIN --> MOTION
    VIDEO -. au clic .-> YT
    ROOM -. réserver .-> WA
    SECTIONS -. carte .-> MAPS
```

## 3. Parcours visiteur

```mermaid
flowchart TD
    A([Arrivée sur le site]) --> B["Scène 3D : vue aérienne<br/>de l'hôtel au bord du lac"]
    B -->|clic « Entrer dans l'hôtel »| C["Vol de caméra vers l'entrée<br/>→ traversée de la porte"]
    B -->|clic sur un point 3D| D["Vol vers l'espace choisi<br/>→ arrivée sur sa section"]
    C --> E[Réception : services & tarifs]
    E --> F[Chambres]
    F -->|clic sur une chambre| G["Fiche chambre plein écran<br/>5–6 photos · m² · prix · inclus/non inclus"]
    G -->|Réserver| W([WhatsApp pré-rempli])
    D --> H[Restaurant / Cafétéria / Salle des fêtes]
    H -->|Demander un devis| W
    E --> V[Vidéos YouTube]
    V --> K[Contact & carte]
    K --> W
```

## 4. Séquence de la transition « Entrer dans l'hôtel »

```mermaid
sequenceDiagram
    actor V as Visiteur
    participant UI as Interface
    participant S as Scène 3D
    participant P as Page

    V->>UI: Clic « Entrer dans l'hôtel »
    UI->>S: flyTo("entree")
    S->>S: Caméra : orbite → descente → porte (2,4 s)
    S->>S: Ouverture de l'objectif (FOV 45° → 85°)
    S->>UI: Fondu lumineux (voile crème)
    UI->>P: Défilement vers #reception
    P->>P: Révélation de la réception (zoom + fondu)
    S->>S: Mise en pause du rendu 3D (économie batterie)
```

## 5. Modèle de données (`src/data/hotel.js`)

```mermaid
classDiagram
    class Hotel {
      name
      tagline
      currency
      contact
      hours
    }
    class Espace {
      id
      title
      intro
      photos[]
      infos[]
      tarifs[]
    }
    class Chambre {
      id
      name
      surface_m2
      capacity
      bed
      view
      price_low
      price_high
      breakfastIncluded
      photos[]
      included[]
      notIncluded[]
    }
    class Photo {
      src
      angle
      alt
    }
    class Tarif {
      label
      price
      unit
      note
    }
    class Video {
      youtube
      title
    }
    Hotel "1" --> "*" Espace
    Hotel "1" --> "*" Chambre
    Hotel "1" --> "*" Video
    Espace "1" --> "*" Photo
    Espace "1" --> "*" Tarif
    Chambre "1" --> "4..6" Photo
```

## 6. Arborescence du code

```
site hotel du lac/
├── docs/                       ← cahier des charges, architecture, planning
├── index.html                  ← squelette de la page + SEO
├── package.json
├── vite.config.js
├── public/
│   └── photos/                 ← LES PHOTOS DE L'HÔTEL (voir LISEZMOI.md)
│       ├── exterieur/
│       ├── reception/
│       ├── chambres/<id-chambre>/1.jpg … 6.jpg
│       ├── restaurant/
│       ├── cafeteria/
│       └── salle-des-fetes/
└── src/
    ├── main.js                 ← démarrage, enchaînement intro → site
    ├── data/hotel.js           ← TOUT LE CONTENU (prix, textes, vidéos)
    ├── three/scene.js          ← scène 3D : ciel, lumière, lac, caméra, exploration
    ├── three/hotel.js          ← maquette détaillée de l'hôtel (façades, vitrages, toiture)
    ├── three/street.js         ← rue : chaussée, trottoirs, lampadaires, voitures
    ├── three/city.js           ← ville de Béjaïa (immeubles, citernes, paraboles)
    ├── three/vegetation.js     ← arbres, pins, palmiers, roseaux (feuillage détaillé)
    ├── three/textures.js       ← textures physiques générées (enduit, pavés, asphalte…)
    ├── three/world.js          ← géographie partagée (lac, relief, Gouraya)
    ├── ui/hero-video.js        ← vidéo drone d'accueil + étiquettes suivies

    ├── ui/sections.js          ← génération des espaces depuis les données
    ├── ui/room-viewer.js       ← fiche chambre plein écran + galerie swipe
    ├── ui/photo.js             ← image avec repli élégant si la photo manque
    ├── ui/videos.js            ← vignettes YouTube, lecture au clic
    ├── ui/motion.js            ← animations au défilement, inclinaison 3D
    └── styles/main.css         ← design complet
```

## 7. Gestion des photos manquantes

Tant que les vraies photos ne sont pas livrées, chaque emplacement affiche une **vignette élégante** (dégradé + nom de l'angle, ex. « Salle de bain »).
Dès qu'un fichier est déposé au bon chemin (`public/photos/chambres/suite-lac/3.jpg`), il remplace automatiquement la vignette, **sans modifier le code**.

## 8. Performance & sobriété

- La scène 3D est **générée par le code** (aucun modèle 3D lourd à télécharger, environ 0 Ko d'assets).
- Sur mobile : résolution réduite, ombres simplifiées.
- Le rendu 3D se **met en pause** dès que la scène sort de l'écran.
- Réglage « réduire les animations » activé → vol de caméra remplacé par un fondu simple.
- Photos chargées en *lazy-loading* ; YouTube chargé uniquement au clic.

## 9. Évolutions prévues (V2)

- Arabe (RTL) + anglais : les textes passent dans `src/data/i18n/{fr,ar,en}.js`.
- Visite virtuelle 360° par chambre (photos sphériques + Photo Sphere Viewer).
- Remplacer la scène procédurale par une **maquette 3D réelle** (photogrammétrie drone → glTF) ou par la vidéo drone.
- Connexion à un moteur de réservation.
