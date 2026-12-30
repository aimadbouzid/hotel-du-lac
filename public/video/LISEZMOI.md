# Vidéo d'accueil (drone)

Source : `DJI_20260522014106_0007_D.MP4` (DJI, 4K HEVC 10 bits, 60 i/s, filmée à la verticale).
Survol du lac Mézaïa du sud vers le nord : l'Hôtel du Lac sur la rive gauche, la ville de Béjaïa, le mont Gouraya et la mer au fond.

Extrait utilisé : secondes 0 à 7,6 (l'hôtel reste entièrement dans le cadre), en **aller-retour** : la vidéo avance puis repart à l'envers, sans coupure (boucle de 15,2 s). Des étiquettes suivent les lieux dans l'image : l'hôtel (clic → l'hôtel en 3D), le mont Gouraya, la mer, le centre-ville, le lac Mézaïa (positions dans `src/data/hotel.js` → `hero.places`).

| Fichier | Usage | Format |
|---------|-------|--------|
| `hero-16x9-hevc.mp4` | Ordinateur, navigateurs compatibles HEVC (Safari, Chrome/Edge récents) | 2160×1215, 60 i/s, HEVC, très faible compression — cadre horizontal découpé dans l'image verticale |
| `hero-16x9.mp4` | Ordinateur, autres navigateurs | 2160×1215, 60 i/s, H.264 haute qualité |
| `hero-9x16-hevc.mp4` | Téléphone (image d'origine complète) | 2160×3840, 60 i/s, HEVC |
| `hero-9x16.mp4` | Téléphone, autres navigateurs | 2160×3840, 60 i/s, H.264 haute qualité |
| `*-light.mp4` | Uniquement en connexion lente / mode économie de données | 1080p / 720p, 30 i/s |
| `hero-*.jpg` | Image affichée pendant le chargement | pleine résolution |

Pourquoi un « cadre » pour l'horizontal ? La vidéo a été filmée en vertical : la faire pivoter mettrait le ciel sur le côté. On découpe donc une bande 16:9 (largeur native 2160 px) autour du lac et de l'hôtel, sans réduire la résolution.

Recréer les fichiers : voir le script `scripts/encode-hero.sh` (commandes ffmpeg) ou demander au développeur.


## Décembre 2026 — vidéo verticale allégée
La vidéo du téléphone (2160×3840, 60 i/s) a été réencodée : HEVC 34 Mo (au lieu de 129 Mo) et H.264 50 Mo (au lieu de 158 Mo), même résolution, même fluidité, écart de détail ≈ 3 % à la taille d'un écran de téléphone. Les fichiers d'origine sont conservés dans `originaux/video/` (non publiés avec le site).
