# join.sh film.mp4 sound.wav part part ... : links the parts in order into a new folder, then makes one film. Removes nothing.
B=$(cd "$(dirname "$0")" && pwd); O=$1; W=$2; shift 2
Q=$B/rough/seq_${O%.mp4}; mkdir "$Q" || exit 1; n=0
for s in "$@"; do c=0; for f in "$B"/rough/$s/*.jpg; do ln -s "$f" "$Q/$(printf %05d $n).jpg"; n=$((n+1)); c=$((c+1)); done; echo $s $c; done; echo frames $n
ffmpeg -y -loglevel error -framerate 24 -i "$Q/%05d.jpg" -i "$B/rough/$W" -c:v libx264 -preset medium -crf 20 -pix_fmt yuv420p -movflags +faststart -c:a aac -b:a 128k -shortest "$B/out/$O"
ls -la "$B/out/$O" | awk '{print $5,$9}'; ffprobe -v error -show_entries format=duration:stream=codec_type,width,height,r_frame_rate,nb_frames -of csv=p=0 "$B/out/$O"
