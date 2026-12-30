import { defineConfig } from 'vite';

/* Les réservations partent de la messagerie du client (Gmail, Outlook,
   Yahoo, Mail) : pas de serveur d'envoi. L'ancien script d'envoi
   automatique est gardé dans originaux/api/reservation.php. */
export default defineConfig({
  // chemins relatifs : le site marche à la racine d'un domaine comme dans un sous-dossier
  // (ex. aimadbouzid.github.io/hotel-du-lac/)
  base: './',
  // accessible depuis le téléphone sur le même réseau (Wi-Fi ou partage de connexion)
  server: { host: true },
});
