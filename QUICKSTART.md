# AI Web Scraper - Quick Start Guide

## 🚀 Get Started in 3 Steps

### Step 1: Configure Environment

Edit `.env` file and update these critical values:

```env
# Generate a secure key with: python -c "import secrets; print(secrets.token_urlsafe(32))"
SECRET_KEY=your-secure-secret-key-here

# Your Serper API key (get from https://serper.dev)
SERPER_API_KEY=your-serper-api-key
```

### Step 2: Choose Your Setup Method

#### Option A: Docker (Easiest) ⭐

```bash
# Make script executable
chmod +x setup.sh

# Run setup
./setup.sh
```

Access at: **http://localhost**

#### Option B: Local Development

```bash
# Make script executable
chmod +x setup_local.sh

# Run setup
./setup_local.sh

# Then start services:
# Terminal 1 - Backend
source venv/bin/activate
uvicorn fast_app:app --reload --host 0.0.0.0 --port 8000

# Terminal 2 - Frontend
cd frontend
npm run dev
```

Access at: **http://localhost:3000**

### Step 3: Start Using

1. **Sign Up**: Create your account at the signup page
2. **Scrape**: Go to Scraper page and enter a URL or search query
3. **Parse**: Extract specific data from scraped content
4. **Ask**: Use Q&A to ask questions about your content
5. **History**: View all your past scraping activities

## 📚 Key Features

- 🔐 **Secure Authentication** - JWT-based user authentication
- 🌐 **Smart Scraping** - Auto-detect URLs vs search queries
- 🤖 **AI Parsing** - Extract structured data with AI
- 💬 **Q&A System** - Ask questions about scraped content
- 📊 **History Tracking** - View all your scraping activities
- 🎨 **Modern UI** - Beautiful, animated React interface

## 🛠️ Tech Stack

**Frontend**: React, TailwindCSS, Framer Motion, Radix UI  
**Backend**: FastAPI, PostgreSQL, SQLAlchemy, JWT  
**AI**: Ollama, LangChain, RAG  
**Infrastructure**: Docker, Nginx

## 📖 Documentation

- **README_FRONTEND.md** - Comprehensive feature documentation
- **DEPLOYMENT_GUIDE.md** - Detailed deployment and troubleshooting
- **API Docs** - http://localhost:8000/docs (when backend is running)

## 🆘 Quick Troubleshooting

**Can't connect to database?**
```bash
# Check if PostgreSQL is running
docker-compose ps postgres
```

**Frontend won't load?**
```bash
# Check if backend is running
curl http://localhost:8000/health
```

**Docker issues?**
```bash
# View logs
docker-compose logs -f

# Restart services
docker-compose down
docker-compose up -d
```

## 🎯 Next Steps

1. Customize the UI colors in `frontend/src/index.css`
2. Add more AI models in `config.py`
3. Configure production settings for deployment
4. Set up SSL certificates for HTTPS
5. Add monitoring and logging

## 📝 Important Notes

- **SECRET_KEY**: Must be at least 32 characters for security
- **Ollama**: Required models: `llama3.2:3b`, `snowflake-arctic-embed:latest`
- **Ports**: 80 (nginx), 3000 (frontend), 8000 (backend), 5432 (postgres)
- **Database**: Auto-initialized on first run with Docker

## 🔗 Useful Commands

```bash
# Docker
docker-compose up -d          # Start services
docker-compose down           # Stop services
docker-compose logs -f        # View logs
docker-compose ps             # Check status

# Database
docker-compose exec postgres psql -U scraper_user ai_scraper_db

# Backend
source venv/bin/activate      # Activate venv
python init_db.py             # Initialize database

# Frontend
cd frontend
npm install                   # Install dependencies
npm run dev                   # Start dev server
npm run build                 # Build for production
```

Enjoy your AI-powered web scraper! 🎉
