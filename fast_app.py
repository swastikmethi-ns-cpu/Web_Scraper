# fastapi_app.py

from typing import List, Optional
from datetime import timedelta

from fastapi import FastAPI, HTTPException, Depends, status
from fastapi.security import OAuth2PasswordRequestForm
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from sqlalchemy.orm import Session
import os
from dotenv import load_dotenv
from openai import OpenAI
from langchain_openai import ChatOpenAI, OpenAIEmbeddings

from scrape import (
    crawl_website,
    crawl_serper_search,
    split_cleaned_content,
)
from parse import embed_text, parse_with_llm, ask_about_site
import config
from database import get_db, init_db, User, ScrapeHistory
from auth import (
    get_password_hash,
    authenticate_user,
    create_access_token,
    get_current_user,
    ACCESS_TOKEN_EXPIRE_MINUTES
)

load_dotenv()


# ---------- FastAPI app ----------

app = FastAPI(
    title="AI Web Scraper API",
    description="API for website crawling, Serper search-based scraping, parsing, and Q&A.",
    version="0.1.0",
)

# CORS Configuration
origins = [
    os.getenv("FRONTEND_URL", "http://localhost:3000"),
    "http://localhost:3000",
    "http://127.0.0.1:3000",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize database on startup
@app.on_event("startup")
def startup_event():
    init_db()

# ---------- LLM / Embedding setup (loaded once per process) ----------

# OpenAI setup for AWS deployment
openai_api_key = os.getenv("OPENAI_API_KEY")
openai_model = os.getenv("OPENAI_MODEL", "gpt-4o-mini")
openai_embedding_model = os.getenv("OPENAI_EMBEDDING_MODEL", "text-embedding-3-small")

if not openai_api_key:
    raise ValueError("OPENAI_API_KEY environment variable is not set")

embedding_model = OpenAIEmbeddings(
    model=openai_embedding_model,
    openai_api_key=openai_api_key
)

llm_model = ChatOpenAI(
    model=openai_model,
    openai_api_key=openai_api_key,
    temperature=0
)


# ---------- Pydantic models ----------

class ScrapeRequest(BaseModel):
    input: str                     # URL or search query (same as your Streamlit `url` input)
    max_pages: int = 20            # for website crawl
    max_results: int = 10          # for Serper search crawl
    headless: bool = True          # for Selenium
    mode: str = "auto"             # "auto" | "website" | "search"


class ScrapeResponse(BaseModel):
    mode_used: str                 # "website" or "search"
    pages_processed: int
    content: str                   # combined cleaned text


class ParseRequest(BaseModel):
    content: str
    parse_description: str


class ParseResponse(BaseModel):
    extracted: str


class QARequest(BaseModel):
    content: str
    question: str


class QAResponse(BaseModel):
    answer: str


class UserCreate(BaseModel):
    username: str
    password: str


class UserResponse(BaseModel):
    id: int
    username: str


class Token(BaseModel):
    access_token: str
    token_type: str


class HistoryResponse(BaseModel):
    id: int
    input_url: str
    mode_used: str
    pages_processed: int
    content_preview: Optional[str]
    created_at: str


class ScrapeAndQARequest(BaseModel):
    input: str                     # URL or search query
    question: str                  # Question to ask about the scraped content
    max_pages: int = 20            # for website crawl
    max_results: int = 10          # for Serper search crawl
    headless: bool = True          # for Selenium
    mode: str = "auto"             # "auto" | "website" | "search"


class ScrapeAndQAResponse(BaseModel):
    mode_used: str                 # "website" or "search"
    pages_processed: int
    content_preview: str           # first 500 chars of scraped content
    answer: str                    # AI answer to the question


# ---------- Health check ----------

@app.get("/health")
def health():
    return {"status": "ok"}


# ---------- Authentication endpoints ----------

@app.post("/signup", response_model=UserResponse)
def signup(user: UserCreate, db: Session = Depends(get_db)):
    """
    Register a new user
    """
    db_user = db.query(User).filter(User.username == user.username).first()
    if db_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Username already registered"
        )
    
    hashed_password = get_password_hash(user.password)
    new_user = User(username=user.username, hashed_password=hashed_password)
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    
    return UserResponse(id=new_user.id, username=new_user.username)


@app.post("/token", response_model=Token)
def login(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    """
    Login and get access token
    """
    user = authenticate_user(db, form_data.username, form_data.password)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": user.username}, expires_delta=access_token_expires
    )
    
    return {"access_token": access_token, "token_type": "bearer"}


@app.get("/me", response_model=UserResponse)
def read_users_me(current_user: User = Depends(get_current_user)):
    """
    Get current user info
    """
    return UserResponse(id=current_user.id, username=current_user.username)


# ---------- Scrape endpoint (URL or Search) ----------

