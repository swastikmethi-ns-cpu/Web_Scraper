# fastapi_app.py

from typing import List, Optional

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel

from scrape import (
    crawl_website,
    crawl_serper_search,
    split_cleaned_content,
)
from parse import embed_text, parse_with_ollama, ask_about_site
import config
from langchain_ollama import OllamaEmbeddings, OllamaLLM


# ---------- FastAPI app ----------

app = FastAPI(
    title="AI Web Scraper API",
    description="API for website crawling, Serper search-based scraping, parsing, and Q&A.",
    version="0.1.0",
)

# ---------- LLM / Embedding setup (loaded once per process) ----------

embedding_model = OllamaEmbeddings(model=config.embedding_model)
llm_model = OllamaLLM(model=config.model)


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


# ---------- Health check ----------

@app.get("/health")
def health():
    return {"status": "ok"}


# ---------- Scrape endpoint (URL or Search) ----------

@app.post("/scrape", response_model=ScrapeResponse)
def scrape_endpoint(req: ScrapeRequest):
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
def parse_endpoint(req: ParseRequest):
    """
    Use your existing parse_with_ollama chain to extract structured info
    from content based on a natural-language description.
    """
    try:
        chunks = split_cleaned_content(req.content)
        extracted = parse_with_ollama(llm_model, chunks, req.parse_description)
        return ParseResponse(extracted=extracted)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ---------- Q&A endpoint (scenario: ask about content) ----------

@app.post("/qa", response_model=QAResponse)
def qa_endpoint(req: QARequest):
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
