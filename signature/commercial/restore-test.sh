#!/usr/bin/env bash
# CI-only disposable database. Never run against production.
set -euo pipefail
umask 077
: "${DATABASE_URL:?DATABASE_URL required}"
[[ "$DATABASE_URL" = postgresql://modenna:local_ci_only@localhost:5432/modenna ]] || { echo "Disposable CI database required" >&2; exit 1; }
dir=$(mktemp -d)
export GNUPGHOME="$dir/gnupg"
mkdir -m 700 "$GNUPGHOME"
trap 'rm -rf "$dir"' EXIT
openssl rand -hex 32 > "$dir/key"
openssl rand -hex 32 > "$dir/wrong"
chmod 600 "$dir/key" "$dir/wrong"
if bash signature/commercial/backup.sh "$PWD" "$dir/key" >/dev/null 2>&1; then echo "Unsafe backup destination accepted"; exit 1; fi
file=$(bash signature/commercial/backup.sh "$dir" "$dir/key")
test -s "$file"
if gpg --batch --no-symkey-cache --pinentry-mode loopback --passphrase-file "$dir/wrong" --decrypt "$file" >/dev/null 2>&1; then echo "Wrong key accepted"; exit 1; fi
# Truncation must fail authentication, even if a partial plaintext is emitted.
head -c -32 "$file" > "$dir/truncated"
if gpg --batch --no-symkey-cache --pinentry-mode loopback --passphrase-file "$dir/key" --decrypt "$dir/truncated" >/dev/null 2>&1; then echo "Truncated ciphertext accepted"; exit 1; fi
gpg --batch --no-symkey-cache --pinentry-mode loopback --passphrase-file "$dir/key" --output "$dir/verified.dump" --decrypt "$file"
pg_restore --list "$dir/verified.dump" >/dev/null
psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -c 'CREATE DATABASE modenna_signature_restore'
restore_url="${DATABASE_URL%/modenna}/modenna_signature_restore"
pg_restore --exit-on-error --no-owner --no-acl --dbname="$restore_url" "$dir/verified.dump"
for table in cloud_users cloud_sessions cloud_orders cloud_revisions cloud_audit cloud_publications cloud_publication_events director_cash director_subscription_events pilot_guests signature_recovery signature_rate; do
  for url in "$DATABASE_URL" "$restore_url"; do
    psql "$url" -v ON_ERROR_STOP=1 -Atc "SELECT count(*), coalesce(md5(string_agg(md5(to_jsonb(t)::text),',' ORDER BY md5(to_jsonb(t)::text))), '') FROM $table t"
  done > "$dir/$table"
  [[ "$(head -n1 "$dir/$table")" = "$(tail -n1 "$dir/$table")" ]]
  printf 'Restored and verified %s\n' "$table"
done
for table in cloud_orders cloud_revisions cloud_publications director_cash director_subscription_events pilot_guests signature_recovery signature_rate; do
  test "$(psql "$restore_url" -Atc "SELECT count(*) FROM $table")" -gt 0
done
printf 'PASS encrypted backup and authenticated restore\n'
