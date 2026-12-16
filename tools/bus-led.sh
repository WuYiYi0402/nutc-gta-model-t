#!/bin/sh
# Rebuild the rear LED sprite sheets in src/bus-led from the source GIFs in tools/art/bus-led.
# Each sheet is 4 frames wide, 480 x 105 px per frame, cropped to the lit band of the 1920 x 1080 GIF.
set -e
cd "$(dirname "$0")/.."
sheet() {
  rows=$(( ($3 + 3) / 4 ))
  ffmpeg -v error -y -i tools/art/bus-led/$1.gif -filter_complex \
    "color=black:s=1920x1080[bg];[bg][0:v]overlay=shortest=1,crop=1920:420:0:330,select='not(mod(n\,$2))',scale=480:105:flags=area,tile=4x$rows" \
    -frames:v 1 -c:v libwebp -quality 82 src/bus-led/$1.webp
}
# name, keep every Nth source frame, resulting frame count
sheet alight 3 48
sheet left 2 12
sheet right 2 12
sheet brake 1 3
sheet caution 1 6
