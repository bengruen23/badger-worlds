#!/bin/bash
set -eu
for first in 101 117 133 142; do
 n=4; if ((first>=133)); then n=3; fi
 plate=art/plates/$first.png
 w=$(magick identify -format '%w' "$plate")
 for ((i=0;i<n*n;i++));do
 x=$((i%n));y=$((i/n));a=$((x*w/n));b=$((y*w/n))
 magick "$plate" -crop "$(((x+1)*w/n-a))x$(((y+1)*w/n-b))+$a+$b" +repage "art/mascots/$((first+i)).png"
 done
done
