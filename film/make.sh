#!/bin/bash
# make.sh step : makes the film from this folder. Steps in order: setup textures shots pages report film
# Pictures that are already there are skipped by shots and report, so both can be stopped and started again.
# W H SPP: size and quality of the 3D. SCALE: size of the captured pages (default 1280x720, SCALE=1 is 1920x1080).
set -e; cd "$(dirname "$0")"; mkdir -p prints out rough look1 rep/tex
PY=${PY:-venv/bin/python}; W=${W:-1280}; H=${H:-720}; SPP=${SPP:-10}
case "$1" in
setup)
  uv venv -q --python 3.13 venv; uv pip install -q --python venv/bin/python bpy==5.3.1 numpy scipy fonttools pillow; (cd .. && npm install --no-audit --no-fund) ;;
textures)
  node prints.mjs; node print0.mjs; node stamp.mjs
  for m in sharp blur; do node page2.mjs "$PWD/eye2.html" "$PWD/prints/eye2-$m.png" "?mode=$m" 3 > /dev/null; done
  for p in full a b c d e; do node rep/export.cjs $p; done
  node rep/words.cjs; $PY rep/textures.py
  [ -f out/steel-wide.png ] || CAMX=1.7 $PY steel.py 1920 1080 40 "$PWD/out/steel-wide.png" ;;
shots)
  for s in shot1 shot3 shot5 shot6; do $PY $s.py $W $H $SPP x; done ;;
report)
  for k in 0 1 2; do FR=$k,900,3 DIR=rep $PY rep/report.py $W $H $SPP x & done; wait ;;
pages)
  node cut.mjs "plain.html?s=s1&dur=7.5&e0=2.5&cap0=我要跟大家介紹%20101%20那顆球&cap=這份要改成給主管看" t1 0 180
  node cut.mjs "record_t.html?cap=12%20強冠軍賽也做一份" t2 0 180
  node cut.mjs "plain.html?s=s5&dur=9.375&cap=家長日要跟家長講近視" t5 0 240
  node cut.mjs "eye_t.html?at=top&cap=行銷課要報告手搖飲" t6 0 180
  node cut.mjs "plain.html?s=s3&dur=7.5&cap=幫我做一份晶圓代工的產業報告" t3 0 180
  node cut.mjs "rep_t.html?s=rep" t7 0 900 ;;
film)
  $PY click2.py; bash join.sh "${2:-film.mp4}" click2.wav t1 t2 t5 t6 t3 t7; $PY joins.py "${2:-film.mp4}" ;;
*) sed -n 2,4p "$0"; exit 1 ;;
esac
