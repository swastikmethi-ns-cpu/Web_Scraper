# AI Web Scraper - Full Stack Application

A modern, full-stack AI-powered web scraping application with React frontend, FastAPI backend, PostgreSQL database, and nginx reverse proxy.

## Features

- 🔐 **User Authentication**: Secure signup/signin with JWT tokens
- 🌐 **Web Scraping**: Intelligent web crawling with auto-detection of URLs vs search queries
- 📝 **Content Parsing**: AI-powered extraction of structured data from scraped content
- 💬 **Q&A System**: Ask questions about scraped content using RAG (Retrieval Augmented Generation)
- 📊 **History Tracking**: View all your past scraping activities
- 🎨 **Modern UI**: Beautiful, responsive interface with smooth animations using Framer Motion
- 🔄 **Real-time Updates**: Live scraping progress and results
- 🐳 **Docker Support**: Easy deployment with Docker Compose
- 🔒 **Secure**: Environment-based configuration with secret management

## Tech Stack

### Frontend
- **React 18** with Vite
- **TailwindCSS** for styling
- **Framer Motion** for animations
- **Radix UI** for accessible components
- **React Router** for navigation
- **Axios** for API calls
- **Lucide React** for icons

### Backend
- **FastAPI** for REST API
- **PostgreSQL** for database
- **SQLAlchemy** for ORM
- **JWT** for authentication
- **Ollama** for AI/LLM integration
- **LangChain** for RAG implementation
- **Selenium/Playwright** for web scraping

### Infrastructure
- **Nginx** as reverse proxy
- **Docker & Docker Compose** for containerization

## Prerequisites

- Docker and Docker Compose (for containerized deployment)
- OR:
  - Python 3.11+
  - Node.js 18+
  - PostgreSQL 15+
  - Ollama with required models

## Quick Start with Docker

1. **Clone the repository and navigate to the project directory**

2. **Configure environment variables**
   ```bash
   # Edit .env file with your configuration
   # Make sure to change the SECRET_KEY to a secure random string
   ```

3. **Start all services**
   ```bash
   docker-compose up -d
   ```

4. **Access the application**
   - Frontend: http://localhost
   - Backend API: http://localhost/api
   - Direct Backend: http://localhost:8000
   - Direct Frontend: http://localhost:3000

## Manual Setup (Without Docker)

### Backend Setup

1. **Create and activate virtual environment**
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

2. **Install dependencies**
   ```bash
   pip install -r requirements.txt
   ```

3. **Set up PostgreSQL**
   ```bash
   # Create database
   createdb ai_scraper_db
   
   # Or using psql
   psql -U postgres
   CREATE DATABASE ai_scraper_db;
   CREATE USER scraper_user WITH PASSWORD 'scraper_password';
   GRANT ALL PRIVILEGES ON DATABASE ai_scraper_db TO scraper_user;
   ```

4. **Configure environment variables**
   - Edit `.env` file with your database credentials and secret keys

5. **Run the backend**
   ```bash
   uvicorn fast_app:app --reload --host 0.0.0.0 --port 8000
   ```

### Frontend Setup

1. **Navigate to frontend directory**
   ```bash
   cd frontend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Run development server**
   ```bash
   npm run dev
   ```

4. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:8000

## API Endpoints

### Authentication
- `POST /signup` - Register new user
- `POST /token` - Login and get JWT token
- `GET /me` - Get current user info

### Scraping
- `POST /scrape` - Scrape website or search results
- `POST /parse` - Parse content with AI
- `POST /qa` - Ask questions about content
- `GET /history` - Get scraping history

### Health
- `GET /health` - Health check endpoint

## Environment Variables

### Backend (.env)
```env
# Database
DATABASE_URL=postgresql://scraper_user:scraper_password@localhost:5432/ai_scraper_db

# JWT Configuration
SECRET_KEY=your-secret-key-change-this-in-production-min-32-chars
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30

# CORS
FRONTEND_URL=http://localhost:3000

# Serper API (for search functionality)
SERPER_API_KEY=your-serper-api-key
```

### Frontend (frontend/.env)
```env
VITE_API_URL=http://localhost/api
```

## Usage Guide

### 1. Sign Up / Sign In
- Create a new account or sign in with existing credentials
- JWT tokens are stored securely in localStorage

### 2. Web Scraping
- Navigate to the **Scraper** page
- Enter a URL (e.g., `https://example.com`) or search query
- Choose scraping mode:
  - **Auto**: Automatically detects URL vs search query
  - **Website**: Crawls a specific website
  - **Search**: Searches and scrapes results
- Configure max pages and results
- Click "Start Scraping"

### 3. Content Parsing
- Navigate to the **Parser** page
- Paste scraped content
- Describe what you want to extract (e.g., "Extract all email addresses and phone numbers")
- Click "Parse Content"

### 4. Q&A System
- Navigate to the **Q&A** page
- Paste your content
- Ask questions about the content
- Get AI-powered answers using RAG

### 5. View History
- Navigate to the **History** page
- View all your past scraping activities
- See timestamps, modes used, and content previews

## Nginx Configuration

The `nginx.conf` file configures:
- Reverse proxy for frontend (port 3000)
- API proxy with `/api` prefix routing to backend (port 8000)
- CORS headers for cross-origin requests
- Health check endpoint

## Database Schema

### Users Table
- `id`: Primary key
- `username`: Unique username
- `hashed_password`: Bcrypt hashed password
- `created_at`: Account creation timestamp

### Scrape History Table
- `id`: Primary key
- `user_id`: Foreign key to users
- `input_url`: URL or search query
- `mode_used`: Scraping mode (website/search)
- `pages_processed`: Number of pages scraped
- `content_preview`: First 500 characters of content
- `created_at`: Scraping timestamp

## Security Features

- Password hashing with bcrypt
- JWT token-based authentication
- Protected API endpoints
- Environment-based secrets
- CORS configuration
- SQL injection prevention with SQLAlchemy ORM

## Development

### Frontend Development
```bash
cd frontend
npm run dev
```

### Backend Development
```bash
uvicorn fast_app:app --reload
```

### Build Frontend for Production
```bash
cd frontend
npm run build
```

## Troubleshooting

### Database Connection Issues
- Ensure PostgreSQL is running
- Check DATABASE_URL in .env
- Verify database credentials

### Frontend Not Loading
- Check if backend is running
- Verify CORS settings
- Check browser console for errors

### Authentication Issues
- Ensure SECRET_KEY is set in .env
- Check token expiration settings
- Clear localStorage and try again

### Scraping Issues
- Ensure Ollama is running with required models
- Check Serper API key if using search
- Verify network connectivity

## Contributing

Feel free to submit issues and enhancement requests!

## License

MIT License
