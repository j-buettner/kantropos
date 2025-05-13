#!/bin/bash

# -------------------------------- #
#           CONFIGURATION         #
# -------------------------------- #

CONTAINER_NAME="kantropos-qdrant"
BACKUP_DIR="/data/projects/kantropos/backups/qdrant"


USE_ZIP=true            # Set to false to keep backup as folder
USE_HASH_CHECK=true     # Set to false to always create backup

HASH_FILE="$BACKUP_DIR/last_storage_hash.txt"
LOG_FILE="$BACKUP_DIR/backup_log.txt"

# -------------------------------- #
#       UTILITY FUNCTIONS         #
# -------------------------------- #

# Generate a hash representing the current state of the Qdrant storage
get_storage_hash() {
  docker exec "$CONTAINER_NAME" sh -c \
    "find /qdrant/storage -type f -exec md5sum {} \; | sort | md5sum" 2>/dev/null
}

# -------------------------------- #
#        CHECK FOR CHANGES        #
# -------------------------------- #

if [ "$USE_HASH_CHECK" = true ]; then
  CURRENT_HASH=$(get_storage_hash)

  if [ -f "$HASH_FILE" ]; then
    LAST_HASH=$(cat "$HASH_FILE")
  else
    LAST_HASH=""
  fi

  if [ "$CURRENT_HASH" = "$LAST_HASH" ]; then
    # Remove previous log entry if no new backup
    sed -i '/Checked for changes, no new backup created./d' "$LOG_FILE"
    # Log current check if no change
    echo "$(date '+%Y-%m-%d %H:%M:%S') - Checked for changes, no new backup created." >> "$LOG_FILE"
    exit 0
  fi
fi

# -------------------------------- #
#         CREATE BACKUP           #
# -------------------------------- #

DATE=$(date +'%Y-%m-%d-%H-%M')
TMP_BACKUP_DIR="$BACKUP_DIR/qdrant_backup_$DATE"
ZIP_FILE="$TMP_BACKUP_DIR.zip"

mkdir -p "$BACKUP_DIR"

echo "📦 Copying data from container..."
docker cp "$CONTAINER_NAME:/qdrant/storage" "$TMP_BACKUP_DIR"

if [ "$USE_ZIP" = true ]; then
  echo "🗜 Creating ZIP archive..."
  zip -r "$ZIP_FILE" "$TMP_BACKUP_DIR"
  rm -rf "$TMP_BACKUP_DIR"
fi

# Save current hash for next comparison
if [ "$USE_HASH_CHECK" = true ]; then
  echo "$CURRENT_HASH" > "$HASH_FILE"
fi

# Log the backup creation event
echo "$(date '+%Y-%m-%d %H:%M:%S') - New backup created: $ZIP_FILE" >> "$LOG_FILE"

# -------------------------------- #
#        CLEAN UP OLD FILES       #
# -------------------------------- #

cd "$BACKUP_DIR" || exit

if [ "$USE_ZIP" = true ]; then
  BACKUPS=($(ls -t qdrant_backup_*.zip))
else
  BACKUPS=($(ls -dt qdrant_backup_* | grep -v '\.zip$'))
fi

if [ ${#BACKUPS[@]} -gt 2 ]; then
  for ((i=2; i<${#BACKUPS[@]}; i++)); do
    echo "🗑 Removing old backup: ${BACKUPS[$i]}"
    rm -rf "${BACKUPS[$i]}"
  done
fi

echo "✅ Backup complete."