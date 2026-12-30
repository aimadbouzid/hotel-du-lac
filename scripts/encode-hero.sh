#!/bin/bash
# =====================================================================
# Vidéo d'accueil — qualité d'origine, boucle ALLER-RETOUR (ping-pong)
# Source : vidéo DJI filmée à la verticale (2160×3840, 60 i/s, HEVC 10 bits)
# Extrait : secondes 0 → L (l'hôtel reste entier dans le cadre),
# puis le même passage à l'envers : aucune coupure quand la boucle repart.
#
# Usage : bash scripts/encode-hero.sh [chemin/vers/video.MP4]
# =====================================================================
set -euo pipefail
SRC="${1:-/Users/aimadbouzidi/Downloads/DJI_20260522014106_0007_D.MP4}"
OUT="$(cd "$(dirname "$0")/.." && pwd)/public/video"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT
L=7.6      # durée de l'aller (s)
SEG=0.8    # l'inversion se fait par morceaux (mémoire raisonnable en 4K)

TAGS=(-an -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 -movflags +faststart)
H264=(-c:v libx264 -preset slow -crf 22 -profile:v high -level:v 5.2)   # ≈ 50 Mo (avant : crf 15, 158 Mo)
HEVC=(-c:v libx265 -preset medium -crf 24 -tag:v hvc1 -x265-params log-level=error)   # ≈ 34 Mo (avant : crf 16, 129 Mo)
MEZZ=(-an -c:v libx264 -preset veryfast -crf 8 -pix_fmt yuv420p -g 30)

pingpong() { # $1 = nom, $2 = filtre de cadrage
  local name="$1" vf="$2" d="$WORK/$1"
  mkdir -p "$d"
  # 1. aller (fichier intermédiaire quasi sans perte)
  ffmpeg -v error -y -t "$L" -i "$SRC" -vf "$vf,format=yuv420p" "${MEZZ[@]}" "$d/fwd.mp4"
  # 2. retour : chaque morceau inversé, assemblés du dernier au premier
  local n; n=$(python3 -c "import math;print(math.ceil($L/$SEG))")
  : > "$d/list.txt"
  echo "file 'fwd.mp4'" >> "$d/list.txt"
  for ((k = n - 1; k >= 0; k--)); do
    local ss; ss=$(python3 -c "print(round($k*$SEG,3))")
    ffmpeg -v error -y -ss "$ss" -t "$SEG" -i "$d/fwd.mp4" -vf reverse "${MEZZ[@]}" "$d/rev_$k.mp4"
    echo "file 'rev_$k.mp4'" >> "$d/list.txt"
  done
  ffmpeg -v error -y -f concat -safe 0 -i "$d/list.txt" -c copy "$d/pingpong.mp4"
  # 3. fichiers finaux
  ffmpeg -v error -y -i "$d/pingpong.mp4" "${TAGS[@]}" "${H264[@]}" "$OUT/$name.mp4"
  ffmpeg -v error -y -i "$d/pingpong.mp4" "${TAGS[@]}" "${HEVC[@]}" "$OUT/$name-hevc.mp4"
  ffmpeg -v error -y -i "$OUT/$name.mp4" -frames:v 1 -q:v 2 "$OUT/$name.jpg"
}

# Horizontal : cadre 16:9 à la largeur d'origine (2160 px), découpé dans l'image verticale
pingpong hero-16x9 "crop=2160:1215:0:1250"
# Vertical : image d'origine complète (2160×3840)
pingpong hero-9x16 "null"

# Versions allégées (uniquement connexion lente / économie de données)
ffmpeg -v error -y -i "$OUT/hero-16x9.mp4" -vf "scale=1920:1080:flags=lanczos,fps=30" "${TAGS[@]}" -c:v libx264 -preset slow -crf 26 -maxrate 5M -bufsize 10M "$OUT/hero-16x9-light.mp4"
ffmpeg -v error -y -i "$OUT/hero-9x16.mp4" -vf "scale=720:1280:flags=lanczos,fps=30" "${TAGS[@]}" -c:v libx264 -preset slow -crf 26 -maxrate 2.2M -bufsize 4.4M "$OUT/hero-9x16-light.mp4"

ls -la "$OUT"
for f in "$OUT"/*.mp4; do
  echo "$(basename "$f"): $(ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,bit_rate:format=duration -of csv=p=0 "$f" | tr '\n' ' ')"
done
