#!/usr/bin/env node
/* =====================================================================
   SUIVI RÉEL DES LIEUX DANS LA VIDÉO DRONE (« tracking »)
   ---------------------------------------------------------------------
   ffmpeg décode chaque image (niveaux de gris, 720×1280), puis pour
   chaque lieu on retrouve son motif d'image en image par corrélation
   croisée normalisée (NCC), avec affinage sous-pixel. Le motif de
   référence est renouvelé régulièrement pour suivre le changement
   d'échelle quand le drone avance.

   Usage : node scripts/track-places.mjs [video.MP4]
   Sortie : src/data/tracks.json (positions 0–1 dans l'image verticale
            d'origine, toutes les 0,1 s)
   ===================================================================== */
import { spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const SRC = process.argv[2] ?? '/Users/aimadbouzidi/Downloads/DJI_20260522014106_0007_D.MP4';
const DURATION = 7.6; // même extrait que la vidéo d'accueil
const FPS = 30;
const W = 720, H = 1280;
const TPL = 18; // demi-taille du motif (37×37 px)
const SEARCH = 6; // recherche ±6 px autour de la position prévue
const REFRESH = 12; // renouvellement du motif (images)

/* Lieux : « anchor » = point texturé suivi (px, image 0, 720×1280),
   « offset » = décalage vers le point à signaler (mer, centre du lac…) */
const PLACES = {
  hotel: { anchor: [105, 665], offset: [0, 0] },
  gouraya: { anchor: [150, 350], offset: [0, -10] },
  mer: { anchor: [662, 452], offset: [0, -18] }, // côte texturée, la mer juste au-dessus
  ville: { anchor: [470, 520], offset: [0, 0] },
  lac: { anchor: [380, 662], offset: [0, 55] }, // rive nord du lac, le point est sur l'eau
};

function decode() {
  return new Promise((resolve, reject) => {
    const ff = spawn('ffmpeg', ['-v', 'error', '-t', String(DURATION), '-i', SRC, '-vf', `fps=${FPS},scale=${W}:${H},format=gray`, '-f', 'rawvideo', '-']);
    const chunks = [];
    ff.stdout.on('data', (c) => chunks.push(c));
    ff.stderr.on('data', (d) => process.stderr.write(d));
    ff.on('close', (code) => {
      if (code) return reject(new Error(`ffmpeg ${code}`));
      const buf = Buffer.concat(chunks);
      const n = Math.floor(buf.length / (W * H));
      resolve(Array.from({ length: n }, (_, i) => buf.subarray(i * W * H, (i + 1) * W * H)));
    });
  });
}

function patch(frame, cx, cy) {
  const s = 2 * TPL + 1, out = new Float32Array(s * s);
  let mean = 0;
  for (let y = 0; y < s; y++)
    for (let x = 0; x < s; x++) {
      const px = Math.min(W - 1, Math.max(0, cx - TPL + x)), py = Math.min(H - 1, Math.max(0, cy - TPL + y));
      out[y * s + x] = frame[py * W + px];
      mean += out[y * s + x];
    }
  mean /= s * s;
  let norm = 0;
  for (let i = 0; i < out.length; i++) {
    out[i] -= mean;
    norm += out[i] * out[i];
  }
  return { data: out, norm: Math.sqrt(norm) || 1 };
}

function ncc(tpl, frame, cx, cy) {
  const p = patch(frame, cx, cy);
  let dot = 0;
  for (let i = 0; i < p.data.length; i++) dot += p.data[i] * tpl.data[i];
  return dot / (p.norm * tpl.norm);
}

function track(frames, [ax, ay]) {
  const pts = [[ax, ay]];
  let tpl = patch(frames[0], ax, ay);
  let x = ax, y = ay, vx = 0, vy = 0, minScore = 1;
  for (let f = 1; f < frames.length; f++) {
    const px = Math.round(x + vx), py = Math.round(y + vy);
    let best = -2, bx = px, by = py;
    const scores = {};
    for (let dy = -SEARCH; dy <= SEARCH; dy++)
      for (let dx = -SEARCH; dx <= SEARCH; dx++) {
        const s = ncc(tpl, frames[f], px + dx, py + dy);
        scores[`${dx},${dy}`] = s;
        if (s > best) [best, bx, by] = [s, px + dx, py + dy];
      }
    // affinage sous-pixel (parabole sur les voisins)
    const sc = (dx, dy) => scores[`${bx - px + dx},${by - py + dy}`] ?? best;
    const subx = (sc(-1, 0) - sc(1, 0)) / (2 * (sc(-1, 0) - 2 * best + sc(1, 0)) || 1);
    const suby = (sc(0, -1) - sc(0, 1)) / (2 * (sc(0, -1) - 2 * best + sc(0, 1)) || 1);
    const nx = bx + Math.max(-0.5, Math.min(0.5, subx)), ny = by + Math.max(-0.5, Math.min(0.5, suby));
    vx = 0.6 * vx + 0.4 * (nx - x);
    vy = 0.6 * vy + 0.4 * (ny - y);
    x = nx;
    y = ny;
    minScore = Math.min(minScore, best);
    pts.push([x, y]);
    if (f % REFRESH === 0) tpl = patch(frames[f], Math.round(x), Math.round(y));
  }
  return { pts, minScore };
}

const frames = await decode();
console.log(`${frames.length} images décodées (${FPS} i/s)`);
const out = { source: path.basename(SRC), duration: DURATION, step: 0.1, frame: [W, H], places: {} };
for (const [id, { anchor, offset }] of Object.entries(PLACES)) {
  const { pts, minScore } = track(frames, anchor);
  const keys = [];
  for (let f = 0; f < pts.length; f += FPS / 10) {
    const [x, y] = pts[f];
    keys.push([+(f / FPS).toFixed(2), +((x + offset[0]) / W).toFixed(4), +((y + offset[1]) / H).toFixed(4)]);
  }
  const [x, y] = pts[pts.length - 1];
  keys.push([DURATION, +((x + offset[0]) / W).toFixed(4), +((y + offset[1]) / H).toFixed(4)]);
  out.places[id] = keys;
  const [x0, y0] = pts[0];
  console.log(`${id.padEnd(8)} corrélation min ${minScore.toFixed(2)}  déplacement ${(x - x0).toFixed(1)}, ${(y - y0).toFixed(1)} px`);
}
const dest = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'src', 'data', 'tracks.json');
writeFileSync(dest, JSON.stringify(out));
console.log(`→ ${dest}`);
