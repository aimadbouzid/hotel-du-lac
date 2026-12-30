# Mise en ligne

Site en ligne : https://aimadbouzid.github.io/hotel-du-lac/
Administration : https://aimadbouzid.github.io/hotel-du-lac/admin/ (voir ADMINISTRATION.md)
Dépôt GitHub (code source complet) : https://github.com/aimadbouzid/hotel-du-lac

## Comment le site se met à jour
- **Depuis l’admin** : chaque enregistrement met le site à jour tout seul (2 à 3 min).
- **Depuis le code** : `git add -A && git commit -m "…" && git push` — même effet.

GitHub construit le site (`npm run build`) et le publie ; suivi dans l’onglet *Actions* du dépôt.
Avant de modifier le code, récupérer les changements faits dans l’admin : `git pull`.
