#!/bin/bash
# Prepares the server. Safe to run again. As root, from /opt/pinoydev.
set -euo pipefail
ENV=/etc/pinoydev.env
install -d -m 700 /var/backups/pinoydev
# Secrets are made here and never leave the server. The admin page stays closed until you run pinoydev-admin.
[ -f $ENV ] || (umask 077; printf 'CONTACT_EMAIL=support@pinoydev.net\nSECRET=%s\nDB_ROOT_PASSWORD=%s\nDB_APP_PASSWORD=%s\nADMIN_HASH=\n' "$(openssl rand -hex 32)" "$(openssl rand -hex 32)" "$(openssl rand -hex 32)" > $ENV)
cat > /usr/local/sbin/pinoydev-compose <<'R'
#!/bin/bash
exec docker compose -f /opt/pinoydev/deploy/compose.yml --env-file /etc/pinoydev.env "$@"
R
cat > /usr/local/bin/pinoydev-admin <<'A'
#!/bin/bash
# Sets the password for /admin. Only a scrambled form (scrypt) is stored.
set -euo pipefail
read -rsp 'New admin password (12 characters or more): ' P; echo; read -rsp 'Again: ' Q; echo
[ "$P" = "$Q" ] || { echo 'They do not match. Nothing changed.'; exit 1; }
[ ${#P} -ge 12 ] || { echo 'Too short. Nothing changed.'; exit 1; }
H=$(printf %s "$P" | sudo docker run --rm -i --network none pinoydev:latest node -e 'const c=require("crypto"),p=require("fs").readFileSync(0),s=c.randomBytes(16);console.log(s.toString("hex")+":"+c.scryptSync(p,s,32).toString("hex"))')
[[ $H =~ ^[0-9a-f]{32}:[0-9a-f]{64}$ ]] || { echo 'Something went wrong. Nothing changed.'; exit 1; }
sudo sed -i "s/^ADMIN_HASH=.*/ADMIN_HASH=$H/" /etc/pinoydev.env
sudo pinoydev-compose --progress quiet up -d --wait app && echo 'Done. Log in at https://www.pinoydev.net/admin'
A
cat > /usr/local/sbin/pinoydev-backup <<'B'
#!/bin/bash
# Nightly copy of the database, kept for two weeks. To restore one:
#   pinoydev-compose stop app; pinoydev-compose exec -T db pg_restore -U postgres -d pinoydev --clean --if-exists < FILE; pinoydev-compose start app
set -euo pipefail
umask 077; F=/var/backups/pinoydev/$(date +%F).dump
pinoydev-compose exec -T db pg_dump -U postgres -Fc pinoydev > "$F.tmp"
pinoydev-compose exec -T db pg_restore --list < "$F.tmp" | grep 'TABLE DATA public startups' >/dev/null; mv "$F.tmp" "$F"
find /var/backups/pinoydev -name '*.dump' -mtime +14 -delete
B
chmod 755 /usr/local/sbin/pinoydev-compose /usr/local/sbin/pinoydev-backup /usr/local/bin/pinoydev-admin
printf 'PATH=/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin\n30 18 * * * root pinoydev-backup\n' > /etc/cron.d/pinoydev; chmod 644 /etc/cron.d/pinoydev
# Once certbot has edited the live copy it is left alone.
if ! grep -qs 'managed by Certbot' /etc/nginx/sites-available/pinoydev; then
  cp deploy/nginx.conf /etc/nginx/sites-available/pinoydev; ln -sf ../sites-available/pinoydev /etc/nginx/sites-enabled/pinoydev; rm -f /etc/nginx/sites-enabled/default
fi
# HTTPS requests for any other name are refused.
printf 'server {\n    listen 443 ssl http2 default_server;\n    listen [::]:443 ssl http2 default_server;\n    server_name _;\n    ssl_reject_handshake on;\n}\n' > /etc/nginx/conf.d/00-reject-unknown.conf
nginx -t; systemctl reload nginx; echo 'host ready'
