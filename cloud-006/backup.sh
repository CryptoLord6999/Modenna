#!/usr/bin/env bash
set -euo pipefail
umask 077
: "${DATABASE_URL:?DATABASE_URL required}"
dest="${1:?Provide an absolute destination outside the repository}"
[[ "$dest" = /* ]] || { echo "Use an absolute destination" >&2; exit 1; }
repo=$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd -P)
dest=$(realpath -m "$dest")
case "$dest/" in "$repo/"*) echo "Backup must be outside repository" >&2; exit 1;; esac
mkdir -p "$dest"
dest=$(cd "$dest" && pwd -P)
case "$dest/" in "$repo/"*) echo "Backup must be outside repository" >&2; exit 1;; esac
file=$(mktemp "$dest/modenna-$(date -u +%Y%m%dT%H%M%SZ)-XXXXXX")
trap 'rm -f "$file"' EXIT
pg_dump --dbname="$DATABASE_URL" --format=custom --no-owner --no-acl --file="$file"
pg_restore --list "$file" >/dev/null
mv "$file" "$file.dump"
trap - EXIT
printf '%s\n' "$file.dump"
