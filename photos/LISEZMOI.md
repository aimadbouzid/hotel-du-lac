# Où déposer les photos

Déposez chaque photo au bon emplacement, avec le bon nom : elle s'affiche automatiquement sur le site.
Tant qu'une photo manque, une vignette élégante (avec le nom de l'angle) la remplace.

Format conseillé : **JPG, paysage, 2400 px de large**, moins de 400 Ko (compresser avec squoosh.app).

```
public/photos/
├── exterieur/        1.jpg Façade · 2.jpg L'hôtel vu du lac · 3.jpg Le lac Mézaïa · 4.jpg De nuit
├── reception/        1.jpg Comptoir · 2.jpg Hall · 3.jpg Salon d'attente · 4.jpg Entrée · 5.jpg Décoration
├── restaurant/       1.jpg Salle · 2.jpg Buffet du matin · 3.jpg Chorba du jour · 4.jpg Desserts · 5.jpg Tables dressées
├── cafeteria/        1.jpg Comptoir · 2.jpg Salle · 3.jpg Boissons & pâtisseries · 4.jpg Vue sur le lac
├── salle-des-fetes/  1.jpg Vide · 2.jpg Mariage · 3.jpg Table d'honneur · 4.jpg Lumières · 5.jpg Salle de conférence · 6.jpg Traiteur
└── chambres/
    ├── single/       1.jpg … 5.jpg
    ├── double/       1.jpg … 5.jpg
    ├── triple/       1.jpg … 6.jpg
    ├── suite/        1.jpg … 6.jpg
    └── appartement/  1.jpg … 6.jpg
```

Ordre des photos de chambre :
1. Vue d'ensemble (depuis la porte) · 2. Le lit · 3. Salle de bain · 4. Vue depuis la fenêtre · 5. Bureau & rangements · 6. Détails & finitions

Pour changer le nom d'un angle ou en ajouter un : `src/data/hotel.js`.
