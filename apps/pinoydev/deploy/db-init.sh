#!/bin/sh
# Runs once, when the database is first made. The app gets its own login, which owns only its own database.
set -eu
psql -v ON_ERROR_STOP=1 -v pw="$APP_PASSWORD" -U postgres <<'Q'
CREATE ROLE pinoydev LOGIN PASSWORD :'pw';
CREATE DATABASE pinoydev OWNER pinoydev;
REVOKE ALL ON DATABASE pinoydev FROM PUBLIC;
REVOKE CONNECT ON DATABASE postgres FROM PUBLIC;
Q
