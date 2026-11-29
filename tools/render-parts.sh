#!/usr/bin/env bash
# Render 3D bagian lampu + lima edisi, lalu kompres ke JPG untuk web.
#   bash tools/render-parts.sh            # semua (±1,5 jam di CPU 4 core)
#   bash tools/render-parts.sh convert    # hanya ubah PNG yang sudah ada ke JPG
# Butuh: blender (apt install blender), ffmpeg.
set -euo pipefail
cd "$(dirname "$0")/.."
DIR=assets/img/parts
if [ "${1:-}" != "convert" ]; then
  blender -b -P tools/render-parts.py -- editions
  blender -b -P tools/render-parts.py -- parts
fi
# Blender dari apt tidak punya denoiser: bintik sisa sampel dihaluskan dengan
# filter nlmeans ffmpeg (ringan, tepi bentuk tetap tajam).
for f in "$DIR"/*.png; do
  ffmpeg -loglevel error -y -i "$f" -vf "nlmeans=s=2.2:p=5:r=9" -q:v 3 "${f%.png}.jpg"
  rm "$f"
done
du -sh "$DIR"
