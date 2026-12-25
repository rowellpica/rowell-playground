#!/bin/bash
# Quick look at the people after a change: f.sh <folder> <sets> [body|hair]
o=$1; mkdir -p $o; npx tsc --noEmit | head & npx vite build 2>&1 | grep -iE 'error|✗'
node tools/faces.mjs $o $2; case "$3" in body) node tools/lookbook.mjs $o;; hair) node tools/lookbook.mjs $o hair;; esac; wait
T="python3 $o/../tile.py"; cd $o; for s in $(echo $2 | fold -w1); do $T F$s.png 4 480 $s??.png & done
[ "$3" = body ] && $T B.png 1 1500 look-0-row1.png look-1-row2.png & [ "$3" = hair ] && { $T W.png 4 480 who-*.png & $T H.png 4 600 hair-*.png; } & wait
