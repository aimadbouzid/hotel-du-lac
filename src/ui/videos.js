/* Vidéos YouTube : vignette d'abord, lecteur chargé seulement au clic
   (plus rapide, et aucun cookie YouTube avant le clic). */
import { esc, ICONS } from './format.js';

/** Accepte une URL YouTube (watch, youtu.be, shorts, embed) ou un identifiant. */
export function youtubeId(input = '') {
  const s = input.trim();
  if (!s) return '';
  if (/^[\w-]{11}$/.test(s)) return s;
  const m = s.match(/(?:v=|youtu\.be\/|shorts\/|embed\/|live\/)([\w-]{11})/);
  return m ? m[1] : '';
}

export function renderVideos(container, list) {
  // pas de cadre vide « bientôt disponible » : seules les vraies vidéos s'affichent
  list = list.filter((v) => v.src || youtubeId(v.youtube));
  list.forEach((v, i) => {
    const id = youtubeId(v.youtube);
    const card = document.createElement('article');
    card.className = `video${i === 0 ? ' video--feature' : ''}`;
    card.dataset.reveal = '';
    if (v.src) {
      // Vidéo hébergée sur le site (ex. extrait drone)
      card.innerHTML = `
        <div class="video__frame">
          <video src="${esc(v.src)}" ${v.poster ? `poster="${esc(v.poster)}"` : ''} controls playsinline preload="none"></video>
        </div>
        <h3 class="video__title">${esc(v.title)}${v.duration ? ` <small>${esc(v.duration)}</small>` : ''}</h3>`;
    } else if (id) {
      card.innerHTML = `
        <button class="video__frame" type="button" aria-label="Lire la vidéo : ${esc(v.title)}">
          <img src="https://i.ytimg.com/vi/${id}/hqdefault.jpg" alt="" loading="lazy" />
          <span class="video__play">${ICONS.play}</span>
        </button>
        <h3 class="video__title">${esc(v.title)}${v.duration ? ` <small>${esc(v.duration)}</small>` : ''}</h3>`;
      card.querySelector('.video__frame').addEventListener('click', (e) => {
        const frame = document.createElement('iframe');
        frame.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&modestbranding=1`;
        frame.title = v.title;
        frame.allow = 'accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen';
        frame.allowFullscreen = true;
        const box = document.createElement('div');
        box.className = 'video__frame is-playing';
        box.appendChild(frame);
        e.currentTarget.replaceWith(box);
      });
    } else {
      card.innerHTML = `
        <div class="video__frame video__frame--ph">
          <span class="video__play">${ICONS.play}</span>
          <span class="video__soon">Vidéo bientôt disponible</span>
        </div>
        <h3 class="video__title">${esc(v.title)}</h3>`;
    }
    container.appendChild(card);
  });
}
