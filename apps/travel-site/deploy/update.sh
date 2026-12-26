#!/bin/bash
# Tests, then sends the site, script and daily job to the server. Saved fares, the key and the other sites are not touched.
set -euo pipefail
cd "$(dirname "$0")/.."; KEY=${KEY:-$HOME/.ssh/pinoydev_ed25519} HOST=deploy@pinoydev.net
P=(); for t in tests/test_*.py; do python3 -W ignore -m unittest -q "$t" & P+=($!); done; for p in "${P[@]}"; do wait "$p"; done
S=(-i "$KEY" -o IdentitiesOnly=yes); R=(rsync -rlptz --chmod=Du=rwx,Dgo=rx,Fu=rw,Fgo=r --rsync-path="sudo rsync" -e "ssh ${S[*]}")
"${R[@]}" --delete --exclude data --exclude .DS_Store site/ $HOST:/var/www/travel/
"${R[@]}" --exclude __pycache__ fares.py admin deploy $HOST:/opt/travel/
# Country lookup files (NRO, CC BY 4.0), shared with PinoyDev. Without them countries are left blank.
G=../pinoydev/node_modules/@ip-location-db/geo-whois-asn-country
[ ! -d $G ] || "${R[@]}" $G/NRO_LICENSE $G/geo-whois-asn-country-ipv4-num.csv $G/geo-whois-asn-country-ipv6-num.csv $HOST:/opt/travel/geo/
ssh "${S[@]}" $HOST 'sudo bash -euo pipefail' <<'R'
chown -R root:root /opt/travel /var/www/travel
id travel >/dev/null 2>&1 || useradd --system --home-dir /nonexistent --shell /usr/sbin/nologin travel
install -d -m 755 -o travel -g travel /var/lib/travel
cd /opt/travel/deploy
# The key used to be in /etc/travel.env. Move it once; the old file goes only after the new one is saved.
if [ -f /etc/travel.env ] && [ ! -f /var/lib/travel/keys.json ]; then
  sed -n 's/^SERPAPI_KEY=//p' /etc/travel.env | sudo -u travel env FARES_FILE=/var/lib/travel/fares.json python3 -I /opt/travel/fares.py --set-key && rm /etc/travel.env && echo 'key moved'
fi
install -m 755 travel-key travel-check travel-admin /usr/local/bin/
install -m 644 travel-fares.service travel-fares.timer travel-admin.service /etc/systemd/system/
systemctl daemon-reload; systemctl enable --now --quiet travel-fares.timer travel-admin.service; systemctl restart travel-admin.service
install -m 644 nginx-admin.conf /etc/nginx/snippets/travel-admin.conf
install -m 644 nginx-http.conf /etc/nginx/conf.d/travel-limit.conf
# Once certbot has edited the live copy only the line for the private page is added, once.
if ! grep -qs 'managed by Certbot' /etc/nginx/sites-available/travel; then
  install -m 644 nginx.conf /etc/nginx/sites-available/travel; ln -sfn ../sites-available/travel /etc/nginx/sites-enabled/travel
elif ! grep -q travel-admin.conf /etc/nginx/sites-available/travel; then
  sed -i "/location = \/data\/fares.json/a\    include /etc/nginx/snippets/travel-admin.conf;" /etc/nginx/sites-available/travel
fi
nginx -t 2>&1 | tail -1; systemctl reload nginx
R
echo "travel site updated"
