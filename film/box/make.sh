#!/bin/bash
# box/make.sh step : the 46 s film. Steps in order: pictures pages shots film
# First run ../make.sh setup and ../make.sh textures. Frames that are already there are skipped, and several of these can run at once.
set -e; cd "$(dirname "$0")/.."; PY=${PY:-venv/bin/python}; W=${W:-1280}; H=${H:-720}; SPP=${SPP:-16}
case "$1" in
pictures) node box/pictures.mjs; node box/pages.mjs; $PY box/talk.py; mkdir -p box/sfx; [ -d box/sfx/kit ] || (cd box/sfx && tar xzf "$(npm pack --silent @fastmotion/sfx@0.7.0)" && mv package kit) ;;
pages) SHOT=x1 LIST=95,148 $PY box/box.py $W $H $SPP x; [ -f box/cards/cups.png ] || { mkdir -p box/cards; $PY -c "from PIL import Image; Image.new('RGB',(1280,720)).save('box/cards/cups.png')"; }; SHOT=x2 LIST=127 $PY box/box.py $W $H $SPP x; $PY box/cards.py; for s in r1 x5; do SAME=1 SHOT=$s $PY box/box.py $W $H $SPP x; done ;;
shots) for s in x1 x2; do SHOT=$s $PY box/box.py $W $H $SPP x; done; for s in r1 x3 x5; do SHOT=$s $PY box/box.py $W $H $((SPP/2)) x; done; FR=0,97,1 DIR=rep $PY rep/report.py $W $H $SPP x ;;
film) mkdir -p out; $PY box/film.py sound box/film.wav; $PY box/film.py join "out/${2:-box.mp4}" box/film.wav; $PY joins.py "${2:-box.mp4}" 294,451,585,652,738,842 ;;
*) sed -n 2,3p "$0"; exit 1 ;;
esac
