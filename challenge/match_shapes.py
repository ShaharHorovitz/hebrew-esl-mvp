#!/usr/bin/env python3
"""
KickstartX Challenge: Match 200 images (shapes) to 200 sentences.
Uses OpenAI Vision API for image analysis + text matching.
"""

import asyncio
import aiohttp
import base64
import json
import os
import re
import sys
import time
from io import BytesIO
from openai import OpenAI

# ─── Config ───────────────────────────────────────────────────────────────────
OPENAI_API_KEY = os.environ.get("OPENAI_API_KEY", "")
MODEL = "gpt-4o-mini"  # Fast + cheap, good enough for shape description
MAX_CONCURRENT = 20     # Parallel API calls
OUTPUT_FILE = "results.json"

client = OpenAI(api_key=OPENAI_API_KEY)

# ─── Step 1: Describe each image using Vision API ────────────────────────────

SHAPE_PROMPT = """Describe the shape in this image in one short sentence.
Include: the shape type (circle, square, triangle, star, hexagon, etc.),
its color, its size (small/medium/large), position, and any other distinctive features
like rotation, border, pattern, opacity, or text inside it. Be precise and concise."""


async def download_image(session, url):
    """Download image and return as base64."""
    try:
        async with session.get(url, timeout=aiohttp.ClientTimeout(total=15)) as resp:
            if resp.status == 200:
                data = await resp.read()
                return base64.b64encode(data).decode("utf-8")
    except Exception as e:
        print(f"  [ERROR] downloading {url}: {e}")
    return None


def describe_image_sync(image_b64, image_url=None):
    """Send image to OpenAI Vision API and get shape description."""
    try:
        if image_b64:
            image_content = {
                "type": "image_url",
                "image_url": {"url": f"data:image/png;base64,{image_b64}", "detail": "low"}
            }
        elif image_url:
            image_content = {
                "type": "image_url",
                "image_url": {"url": image_url, "detail": "low"}
            }
        else:
            return ""

        response = client.chat.completions.create(
            model=MODEL,
            messages=[{
                "role": "user",
                "content": [
                    {"type": "text", "text": SHAPE_PROMPT},
                    image_content
                ]
            }],
            max_tokens=150
        )
        return response.choices[0].message.content.strip()
    except Exception as e:
        print(f"  [ERROR] vision API: {e}")
        return ""


async def describe_images_parallel(image_urls):
    """Download and describe all images in parallel batches."""
    descriptions = {}
    semaphore = asyncio.Semaphore(MAX_CONCURRENT)

    async def process_one(session, idx, url):
        async with semaphore:
            b64 = await download_image(session, url)
            if b64:
                # Run sync OpenAI call in thread pool
                loop = asyncio.get_event_loop()
                desc = await loop.run_in_executor(None, describe_image_sync, b64, None)
                descriptions[idx] = desc
                if (idx + 1) % 10 == 0:
                    print(f"  Described {idx + 1}/{len(image_urls)} images...")
            else:
                # Try with URL directly
                loop = asyncio.get_event_loop()
                desc = await loop.run_in_executor(None, describe_image_sync, None, url)
                descriptions[idx] = desc

    async with aiohttp.ClientSession() as session:
        tasks = [process_one(session, i, url) for i, url in enumerate(image_urls)]
        await asyncio.gather(*tasks)

    return descriptions


# ─── Step 2: Match descriptions to sentences ─────────────────────────────────

def normalize(text):
    """Normalize text for comparison."""
    return re.sub(r'[^a-z0-9\s]', '', text.lower()).strip()


def extract_keywords(text):
    """Extract meaningful keywords from text."""
    stop_words = {'a', 'an', 'the', 'is', 'in', 'on', 'at', 'to', 'of', 'and', 'or',
                  'with', 'that', 'this', 'it', 'for', 'from', 'by', 'as', 'be', 'was',
                  'are', 'been', 'being', 'has', 'have', 'had', 'do', 'does', 'did',
                  'there', 'image', 'shows', 'features', 'depicts', 'contains'}
    words = normalize(text).split()
    return set(w for w in words if w not in stop_words and len(w) > 1)


def match_descriptions_to_sentences(descriptions, sentences):
    """Match each image description to the best sentence using keyword overlap."""
    matches = {}
    used_sentences = set()

    # Score all pairs
    scores = []
    for img_idx, desc in descriptions.items():
        desc_keywords = extract_keywords(desc)
        for sent_idx, sentence in enumerate(sentences):
            sent_keywords = extract_keywords(sentence)
            # Jaccard-like similarity
            if len(desc_keywords | sent_keywords) > 0:
                overlap = len(desc_keywords & sent_keywords)
                union = len(desc_keywords | sent_keywords)
                score = overlap / union if union > 0 else 0
            else:
                score = 0
            scores.append((score, img_idx, sent_idx))

    # Greedy matching: highest scores first
    scores.sort(reverse=True)

    matched_images = set()
    matched_sentences = set()

    for score, img_idx, sent_idx in scores:
        if img_idx not in matched_images and sent_idx not in matched_sentences:
            matches[img_idx] = sent_idx
            matched_images.add(img_idx)
            matched_sentences.add(sent_idx)

    return matches


