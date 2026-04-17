import requests
from bs4 import BeautifulSoup
from typing import Tuple
import logging

logger = logging.getLogger(__name__)

HEADERS = {
    "User-Agent": (
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
        "AppleWebKit/537.36 (KHTML, like Gecko) "
        "Chrome/124.0.0.0 Safari/537.36"
    ),
    "Accept-Language": "en-US,en;q=0.9",
    "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
}


def scrape_url(url: str) -> Tuple[str, str]:
    """
    Scrapes a recipe URL and returns (cleaned_text, raw_html).
    Raises ValueError for invalid URLs or non-recipe pages.
    """
    try:
        response = requests.get(url, headers=HEADERS, timeout=20)
        response.raise_for_status()
    except requests.exceptions.Timeout:
        raise ValueError(f"Request timed out for URL: {url}")
    except requests.exceptions.ConnectionError:
        raise ValueError(f"Could not connect to URL: {url}")
    except requests.exceptions.HTTPError as e:
        raise ValueError(f"HTTP error {e.response.status_code} for URL: {url}")

    raw_html = response.text
    soup = BeautifulSoup(raw_html, "lxml")

    # Remove script, style, nav, footer tags to clean content
    for tag in soup(["script", "style", "nav", "footer", "header", "aside", "advertisement"]):
        tag.decompose()

    # Try to find the main recipe content area
    main_content = (
        soup.find("main")
        or soup.find("article")
        or soup.find(class_=lambda c: c and any(
            kw in c.lower() for kw in ["recipe", "content", "article", "post"]
        ))
        or soup.find("body")
    )

    if main_content:
        text = main_content.get_text(separator="\n", strip=True)
    else:
        text = soup.get_text(separator="\n", strip=True)

    # Collapse excessive whitespace/newlines
    lines = [line.strip() for line in text.splitlines() if line.strip()]
    cleaned_text = "\n".join(lines)

    # Basic sanity check – must have some content
    if len(cleaned_text) < 200:
        raise ValueError("Page content is too short – may not be a valid recipe page.")

    logger.info(f"Scraped {len(cleaned_text)} chars from {url}")
    return cleaned_text, raw_html
