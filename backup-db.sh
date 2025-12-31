#!/bin/bash

# Database Backup Script for AI Web Scraper
# This script creates a backup of the PostgreSQL database

set -e

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
RED='\033[0;31m'
NC='\033[0m'

# Configuration
BACKUP_DIR="./backups"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
BACKUP_FILE="${BACKUP_DIR}/ai_scraper_backup_${TIMESTAMP}.sql"
CONTAINER_NAME="ai_scraper_db"
DB_USER="scraper_user"
DB_NAME="ai_scraper_db"

# Create backup directory if it doesn't exist
mkdir -p ${BACKUP_DIR}

echo -e "${BLUE}🗄️  Starting database backup...${NC}"

# Check if container is running
if ! docker ps | grep -q ${CONTAINER_NAME}; then
    echo -e "${RED}❌ Error: Database container is not running${NC}"
    exit 1
fi

# Create backup
docker exec ${CONTAINER_NAME} pg_dump -U ${DB_USER} ${DB_NAME} > ${BACKUP_FILE}

if [ $? -eq 0 ]; then
    echo -e "${GREEN}✅ Backup created successfully${NC}"
    echo -e "${BLUE}📁 Backup location: ${BACKUP_FILE}${NC}"
    
    # Get file size
    SIZE=$(du -h ${BACKUP_FILE} | cut -f1)
    echo -e "${BLUE}📊 Backup size: ${SIZE}${NC}"
    
    # Keep only last 7 backups
    echo -e "${BLUE}🧹 Cleaning old backups (keeping last 7)...${NC}"
    ls -t ${BACKUP_DIR}/ai_scraper_backup_*.sql | tail -n +8 | xargs -r rm
    
    echo -e "${GREEN}✅ Backup complete!${NC}"
else
    echo -e "${RED}❌ Backup failed${NC}"
    exit 1
fi
