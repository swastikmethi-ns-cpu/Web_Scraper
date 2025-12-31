#!/bin/bash

# AI Web Scraper Local Setup Script (Without Docker)

echo "🚀 Setting up AI Web Scraper (Local Development)..."

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if Python is installed
if ! command -v python3 &> /dev/null; then
    echo -e "${RED}❌ Python 3 is not installed. Please install Python 3.11+${NC}"
    exit 1
fi

echo -e "${GREEN}✅ Python found: $(python3 --version)${NC}"

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo -e "${RED}❌ Node.js is not installed. Please install Node.js 18+${NC}"
    exit 1
fi

echo -e "${GREEN}✅ Node.js found: $(node --version)${NC}"

# Check if PostgreSQL is installed
if ! command -v psql &> /dev/null; then
    echo -e "${YELLOW}⚠️  PostgreSQL client not found. Make sure PostgreSQL is installed and running.${NC}"
fi

# Check if .env file exists
if [ ! -f .env ]; then
    echo -e "${RED}❌ .env file not found. Please create one from the template.${NC}"
    exit 1
fi

echo -e "${GREEN}✅ Environment file found${NC}"

# Backend Setup
echo -e "${BLUE}🐍 Setting up Python backend...${NC}"

# Create virtual environment if it doesn't exist
if [ ! -d "venv" ]; then
    echo -e "${BLUE}Creating virtual environment...${NC}"
    python3 -m venv venv
fi

# Activate virtual environment
echo -e "${BLUE}Activating virtual environment...${NC}"
source venv/bin/activate

# Install Python dependencies
echo -e "${BLUE}Installing Python dependencies...${NC}"
pip install -r requirements.txt

echo -e "${GREEN}✅ Backend setup complete${NC}"

# Frontend Setup
echo -e "${BLUE}⚛️  Setting up React frontend...${NC}"

cd frontend

# Install Node dependencies
if [ ! -d "node_modules" ]; then
    echo -e "${BLUE}Installing Node dependencies...${NC}"
    npm install
else
    echo -e "${GREEN}✅ Node modules already installed${NC}"
fi

cd ..

echo -e "${GREEN}✅ Frontend setup complete${NC}"

# Create necessary directories
echo -e "${BLUE}📁 Creating necessary directories...${NC}"
mkdir -p vector_store_index

echo ""
echo -e "${GREEN}🎉 Setup complete!${NC}"
echo ""
echo -e "${BLUE}To start the application:${NC}"
echo ""
echo -e "${YELLOW}1. Start PostgreSQL (if not running)${NC}"
echo ""
echo -e "${YELLOW}2. Start the backend (in one terminal):${NC}"
echo -e "   source venv/bin/activate"
echo -e "   uvicorn fast_app:app --reload --host 0.0.0.0 --port 8000"
echo ""
echo -e "${YELLOW}3. Start the frontend (in another terminal):${NC}"
echo -e "   cd frontend"
echo -e "   npm run dev"
echo ""
echo -e "${BLUE}Access the application at:${NC}"
echo -e "  Frontend: ${GREEN}http://localhost:3000${NC}"
echo -e "  Backend API: ${GREEN}http://localhost:8000${NC}"
echo ""