@app.post("/scrape", response_model=ScrapeResponse)
def scrape_endpoint(
    req: ScrapeRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Scrape either:
      - a website (following internal links), OR
      - Serper search results (list of URLs),
    depending on the input and mode.
    """

    # Decide mode
    if req.mode == "website":
        mode_used = "website"
    elif req.mode == "search":
        mode_used = "search"
    else:  # auto
        if req.input.startswith("http://") or req.input.startswith("https://"):
            mode_used = "website"
        else:
            mode_used = "search"

    try:
        all_text = ""
        pages = 0

        if mode_used == "website":
            crawl_iter = crawl_website(
                req.input, headless=req.headless, max_pages=req.max_pages
            )
        else:  # "search"
            crawl_iter = crawl_serper_search(
                req.input, headless=req.headless, max_results=req.max_results
            )

        for page_no, current_url, cleaned_text in crawl_iter:
            if page_no == "done":
                # in your generators, cleaned_text is the combined `all_content`
                all_text = cleaned_text
                break
            else:
                pages += 1

        if not all_text:
            raise HTTPException(status_code=500, detail="No content scraped.")

        # Save to history
        history = ScrapeHistory(
            user_id=current_user.id,
            input_url=req.input,
            mode_used=mode_used,
            pages_processed=pages,
            content_preview=all_text[:500] if all_text else None
        )
        db.add(history)
        db.commit()
        
        return ScrapeResponse(
            mode_used=mode_used,
            pages_processed=pages,
            content=all_text,
        )

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ---------- Parse endpoint (scenario: extraction) ----------

@app.post("/parse", response_model=ParseResponse)
def parse_endpoint(req: ParseRequest, current_user: User = Depends(get_current_user)):
    """
    Use your existing parse_with_ollama chain to extract structured info
    from content based on a natural-language description.
    """
    try:
        chunks = split_cleaned_content(req.content)
        extracted = parse_with_llm(llm_model, chunks, req.parse_description)
        return ParseResponse(extracted=extracted)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ---------- Q&A endpoint (scenario: ask about content) ----------

@app.post("/qa", response_model=QAResponse)
def qa_endpoint(req: QARequest, current_user: User = Depends(get_current_user)):
    """
    On-the-fly Q&A over scraped content:
      - Create embeddings
      - Use ask_about_site to answer a question
    """
    try:
        chunks = split_cleaned_content(req.content)
        vector_store = embed_text(embedding_model, chunks)
        answer = ask_about_site(llm_model, vector_store, req.question)
        return QAResponse(answer=answer)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ---------- Integrated Scrape and Q&A endpoint ----------

@app.post("/scrape-qa", response_model=ScrapeAndQAResponse)
def scrape_and_qa_endpoint(
    req: ScrapeAndQARequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Integrated endpoint that scrapes content and immediately answers a question.
    This combines the scrape, parse, and QA steps into one seamless operation.
    """
    # Decide mode
    if req.mode == "website":
        mode_used = "website"
    elif req.mode == "search":
        mode_used = "search"
    else:  # auto
        if req.input.startswith("http://") or req.input.startswith("https://"):
            mode_used = "website"
        else:
            mode_used = "search"

    try:
        all_text = ""
        pages = 0

        # Step 1: Scrape the content
        if mode_used == "website":
            crawl_iter = crawl_website(
                req.input, headless=req.headless, max_pages=req.max_pages
            )
        else:  # "search"
            crawl_iter = crawl_serper_search(
                req.input, headless=req.headless, max_results=req.max_results
            )

        for page_no, current_url, cleaned_text in crawl_iter:
            if page_no == "done":
                all_text = cleaned_text
                break
            else:
                pages += 1

        if not all_text:
            raise HTTPException(status_code=500, detail="No content scraped.")

        # Step 2: Process content and answer question
        chunks = split_cleaned_content(all_text)
        vector_store = embed_text(embedding_model, chunks)
        answer = ask_about_site(llm_model, vector_store, req.question)

        # Step 3: Save to history
        history = ScrapeHistory(
            user_id=current_user.id,
            input_url=req.input,
            mode_used=mode_used,
            pages_processed=pages,
            content_preview=all_text[:500] if all_text else None
        )
        db.add(history)
        db.commit()
        
        return ScrapeAndQAResponse(
            mode_used=mode_used,
            pages_processed=pages,
            content_preview=all_text[:500] if all_text else "",
            answer=answer
        )

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ---------- History endpoint ----------

@app.get("/history", response_model=List[HistoryResponse])
def get_history(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Get scraping history for current user
    """
    history = db.query(ScrapeHistory).filter(
        ScrapeHistory.user_id == current_user.id
    ).order_by(ScrapeHistory.created_at.desc()).limit(50).all()
    
    return [
        HistoryResponse(
            id=h.id,
            input_url=h.input_url,
            mode_used=h.mode_used,
            pages_processed=h.pages_processed,
            content_preview=h.content_preview,
            created_at=h.created_at.isoformat()
        )
        for h in history
    ]
