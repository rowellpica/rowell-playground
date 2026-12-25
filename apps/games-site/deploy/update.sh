#!/bin/bash
# Builds the site and sends it to the server. PinoyDev's own site on the same server is not touched.
set -euo pipefail
cd "$(dirname "$0")/.."; KEY=${KEY:-$HOME/.ssh/pinoydev_ed25519} HOST=deploy@pinoydev.net
node build.mjs
rsync -rlptz --delete --chmod=Du=rwx,Dgo=rx,Fu=rw,Fgo=r --rsync-path="sudo rsync" -e "ssh -i $KEY -o IdentitiesOnly=yes" dist/ $HOST:/var/www/games/
echo "games site updated"
