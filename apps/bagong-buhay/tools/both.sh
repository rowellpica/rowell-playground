#!/bin/bash
# Builds, then checks types, runs the tests and plays the game at both screen sizes, all at once.
S=${1:-shots}; mkdir -p "$S"; npx vite build > "$S/build.log" 2>&1 < /dev/null || { tail -15 "$S/build.log"; exit 1; }
npx tsc --noEmit > "$S/tsc.log" 2>&1 < /dev/null &
npx vitest run > "$S/test.log" 2>&1 < /dev/null &
node tools/playthrough.mjs "$S" > "$S/play.log" 2>&1 < /dev/null &
wait; head -20 "$S/tsc.log"; grep -E 'Tests|FAIL|Error' "$S/test.log"; cat "$S/play.log"
