#!/usr/bin/env bash
# Generate small display copies only. The originals stay available for zoom/print.
set -eu
umask 022
cd "$(dirname "$0")/.."
out=assets/previews
mkdir -p "$out"
for image in assets/*.jpg assets/[0-9][0-9][0-9][0-9]/*.jpg; do
  name=$(basename "$image" .jpg)
  # Normalize the two source resolutions and remove the unused paper margins.
  convert "$image" -resize 1275x1688! -crop 1060x1520+107+110 +repage -strip \
    \( +clone -quality 81 -write "$out/$name.webp" +delete \) \
    -resize 640x -quality 78 "$out/$name-small.webp"
done
# Both editions share the same monthly Panch Gaurav photos.
for image in assets/2027/*.jpg; do
  name=$(basename "$image" .jpg)
  convert "$image" -crop 548x350+121+1177 +repage -resize 212x -strip -quality 42 "$out/${name##*_}.webp"
done
convert assets/2027/*Jan.jpg -crop 87x128+594+118 +repage -strip -quality 70 "$out/emblem.webp"
convert assets/2027/*Jan.jpg -crop 172x92+552+1531 +repage -resize 112x -strip -quality 65 "$out/mark.webp"
convert assets/articleimage/bci.png -resize '960x>' -strip -quality 78 "$out/bci.webp"
convert assets/articleimage/rajasthan-ras-exam-2026-complete-guide.jpg -resize '960x>' -strip -quality 78 "$out/ras.webp"

chmod 644 "$out"/*.webp
