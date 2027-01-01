#!/bin/sh
# Teste les migrations sur un PostgreSQL jetable (aucune donnée réelle). Usage : sh supabase/tests/run.sh
set -e
HERE=$(cd "$(dirname "$0")" && pwd); BIN=$(ls -d /usr/lib/postgresql/*/bin | tail -1); D=$(mktemp -d)
cp "$HERE"/*.sql "$D"/; cp "$HERE"/../migrations/*.sql "$D"/; chmod 755 "$D"; chmod 644 "$D"/*.sql
RUN=""; [ "$(id -u)" = 0 ] && { chown postgres "$D"; RUN="runuser -u postgres --"; }
cd "$D"
$RUN $BIN/initdb -D "$D/db" -A trust >/dev/null
$RUN $BIN/pg_ctl -D "$D/db" -o "-k $D -h ''" -l "$D/log" -w start >/dev/null
trap '$RUN $BIN/pg_ctl -D "$D/db" -w stop >/dev/null' EXIT
$RUN psql -h "$D" -d postgres -q -v ON_ERROR_STOP=1 -f stubs.sql -f 001_schema.sql -f 002_security.sql -f 003_admin.sql -f 004_storage.sql
$RUN psql -h "$D" -d postgres -q -f rls.sql
