import { esc } from './format.js';

/* Image avec repli élégant : la vignette d'attente reste visible
   tant que la vraie photo n'est pas chargée (ou si elle manque). */

const CAMERA_ICON =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h3l2-2.5h6L17 8h3v11H4z"/><circle cx="12" cy="13" r="3.6"/></svg>';

export function photo(p, { hue = 30, className = '', eager = false, index } = {}) {
  const fig = document.createElement('figure');
  fig.className = `ph ${className}`.trim();
  fig.style.setProperty('--h', hue + (index ?? 0) * 14);
  fig.innerHTML = `
    <div class="ph__ph" aria-hidden="true">
      ${CAMERA_ICON}
      <span class="ph__angle">${esc(p.angle)}</span>
      ${index != null ? `<span class="ph__num">${String(index + 1).padStart(2, '0')}</span>` : ''}
    </div>`;
  const img = new Image();
  img.alt = p.alt ?? p.angle;
  img.decoding = 'async';
  if (p.srcset) {
    img.srcset = p.srcset;
    img.sizes = '(max-width: 900px) 100vw, 60vw';
  }
  img.loading = eager ? 'eager' : 'lazy';
  img.addEventListener('load', () => {
    // le cadre prend le format exact de la photo (rien n'est coupé)
    if (img.naturalWidth) fig.style.setProperty('--ar', `${img.naturalWidth} / ${img.naturalHeight}`);
    fig.classList.add('is-loaded');
  });
  img.addEventListener('error', () => {
    img.remove();
    fig.classList.add('is-missing');
  });
  fig.prepend(img);
  // L'adresse est donnée une fois la photo placée dans la page : le chargement
  // différé (« lazy ») fonctionne alors vraiment, et les photos des sections
  // cachées ne sont pas téléchargées tant qu'on n'y va pas.
  if (p.srcset) img.removeAttribute('srcset');
  queueMicrotask(() => {
    // section encore cachée : la photo attend qu'on ouvre la section (loadSection)
    if (fig.closest('#sections > [hidden]')) {
      img.dataset.src = p.src;
      if (p.srcset) img.dataset.srcset = p.srcset;
      return;
    }
    if (p.srcset) img.srcset = p.srcset;
    img.src = p.src;
  });
  // photo d'illustration : on le dit, et on cite le photographe
  if (p.stock) {
    const c = document.createElement('figcaption');
    c.className = 'ph__credit';
    c.textContent = `Photo d’illustration · ${p.credit} / Unsplash`;
    fig.appendChild(c);
  }
  return fig;
}

/** Charge les photos d'une section au moment où elle s'affiche */
export function loadSection(el) {
  el?.querySelectorAll('img[data-src]').forEach((img) => {
    if (img.dataset.srcset) img.srcset = img.dataset.srcset;
    img.src = img.dataset.src;
    delete img.dataset.src;
    delete img.dataset.srcset;
  });
}