# ─── Step 3: Alternative matching using OpenAI embeddings ────────────────────

def match_with_embeddings(descriptions, sentences):
    """Use OpenAI embeddings for more accurate matching."""
    print("  Computing embeddings for descriptions...")
    desc_texts = [descriptions.get(i, "") for i in range(len(descriptions))]
    sent_texts = list(sentences)

    all_texts = desc_texts + sent_texts

    # Batch embeddings
    batch_size = 100
    all_embeddings = []
    for i in range(0, len(all_texts), batch_size):
        batch = all_texts[i:i+batch_size]
        resp = client.embeddings.create(model="text-embedding-3-small", input=batch)
        all_embeddings.extend([e.embedding for e in resp.data])
        print(f"  Embedded {min(i+batch_size, len(all_texts))}/{len(all_texts)} texts...")

    desc_embs = all_embeddings[:len(desc_texts)]
    sent_embs = all_embeddings[len(desc_texts):]

    # Cosine similarity
    import numpy as np
    desc_matrix = np.array(desc_embs)
    sent_matrix = np.array(sent_embs)

    # Normalize
    desc_norm = desc_matrix / np.linalg.norm(desc_matrix, axis=1, keepdims=True)
    sent_norm = sent_matrix / np.linalg.norm(sent_matrix, axis=1, keepdims=True)

    similarity = desc_norm @ sent_norm.T

    # Hungarian algorithm for optimal matching
    from scipy.optimize import linear_sum_assignment
    cost = -similarity
    row_ind, col_ind = linear_sum_assignment(cost)

    matches = {}
    for r, c in zip(row_ind, col_ind):
        matches[r] = c

    return matches


# ─── Main ────────────────────────────────────────────────────────────────────

async def run(image_urls, sentences, use_embeddings=True):
    """Main pipeline: describe images → match to sentences."""
    print(f"\n{'='*60}")
    print(f"  KickstartX Challenge Solver")
    print(f"  Images: {len(image_urls)} | Sentences: {len(sentences)}")
    print(f"{'='*60}\n")

    t0 = time.time()

    # Step 1: Describe all images
    print("[1/3] Describing images with Vision API...")
    descriptions = await describe_images_parallel(image_urls)
    t1 = time.time()
    print(f"  Done in {t1-t0:.1f}s — got {len(descriptions)} descriptions\n")

    # Save descriptions for debugging
    with open("descriptions.json", "w") as f:
        json.dump({str(k): v for k, v in descriptions.items()}, f, indent=2)

    # Step 2: Match
    if use_embeddings:
        print("[2/3] Matching with embeddings (more accurate)...")
        try:
            matches = match_with_embeddings(descriptions, sentences)
        except ImportError:
            print("  numpy/scipy not available, falling back to keyword matching...")
            matches = match_descriptions_to_sentences(descriptions, sentences)
    else:
        print("[2/3] Matching with keyword overlap...")
        matches = match_descriptions_to_sentences(descriptions, sentences)

    t2 = time.time()
    print(f"  Done in {t2-t1:.1f}s — matched {len(matches)} pairs\n")

    # Step 3: Output results
    print("[3/3] Saving results...")
    results = []
    for img_idx in sorted(matches.keys()):
        sent_idx = matches[img_idx]
        results.append({
            "image_index": img_idx,
            "sentence_index": sent_idx,
            "image_url": image_urls[img_idx] if img_idx < len(image_urls) else "",
            "sentence": sentences[sent_idx] if sent_idx < len(sentences) else "",
            "description": descriptions.get(img_idx, "")
        })

    with open(OUTPUT_FILE, "w") as f:
        json.dump(results, f, indent=2)

    t3 = time.time()
    print(f"  Saved to {OUTPUT_FILE}")
    print(f"\n  Total time: {t3-t0:.1f}s")
    print(f"{'='*60}\n")

    return results


# ─── Entry point for testing ─────────────────────────────────────────────────

if __name__ == "__main__":
    print("Script loaded successfully. Ready to run when challenge starts.")
    print(f"OpenAI API key: {'SET' if OPENAI_API_KEY else 'NOT SET (set OPENAI_API_KEY)'}")
    print(f"Model: {MODEL}")
    print(f"Max concurrent: {MAX_CONCURRENT}")
