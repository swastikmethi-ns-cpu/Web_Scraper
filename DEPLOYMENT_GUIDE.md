# AI Web Scraper - Deployment Guide

## Quick Start Options

### Option 1: Docker Compose (Recommended)

The easiest way to run the entire stack:

```bash
# Make setup script executable
chmod +x setup.sh

# Run setup
./setup.sh
```

This will:
- Start PostgreSQL database
- Start FastAPI backend
- Start React frontend
- Start Nginx reverse proxy

Access at: **http://localhost**

### Option 2: Local Development

For development without Docker:

```bash
# Make setup script executable
chmod +x setup_local.sh

# Run setup
./setup_local.sh
```

Then follow the instructions to start backend and frontend separately.

## Detailed Setup Instructions

### Prerequisites

#### For Docker Deployment
- Docker 20.10+
- Docker Compose 2.0+

#### For Local Development
- Python 3.11+
- Node.js 18+
- PostgreSQL 15+
- Ollama with models:
  - `llama3.2:3b`
  - `snowflake-arctic-embed:latest`

### Environment Configuration

1. **Update `.env` file** with secure values:

```env
# IMPORTANT: Change these values!
SECRET_KEY=generate-a-secure-random-key-at-least-32-characters-long
DATABASE_URL=postgresql://scraper_user:scraper_password@localhost:5432/ai_scraper_db
SERPER_API_KEY=your-actual-serper-api-key
```

To generate a secure SECRET_KEY:
```bash
python -c "import secrets; print(secrets.token_urlsafe(32))"
```

2. **Frontend environment** (frontend/.env):
```env
VITE_API_URL=http://localhost/api
```

### Database Setup

#### With Docker
Database is automatically created and initialized.

#### Without Docker
```bash
# Create database
createdb ai_scraper_db

# Or using psql
psql -U postgres
CREATE DATABASE ai_scraper_db;
CREATE USER scraper_user WITH PASSWORD 'scraper_password';
GRANT ALL PRIVILEGES ON DATABASE ai_scraper_db TO scraper_user;
\q

# Initialize tables
python init_db.py
```

### Running the Application

#### With Docker Compose

```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down

# Rebuild after changes
docker-compose up -d --build
```

#### Without Docker

**Terminal 1 - Backend:**
```bash
source venv/bin/activate
uvicorn fast_app:app --reload --host 0.0.0.0 --port 8000
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

**Terminal 3 - Nginx (Optional):**
```bash
nginx -c $(pwd)/nginx.conf
```

### Accessing the Application

- **With Docker/Nginx**: http://localhost
- **Without Nginx**: 
  - Frontend: http://localhost:3000
  - Backend: http://localhost:8000
  - API Docs: http://localhost:8000/docs

## Architecture Overview

```
┌─────────────────────────────────────────────────────────┐
│                    Nginx (Port 80)                      │
│                   Reverse Proxy                         │
└─────────────┬───────────────────────┬───────────────────┘
              │                       │
              │                       │
    ┌─────────▼─────────┐   ┌────────▼──────────┐
    │   React Frontend  │   │  FastAPI Backend  │
    │    (Port 3000)    │   │   (Port 8000)     │
    │                   │   │                   │
    │  - React Router   │   │  - JWT Auth       │
    │  - Framer Motion  │   │  - SQLAlchemy     │
    │  - TailwindCSS    │   │  - LangChain      │
    │  - Radix UI       │   │  - Ollama         │
    └───────────────────┘   └─────────┬─────────┘
                                      │
                            ┌─────────▼─────────┐
                            │   PostgreSQL      │
                            │   (Port 5432)     │
                            │                   │
                            │  - Users          │
                            │  - Scrape History │
                            └───────────────────┘
