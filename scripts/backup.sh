#!/bin/bash

# Database backup script for Cardi SaaS
# Creates compressed backups with timestamp

set -e

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

print_status() {
    echo -e "${GREEN}[BACKUP]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Configuration
BACKUP_DIR="./backups"
TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
DB_BACKUP_FILE="$BACKUP_DIR/cardi_database_$TIMESTAMP.sql"
FULL_BACKUP_FILE="$BACKUP_DIR/cardi_full_backup_$TIMESTAMP.tar.gz"
RETENTION_DAYS=30

# Create backup directory
mkdir -p $BACKUP_DIR

print_status "Starting backup process..."

# Backup database
print_status "Backing up database..."
docker-compose exec -T db pg_dump -U postgres -d cardi_saas > $DB_BACKUP_FILE

if [ $? -eq 0 ]; then
    print_status "Database backup completed: $DB_BACKUP_FILE"
else
    print_error "Database backup failed!"
    exit 1
fi

# Backup uploads and exports
print_status "Creating full backup including files..."
tar -czf $FULL_BACKUP_FILE \
    --exclude='./backups' \
    --exclude='./node_modules' \
    --exclude='./.git' \
    --exclude='./*/node_modules' \
    .

if [ $? -eq 0 ]; then
    print_status "Full backup completed: $FULL_BACKUP_FILE"
else
    print_error "Full backup failed!"
    exit 1
fi

# Compress database backup
print_status "Compressing database backup..."
gzip $DB_BACKUP_FILE

# Clean up old backups
print_status "Cleaning up backups older than $RETENTION_DAYS days..."
find $BACKUP_DIR -name "cardi_*" -type f -mtime +$RETENTION_DAYS -delete

print_status "Backup process completed successfully!"
print_status "Database backup: ${DB_BACKUP_FILE}.gz"
print_status "Full backup: $FULL_BACKUP_FILE"

# Display backup size
DB_SIZE=$(du -h "${DB_BACKUP_FILE}.gz" | cut -f1)
FULL_SIZE=$(du -h "$FULL_BACKUP_FILE" | cut -f1)

echo
echo "=== BACKUP SUMMARY ==="
echo "Database backup size: $DB_SIZE"
echo "Full backup size: $FULL_SIZE"
echo "Backup location: $BACKUP_DIR"
echo "Retention period: $RETENTION_DAYS days"

# Optional: Upload to cloud storage (uncomment and configure as needed)
# print_status "Uploading to cloud storage..."
# aws s3 cp $FULL_BACKUP_FILE s3://your-backup-bucket/cardi-backups/
# aws s3 cp "${DB_BACKUP_FILE}.gz" s3://your-backup-bucket/cardi-backups/