#!/bin/sh
# Retakes the README screenshots with made-up demo data (seed.js).
# Needs Node with Playwright and Python with Pillow. Run from the repo root: sh tools/readme-shots/run.sh
set -e
R=$(pwd); D=$R/tools/readme-shots
mkdir -p $D/out
python3 -m http.server 8123 -d "$R/app" >/dev/null 2>&1 & echo $! > $D/.srv
sleep 1
for j in j-squad j-log j-clock j-play j-cw j-rest; do node $D/$j.js; done
kill $(cat $D/.srv); rm $D/.srv
python3 - <<'PY'
import glob,os
from PIL import Image
for f in glob.glob('docs/screenshots/*.jpg'):
    k=os.path.basename(f)[:-4];src='tools/readme-shots/out/%s.png'%k
    if os.path.exists(src):Image.open(src).convert('RGB').resize((618,1290),Image.LANCZOS).save(f,quality=82,optimize=True,progressive=True)
PY
echo "Updated docs/screenshots. Check them before committing."
