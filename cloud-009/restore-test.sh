#!/usr/bin/env bash
set -euo pipefail
umask 077
dir=$(mktemp -d)
trap 'rm -rf "$dir"' EXIT
if bash cloud-006/backup.sh "$PWD" >/dev/null 2>&1; then echo "Unsafe backup destination accepted"; exit 1; fi
file=$(bash cloud-006/backup.sh "$dir")
psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -c 'CREATE DATABASE modenna_restore'
restore_url="$(printf '%s' "$DATABASE_URL" | sed 's@/modenna$@/modenna_restore@')"
[[ "$restore_url" != "$DATABASE_URL" ]]
pg_restore --exit-on-error --no-owner --no-acl --dbname="$restore_url" "$file"
for table in cloud_users cloud_sessions cloud_orders cloud_revisions cloud_audit cloud_publications cloud_publication_events director_cash director_subscription_events; do
  for url in "$DATABASE_URL" "$restore_url"; do
    psql "$url" -v ON_ERROR_STOP=1 -Atc "SELECT count(*), coalesce(md5(string_agg(md5(to_jsonb(t)::text),',' ORDER BY md5(to_jsonb(t)::text))), '') FROM $table t"
  done > "$dir/$table"
  [[ "$(head -n1 "$dir/$table")" = "$(tail -n1 "$dir/$table")" ]]
  printf 'Restored and verified %s\n' "$table"
done
test "$(psql "$restore_url" -Atc 'SELECT count(*) FROM cloud_publications')" -gt 0
test "$(psql "$restore_url" -Atc 'SELECT count(*) FROM director_cash')" -gt 0
test "$(psql "$restore_url" -Atc 'SELECT count(*) FROM director_subscription_events')" -gt 0