```

## API Endpoints

### Authentication
- `POST /signup` - Register new user
- `POST /token` - Login (returns JWT token)
- `GET /me` - Get current user info

### Scraping Operations
- `POST /scrape` - Scrape website or search results
  ```json
  {
    "input": "https://example.com",
    "mode": "auto",
    "max_pages": 20,
    "max_results": 10,
    "headless": true
  }
  ```

- `POST /parse` - Parse content with AI
  ```json
  {
    "content": "scraped content here",
    "parse_description": "Extract all email addresses"
  }
  ```

- `POST /qa` - Ask questions about content
  ```json
  {
    "content": "scraped content here",
    "question": "What is this about?"
  }
  ```

- `GET /history` - Get user's scraping history

### Health Check
- `GET /health` - Service health status

## Frontend Routes

- `/` - Redirects to dashboard or login
- `/login` - User login page
- `/signup` - User registration page
- `/dashboard` - Main dashboard (protected)
- `/scraper` - Web scraping interface (protected)
- `/parser` - Content parsing interface (protected)
- `/qa` - Q&A system interface (protected)
- `/history` - Scraping history (protected)

## Security Features

1. **Password Security**
   - Bcrypt hashing
   - Salted passwords
   - No plaintext storage

2. **Authentication**
   - JWT tokens
   - Token expiration (30 minutes default)
   - Secure token storage

3. **API Security**
   - Protected endpoints
   - CORS configuration
   - SQL injection prevention

4. **Environment Security**
   - Secret keys in .env
   - No hardcoded credentials
   - .gitignore for sensitive files

## Troubleshooting

### Backend Issues

**Database connection failed:**
```bash
# Check if PostgreSQL is running
docker-compose ps postgres
# or
pg_isready -U scraper_user

# Check logs
docker-compose logs postgres
```

**Import errors:**
```bash
# Reinstall dependencies
pip install -r requirements.txt
```

**Ollama models not found:**
```bash
# Pull required models
ollama pull llama3.2:3b
ollama pull snowflake-arctic-embed:latest
```

### Frontend Issues

**Build errors:**
```bash
cd frontend
rm -rf node_modules package-lock.json
npm install
```

**API connection issues:**
- Check VITE_API_URL in frontend/.env
- Verify backend is running
- Check CORS settings in fast_app.py

### Docker Issues

**Port conflicts:**
```bash
# Check what's using the ports
lsof -i :80
lsof -i :3000
lsof -i :8000
lsof -i :5432

# Stop conflicting services or change ports in docker-compose.yml
```

**Container won't start:**
```bash
# View logs
docker-compose logs [service-name]

# Rebuild
docker-compose down
docker-compose up -d --build
```

### Nginx Issues

**502 Bad Gateway:**
- Check if backend/frontend containers are running
- Verify upstream server names in nginx.conf
- Check container networking

## Performance Optimization

### Backend
- Use connection pooling for database
- Implement caching for frequent queries
- Use async operations where possible

### Frontend
- Enable code splitting
- Optimize images and assets
- Use React.memo for expensive components

### Database
- Add indexes on frequently queried columns
- Regular VACUUM and ANALYZE
- Monitor query performance

## Monitoring

### Health Checks
```bash
# Backend health
curl http://localhost:8000/health

# Database health
docker-compose exec postgres pg_isready
```

### Logs
```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f backend
docker-compose logs -f frontend
docker-compose logs -f postgres
```

## Backup and Recovery

### Database Backup
```bash
# Backup
docker-compose exec postgres pg_dump -U scraper_user ai_scraper_db > backup.sql

# Restore
docker-compose exec -T postgres psql -U scraper_user ai_scraper_db < backup.sql
```

### Volume Backup
```bash
# Backup volume
docker run --rm -v ai-web-scraper_postgres_data:/data -v $(pwd):/backup alpine tar czf /backup/postgres_data.tar.gz /data

# Restore volume
docker run --rm -v ai-web-scraper_postgres_data:/data -v $(pwd):/backup alpine tar xzf /backup/postgres_data.tar.gz -C /
```

## Production Deployment

### Additional Considerations

1. **Use HTTPS**
   - Add SSL certificates to nginx
   - Update nginx.conf for SSL
   - Force HTTPS redirects

2. **Environment Variables**
   - Use strong SECRET_KEY
   - Secure database credentials
   - Restrict CORS origins

3. **Database**
   - Use managed PostgreSQL service
   - Enable backups
   - Set up replication

4. **Monitoring**
   - Set up logging aggregation
   - Add application monitoring
   - Configure alerts

5. **Scaling**
   - Use load balancer
   - Scale backend horizontally
   - Use CDN for frontend

## Support

For issues and questions:
1. Check this guide
2. Review logs
3. Check API documentation at http://localhost:8000/docs
4. Review README_FRONTEND.md

## License

MIT License
