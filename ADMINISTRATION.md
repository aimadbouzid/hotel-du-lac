# Administration du site — guide pour les agents

**Adresse :** https://aimadbouzid.github.io/hotel-du-lac/admin/

Depuis cet espace, vous pouvez tout modifier sans toucher au code :

| Rubrique | Contenu |
|---|---|
| **L’hôtel → Informations & contact** | nom, accroche, étoiles, note Google, téléphone, WhatsApp, e-mails de réservation, adresse, réseaux sociaux |
| **L’hôtel → Page d’accueil** | les 3 vues qui défilent (textes, boutons, photos), la photo d’ordinateur, les noms sur la vidéo |
| **Chambres** | ajouter, supprimer ou réordonner des catégories ; prix, literie, surface, équipements, photos |
| **Espaces & services** | réception, restaurant, cafétéria, salles, parking… ; **ajouter un nouvel espace** (piscine, spa…) qui aura sa propre page et son onglet ; masquer un espace ; horaires, prix, photos |
| **Autres pages** | photos et équipements de « Services », questions fréquentes, vidéos, page « Situation » |

Chaque **Enregistrer** met le site à jour en ligne tout seul, en **2 à 3 minutes**.
Toutes les modifications sont gardées avec le nom de leur auteur : on peut revenir en arrière à tout moment.

---

## 1. Obtenir l’accès (une seule fois par agent)

1. Créer un compte gratuit sur https://github.com (si l’agent n’en a pas).
2. Envoyer son **nom d’utilisateur GitHub** au responsable du site, qui l’ajoute
   (GitHub → dépôt `hotel-du-lac` → *Settings* → *Collaborators* → *Add people*).
3. Accepter l’invitation reçue par e-mail.
4. Créer sa clé d’accès personnelle :
   - https://github.com/settings/personal-access-tokens/new
   - *Token name* : `Admin Hôtel du Lac` — *Expiration* : 1 an
   - *Repository access* : **Only select repositories** → `aimadbouzid/hotel-du-lac`
   - *Permissions* → *Repository permissions* → **Contents : Read and write**
   - *Generate token*, puis copier la clé (elle ne s’affiche qu’une fois).

## 2. Se connecter

1. Ouvrir https://aimadbouzid.github.io/hotel-du-lac/admin/
2. **Se connecter avec un jeton d’accès** → coller la clé.
3. Le navigateur s’en souvient : pas besoin de la recoller à chaque fois.

> La clé est personnelle : ne jamais la partager ni l’envoyer par message.
> En cas de perte ou de départ d’un agent : supprimer sa clé sur GitHub et le retirer des *Collaborators*.

## 3. Bonnes pratiques

- **Photos** : envoyer les fichiers d’origine (JPG). Le site les affiche entières,
  sans recadrage. La première photo d’une liste sert de couverture.
- **Prix** : laisser vide = « Sur devis » ; mettre 0 = « Inclus / Gratuit ».
- **Identifiant** d’une chambre ou d’un espace : court, sans espace ni accent
  (ex. `piscine`). Il sert d’adresse de page : éviter de le changer ensuite.
- **Titre de l’accueil** : un mot entre `*étoiles*` s’écrit en italique (ex. `*du* Lac`).
- Pour masquer un espace sans le perdre : décocher **Afficher sur le site**.
- Une erreur ? Le responsable peut restaurer n’importe quelle version précédente
  depuis l’historique GitHub (*Commits*).

---

## Pour le responsable technique

- Contenu : `src/content/*.json` (modifié par l’admin) — mise en forme : `src/data/hotel.js`.
- Configuration de l’admin : `public/admin/config.yml` (Sveltia CMS, libre).
- Mise en ligne automatique : `.github/workflows/mise-en-ligne.yml` (GitHub Actions → GitHub Pages).
- Photos : `public/photos/` (bibliothèque de l’admin, nouvelles photos comprises).
