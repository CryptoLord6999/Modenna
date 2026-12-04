#!/usr/bin/env bash
# Full encrypted PostgreSQL snapshot. No plaintext dump is written.
set -euo pipefail
umask 077
: "${DATABASE_URL:?DATABASE_URL required}"
dest="${1:?Absolute backup directory outside repository required}"
key="${2:?Absolute passphrase file outside repository required}"
repo=$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd -P)
outside(){ [[ "$1" = /* && "$1" != "$repo" && "$1" != "$repo/"* ]]; }
[[ "$dest" = /* && "$key" = /* ]] || { echo "Use absolute paths" >&2; exit 1; }
dest=$(realpath -m "$dest"); key=$(realpath -e "$key")
outside "$dest" && outside "$key" || { echo "Backup and key must be outside repository" >&2; exit 1; }
[[ -f "$key" && "$(stat -c '%a' "$key")" = 600 && "$(wc -c < "$key")" -ge 32 ]] || { echo "Use a private 0600 random passphrase file" >&2; exit 1; }
mkdir -p "$dest"; dest=$(cd "$dest" && pwd -P)
outside "$dest" || exit 1
tmp=$(mktemp "$dest/.modenna-XXXXXX")
trap 'rm -f "$tmp"' EXIT
pg_dump --dbname="$DATABASE_URL" --format=custom --no-owner --no-acl |
 gpg --batch --yes --no-symkey-cache --pinentry-mode loopback --passphrase-file "$key" --symmetric --cipher-algo AES256 --output "$tmp"
# Decrypt and verify archive format before exposing completed encrypted file.
gpg --batch --no-symkey-cache --pinentry-mode loopback --passphrase-file "$key" --decrypt "$tmp" | { pg_restore --list >/dev/null; cat >/dev/null; }
final="$dest/modenna-$(date -u +%Y%m%dT%H%M%SZ)-${tmp##*-}.dump.gpg"
mv -- "$tmp" "$final"; trap - EXIT
printf '%s\n' "$final"
