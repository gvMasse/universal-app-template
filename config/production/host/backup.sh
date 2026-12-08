#!/bin/sh
# Nightly encrypted Postgres dump. Copy the files off the server too (another region or provider):
# a backup on the same disk does not survive the disk.
set -eu

DIR=${BACKUP_DIR:-/var/backups/app}
KEEP_DAYS=${KEEP_DAYS:-14}
RECIPIENT=${BACKUP_GPG_RECIPIENT:?set the gpg key that encrypts backups}
COMPOSE="docker compose -f /opt/app/config/production/docker-compose.yml --env-file /opt/app/config/production/.env"

umask 077
mkdir -p "$DIR"
FILE="$DIR/app-$(date -u +%Y%m%dT%H%M%SZ).sql.gz.gpg"
$COMPOSE exec -T postgres pg_dump -U app_owner -d app --no-owner \
  | gzip -9 | gpg --batch --yes --encrypt --recipient "$RECIPIENT" --output "$FILE"
find "$DIR" -name 'app-*.gpg' -mtime +"$KEEP_DAYS" -delete
echo "backup written to $FILE"
