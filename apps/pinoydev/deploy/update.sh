#!/bin/bash
# Sends the code to the server and restarts the site. The database on the server is not touched.
set -euo pipefail
cd "$(dirname "$0")/.."; HOST=${HOST:-pinoydev.net} KEY=${KEY:-$HOME/.ssh/pinoydev_ed25519}
rsync -az --delete -e "ssh -i $KEY -o IdentitiesOnly=yes" --exclude node_modules --exclude data --exclude '*.db' --exclude news --exclude .env --exclude .git --exclude .DS_Store ./ deploy@$HOST:/opt/pinoydev/
ssh -i "$KEY" -o IdentitiesOnly=yes deploy@$HOST 'set -e; cd /opt/pinoydev; sudo docker build -q --pull -t pinoydev:latest . >/dev/null; sudo pinoydev-compose --progress quiet up -d --wait; sudo docker image prune -f >/dev/null; echo "site updated"'
