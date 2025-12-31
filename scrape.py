import selenium.webdriver as webdriver
from selenium.webdriver.chrome.service import Service
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
from urllib.parse import urljoin, urlparse
import time
import config
import asyncio
import os
from webdriver_manager.chrome import ChromeDriverManager
from bs4 import BeautifulSoup
from playwright.sync_api import sync_playwright
import dotenv
dotenv.load_dotenv()
import requests
from langchain_community.utilities import GoogleSerperAPIWrapper
from typing import List



SERPER_API_KEY = os.getenv("SERPER_API_KEY")
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
def _common_headless_options(options: webdriver.ChromeOptions):
    # Modern headless flag; falls back to legacy if needed.
    options.add_argument("--headless=new")
    options.add_argument("--no-sandbox")
    options.add_argument("--disable-dev-shm-usage")
    options.add_argument("--disable-gpu")          # safe to include
    options.add_argument("--disable-infobars")
    options.add_argument("--disable-blink-features=AutomationControlled")
    options.add_argument("--window-size=1920,1080")
    return options

def scrape_website(url, headless: bool = True, wait_selector: str = "div.s-main-slot"):
    print("Launching chrome browser...")

    options = webdriver.ChromeOptions()
    if headless:
        options = _common_headless_options(options)
    
    # Check if running in Docker (chromium-driver installed)
    chromedriver_path = os.getenv("CHROMEDRIVER_PATH")
    if chromedriver_path and os.path.exists(chromedriver_path):
        service = Service(chromedriver_path)
        driver = webdriver.Chrome(service=service, options=options)
    else:
        # Fallback to webdriver-manager for local development
        try:
            service = Service(ChromeDriverManager().install())
            driver = webdriver.Chrome(service=service, options=options)
        except Exception as e:
            print(f"⚠️ ChromeDriver setup failed: {e}")
            # Last resort: try without service
            driver = webdriver.Chrome(options=options)

    try:
        print(f"Scraping {url}")
        driver.get(url)
        html = driver.page_source
        return html
    except Exception as e:
        print(f"Error : {e}")
    finally:
        driver.quit()

# def scrape_website_playwright(url: str) -> str:
    # with sync_playwright() as p:
    #     # Launch Chromium (bundled with Playwright)
    #     browser = p.chromium.launch(headless=True)
    #     page = browser.new_page()
    #     page.goto(url, timeout=60000)  # wait up to 60s
    #     page.wait_for_load_state("networkidle")  # wait until network is idle
    #     html = page.content()
    #     browser.close()
    #     return html

def scrape_with_serper(url: str) -> str:
    print(f"Scraping with Serper: {url}")
    endpoint = "https://scrape.serper.dev"
    headers = {
        "X-API-KEY": SERPER_API_KEY,
        "Content-Type": "application/json"
    }
    payload = {
        "url": url
    }
    try:
        print(f"Scraping with Serper: {url}")
        resp = requests.post(endpoint, json=payload, headers=headers, timeout=60)
        resp.raise_for_status()
        data = resp.json()

        html = data.get("html")
        if not html:
            print("⚠️ Serper returned no HTML, falling back to Selenium...")
            return scrape_website(url)

        return html

    except Exception as e:
        print(f"❌ Serper scrape failed: {e}")
        print("Falling back to Selenium...")
        return scrape_website(url)

def serper_search_urls(query: str, num_results: int = 5) -> List[str]:
    """
    Use Serper (via LangChain's GoogleSerperAPIWrapper) to perform a web search
    and return a list of result URLs.
    """
    search = GoogleSerperAPIWrapper()  # uses SERPER_API_KEY from env
    results = search.results(query)    # structured JSON-like dict

    organic = results.get("organic", [])
    urls = [item["link"] for item in organic[:num_results] if "link" in item]

    print(f"Serper search for '{query}' returned {len(urls)} URLs")
    return urls

def extract_body_content(result):
    print("Extracting content...")
    soup = BeautifulSoup(result, "html.parser")
    body_content = soup.body
    if body_content:
        return str(body_content)
    return ""

def clean_body_content(body_content):
    print("Cleaning content...")
    soup = BeautifulSoup(body_content, "html.parser")
    for script_or_style in soup(["script","style"]):
        script_or_style.extract()

    cleaned_content = soup.get_text(separator = "\n")
    cleaned_content = "\n".join(
        line.strip() for line in cleaned_content.splitlines() if line.strip()
        )
    return cleaned_content

def split_cleaned_content(cleaned_content, size = config.chunk_size):
    return[
        cleaned_content[i:i+size] for i in range(0,len(cleaned_content),size)
    ]

def crawl_website(base_url, headless=True, max_pages=20, delay=1.5):
    visited = set()
    to_visit = [base_url]
    all_content = []
    domain = urlparse(base_url).netloc

    print(f"Starting crawl for {base_url} (max {max_pages} pages)...")

    while to_visit and len(visited) < max_pages:
        url = to_visit.pop(0)
        if url in visited:
            continue

        print(f"[{len(visited)+1}/{max_pages}] Scraping: {url}")
        try:
            html = scrape_website(url, headless=config.headless)
            visited.add(url)

            # Extract and clean content
            body = extract_body_content(html)
            cleaned = clean_body_content(body)
            all_content.append(f"--- PAGE: {url} ---\n{cleaned}\n\n")

            yield len(visited), url, cleaned

            # Find all internal links
            soup = BeautifulSoup(html, "html.parser")
            for a in soup.find_all("a", href=True):
                full_link = urljoin(base_url, a["href"])
                parsed = urlparse(full_link)
                if parsed.netloc == domain and full_link not in visited and full_link not in to_visit:
                    to_visit.append(full_link)

            time.sleep(delay)  # Avoid hammering the site
        except Exception as e:
            print(f"⚠️ Error scraping {url}: {e}")
            continue

    yield "done", f"Crawled {len(visited)} pages successfully.", "\n".join(all_content)

def crawl_serper_search(query: str, headless: bool = True, max_results: int = 10, delay: float = 1.5):
    """
    Use Serper to search the web, then scrape each result with scrape_website.
    Yields the same (page_no, url, cleaned_text) pattern as crawl_website.
    """
    urls = serper_search_urls(query, num_results=max_results)
    all_content = []

    print(f"Starting Serper search crawl for '{query}' (max {len(urls)} results)...")

    for idx, url in enumerate(urls, start=1):
        print(f"[{idx}/{len(urls)}] Scraping search result: {url}")
        try:
            html = scrape_website(url, headless=headless)
            body = extract_body_content(html)
            cleaned = clean_body_content(body)
            all_content.append(f"--- PAGE: {url} ---\n{cleaned}\n\n")

            yield idx, url, cleaned
            time.sleep(delay)
        except Exception as e:
            print(f"⚠️ Error scraping {url}: {e}")
            continue

    yield "done", f"Scraped {len(all_content)} Serper result pages successfully.", "\n".join(all_content)
