#!/bin/bash

# AWS Deployment Script for AI Web Scraper
# This script helps deploy the application to an AWS EC2 instance

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${BLUE}========================================${NC}"
echo -e "${BLUE}AI Web Scraper - AWS Deployment${NC}"
echo -e "${BLUE}========================================${NC}"
echo ""

# Check if .env file exists
if [ ! -f .env ]; then
    echo -e "${RED}❌ Error: .env file not found!${NC}"
    echo -e "${YELLOW}Please create a .env file with your configuration.${NC}"
    exit 1
fi

# Check if required environment variables are set
echo -e "${BLUE}🔍 Checking environment variables...${NC}"

required_vars=("OPENAI_API_KEY" "SERPER_API_KEY" "SECRET_KEY" "DATABASE_URL" "FRONTEND_URL")
missing_vars=()

for var in "${required_vars[@]}"; do
    if ! grep -q "^${var}=" .env; then
        missing_vars+=("$var")
    fi
done

if [ ${#missing_vars[@]} -gt 0 ]; then
    echo -e "${RED}❌ Missing required environment variables:${NC}"
    for var in "${missing_vars[@]}"; do
        echo -e "  - ${var}"
    done
    exit 1
fi

echo -e "${GREEN}✅ All required environment variables found${NC}"
echo ""

# Build Docker images
echo -e "${BLUE}🐳 Building Docker images...${NC}"
docker-compose -f docker-compose.prod.yml build

if [ $? -eq 0 ]; then
    echo -e "${GREEN}✅ Docker images built successfully${NC}"
else
    echo -e "${RED}❌ Failed to build Docker images${NC}"
    exit 1
fi
echo ""

# Start services
echo -e "${BLUE}🚀 Starting services...${NC}"
docker-compose -f docker-compose.prod.yml up -d

if [ $? -eq 0 ]; then
    echo -e "${GREEN}✅ Services started successfully${NC}"
else
    echo -e "${RED}❌ Failed to start services${NC}"
    exit 1
fi
echo ""

# Wait for services to be ready
echo -e "${BLUE}⏳ Waiting for services to be ready...${NC}"
sleep 10

# Check service status
echo -e "${BLUE}📊 Service Status:${NC}"
docker-compose -f docker-compose.prod.yml ps
echo ""

# Check backend health
echo -e "${BLUE}🏥 Checking backend health...${NC}"
max_retries=10
retry_count=0

while [ $retry_count -lt $max_retries ]; do
    if curl -s http://localhost:8000/health > /dev/null; then
        echo -e "${GREEN}✅ Backend is healthy${NC}"
        break
    else
        retry_count=$((retry_count + 1))
        echo -e "${YELLOW}⏳ Waiting for backend... (${retry_count}/${max_retries})${NC}"
        sleep 3
    fi
done

if [ $retry_count -eq $max_retries ]; then
    echo -e "${RED}❌ Backend health check failed${NC}"
    echo -e "${YELLOW}Check logs with: docker-compose -f docker-compose.prod.yml logs backend${NC}"
fi
echo ""

# Display access information
echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}🎉 Deployment Complete!${NC}"
echo -e "${GREEN}========================================${NC}"
echo ""
echo -e "${BLUE}Access your application at:${NC}"
echo -e "  Frontend: ${GREEN}http://localhost${NC}"
echo -e "  Backend API: ${GREEN}http://localhost/api${NC}"
echo -e "  Backend Direct: ${GREEN}http://localhost:8000${NC}"
echo -e "  API Docs: ${GREEN}http://localhost:8000/docs${NC}"
echo ""
echo -e "${BLUE}Useful commands:${NC}"
echo -e "  View logs: ${YELLOW}docker-compose -f docker-compose.prod.yml logs -f${NC}"
echo -e "  Stop services: ${YELLOW}docker-compose -f docker-compose.prod.yml down${NC}"
echo -e "  Restart services: ${YELLOW}docker-compose -f docker-compose.prod.yml restart${NC}"
echo -e "  View status: ${YELLOW}docker-compose -f docker-compose.prod.yml ps${NC}"
echo ""
echo -e "${BLUE}Database backup:${NC}"
echo -e "  ${YELLOW}docker exec ai_scraper_db pg_dump -U scraper_user ai_scraper_db > backup.sql${NC}"
echo ""
