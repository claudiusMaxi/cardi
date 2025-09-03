#!/bin/bash

# Database restore script for Cardi SaaS

set -e

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
BLUE='\033[0;34m'
NC='\033[0m'

print_status() {
    echo -e "${BLUE}[RESTORE]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

# Function to list available backups
list_backups() {
    print_status "Available backups:"
    echo
    ls -la ./backups/cardi_database_*.sql.gz 2>/dev/null | awk '{print NR". "$9" ("$5" bytes, "$6" "$7" "$8")"}' || echo "No database backups found"
    echo
}

# Function to restore database
restore_database() {
    local backup_file=$1
    
    if [ ! -f "$backup_file" ]; then
        print_error "Backup file not found: $backup_file"
        exit 1
    fi
    
    print_warning "This will completely replace the current database!"
    print_warning "Make sure to backup the current database before proceeding."
    read -p "Are you sure you want to continue? (yes/no): " confirm
    
    if [ "$confirm" != "yes" ]; then
        print_status "Restore cancelled"
        exit 0
    fi
    
    print_status "Stopping application services..."
    docker-compose stop backend frontend
    
    print_status "Dropping existing database..."
    docker-compose exec -T db psql -U postgres -c "DROP DATABASE IF EXISTS cardi_saas;"
    
    print_status "Creating new database..."
    docker-compose exec -T db psql -U postgres -c "CREATE DATABASE cardi_saas;"
    
    print_status "Restoring database from backup..."
    if [[ "$backup_file" == *.gz ]]; then
        gunzip -c "$backup_file" | docker-compose exec -T db psql -U postgres -d cardi_saas
    else
        docker-compose exec -T db psql -U postgres -d cardi_saas < "$backup_file"
    fi
    
    if [ $? -eq 0 ]; then
        print_success "Database restored successfully!"
    else
        print_error "Database restore failed!"
        exit 1
    fi
    
    print_status "Restarting application services..."
    docker-compose start backend frontend
    
    print_success "Restore process completed!"
}

# Main function
main() {
    echo "=== CARDI DATABASE RESTORE ==="
    echo
    
    if [ $# -eq 0 ]; then
        list_backups
        echo
        read -p "Enter the backup file path: " backup_file
    else
        backup_file=$1
    fi
    
    restore_database "$backup_file"
}

# Run main function
main "$@"