#!/usr/bin/env bash
set -euo pipefail
mkdir -p _site/{castle,venice-first,venice,flight,atlas}
cp site/index.html _site/index.html
touch _site/.nojekyll
for project in castle venice-first venice flight; do
  (
    cd "projects/$project"
    if [[ ${1-} == --install ]]; then npm ci; fi
    bash build.sh
  )
done
cp projects/castle/public/index.html _site/castle/index.html
cp projects/castle/preview.jpg _site/castle/preview.jpg
for project in venice-first venice flight; do
  cp "projects/$project/dist/index.html" "projects/$project/preview.jpg" "_site/$project/"
done
(cd projects/atlas && bash build.sh)
cp projects/atlas/dist/*.html projects/atlas/preview.jpg _site/atlas/
cp audio/Venice-sound.mp3 _site/venice/
