#!/usr/bin/env python3
"""
Scraper + Solver for KickstartX Challenge.
Run this once the challenge page is open.

Usage:
  python3 scrape_and_solve.py <challenge_page_url> [--cookie "session=xxx"]

Or provide data manually:
  python3 scrape_and_solve.py --images images.json --sentences sentences.json
"""

import argparse
import asyncio
import json
import os
import re
import sys
import time

import requests
from bs4 import BeautifulSoup

# Add parent path
sys.path.insert(0, os.path.dirname(__file__))
from match_shapes import run as run_matching

HEADERS = {
    "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36"
}


def scrape_challenge_page(url, cookies=None):
    """Scrape the challenge page to extract image URLs and sentences."""
    print(f"[SCRAPE] Fetching {url}...")

    session = requests.Session()
    session.headers.update(HEADERS)
    if cookies:
        for cookie in cookies.split(";"):
            key, _, val = cookie.strip().partition("=")
            session.cookies.set(key.strip(), val.strip())

    resp = session.get(url, timeout=30)
    resp.raise_for_status()
    html = resp.text

    # Save raw HTML for debugging
    with open("challenge_page.html", "w") as f:
        f.write(html)
    print(f"  Saved raw HTML ({len(html)} chars) to challenge_page.html")

    soup = BeautifulSoup(html, "html.parser")

    # ─── Extract images ───────────────────────────────────────────────────
    image_urls = []

    # Strategy 1: Find all <img> tags
    for img in soup.find_all("img"):
        src = img.get("src", "") or img.get("data-src", "")
        if src and not src.startswith("data:"):
            if not src.startswith("http"):
                # Relative URL
                from urllib.parse import urljoin
                src = urljoin(url, src)
            image_urls.append(src)

    # Strategy 2: Find background-image in style attributes
    for elem in soup.find_all(style=True):
        style = elem["style"]
        matches = re.findall(r'url\(["\']?(.*?)["\']?\)', style)
        for m in matches:
            if not m.startswith("data:"):
                from urllib.parse import urljoin
                image_urls.append(urljoin(url, m))

    # Strategy 3: Look for images in JSON data embedded in scripts
    for script in soup.find_all("script"):
        text = script.string or ""
        # Look for arrays of URLs
        urls_in_script = re.findall(r'https?://[^\s"\'<>]+\.(?:png|jpg|jpeg|gif|svg|webp)', text)
        image_urls.extend(urls_in_script)

    # Deduplicate while preserving order
    seen = set()
    unique_images = []
    for u in image_urls:
        if u not in seen:
            seen.add(u)
            unique_images.append(u)
    image_urls = unique_images

    print(f"  Found {len(image_urls)} image URLs")

    # ─── Extract sentences ────────────────────────────────────────────────
    sentences = []

    # Strategy 1: Look for list items, paragraphs, or divs with sentence-like text
    for elem in soup.find_all(["li", "p", "span", "div"]):
        text = elem.get_text(strip=True)
        # Filter: sentences about shapes are typically 5-100 words
        word_count = len(text.split())
        if 3 <= word_count <= 50 and not text.startswith("<"):
            sentences.append(text)

    # Strategy 2: Look for JSON data in scripts
    for script in soup.find_all("script"):
        text = script.string or ""
        # Try to find JSON arrays of strings
        try:
            # Look for variable assignments with arrays
            array_matches = re.findall(r'=\s*(\[.*?\])', text, re.DOTALL)
            for match in array_matches:
                try:
                    arr = json.loads(match)
                    if isinstance(arr, list) and all(isinstance(s, str) for s in arr):
                        if len(arr) > 10:  # Likely our sentences
                            sentences = arr
                            break
                except json.JSONDecodeError:
                    pass
        except:
            pass

    # Deduplicate sentences
    seen_sent = set()
    unique_sentences = []
    for s in sentences:
        if s not in seen_sent:
            seen_sent.add(s)
            unique_sentences.append(s)
    sentences = unique_sentences

    print(f"  Found {len(sentences)} sentences")

    return image_urls, sentences


def extract_from_api(api_url, cookies=None):
    """If the challenge uses an API, fetch data from it."""
    session = requests.Session()
    session.headers.update(HEADERS)
    if cookies:
        for cookie in cookies.split(";"):
            key, _, val = cookie.strip().partition("=")
            session.cookies.set(key.strip(), val.strip())

    resp = session.get(api_url, timeout=30)
    data = resp.json()

    # Try common API structures
    images = data.get("images", data.get("pictures", data.get("items", [])))
    sentences = data.get("sentences", data.get("descriptions", data.get("texts", [])))

    if isinstance(images[0] if images else "", dict):
        image_urls = [img.get("url", img.get("src", "")) for img in images]
    else:
        image_urls = images

    if isinstance(sentences[0] if sentences else "", dict):
        sentence_texts = [s.get("text", s.get("sentence", "")) for s in sentences]
    else:
        sentence_texts = sentences

    return image_urls, sentence_texts


def main():
    parser = argparse.ArgumentParser(description="KickstartX Challenge Solver")
    parser.add_argument("url", nargs="?", help="Challenge page URL")
    parser.add_argument("--cookie", help="Session cookie string")
    parser.add_argument("--images", help="JSON file with image URLs")
    parser.add_argument("--sentences", help="JSON file with sentences")
    parser.add_argument("--api", help="API endpoint URL instead of page scraping")
    parser.add_argument("--no-embeddings", action="store_true", help="Use keyword matching instead of embeddings")
    args = parser.parse_args()

    if args.images and args.sentences:
        # Load from files
        with open(args.images) as f:
            image_urls = json.load(f)
        with open(args.sentences) as f:
            sentences = json.load(f)
    elif args.api:
        image_urls, sentences = extract_from_api(args.api, args.cookie)
    elif args.url:
        image_urls, sentences = scrape_challenge_page(args.url, args.cookie)
    else:
        print("Usage: python3 scrape_and_solve.py <URL> [--cookie 'session=xxx']")
        print("   or: python3 scrape_and_solve.py --images imgs.json --sentences sents.json")
        sys.exit(1)

    # Save extracted data
    with open("extracted_images.json", "w") as f:
        json.dump(image_urls, f, indent=2)
    with open("extracted_sentences.json", "w") as f:
        json.dump(sentences, f, indent=2)
    print(f"\nSaved {len(image_urls)} images and {len(sentences)} sentences")

    # Run matching
    results = asyncio.run(run_matching(
        image_urls, sentences,
        use_embeddings=not args.no_embeddings
    ))

    print(f"\nDone! {len(results)} matches saved to results.json")


if __name__ == "__main__":
    main()
