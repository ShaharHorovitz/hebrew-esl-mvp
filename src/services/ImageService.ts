import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  WORD_IMAGE_KEYWORDS,
  CATEGORY_IMAGE_KEYWORDS,
  INTEREST_IMAGE_KEYWORDS,
  ONBOARDING_IMAGE_KEYWORDS,
} from '../data/wordImageKeywords';

/**
 * ImageService — Unsplash image fetching with 3-tier caching
 *
 * Tier 1: In-memory Map (instant, lost on restart)
 * Tier 2: AsyncStorage (persistent, survives restarts)
 * Tier 3: expo-image disk cache (automatic from URL)
 */

const UNSPLASH_API = 'https://api.unsplash.com/photos/random';
const CACHE_KEY = '@esl_image_url_cache';

/** In-memory URL cache */
const memoryCache = new Map<string, string>();

/** Whether AsyncStorage cache has been loaded */
let cacheInitialized = false;

// ─── Public API ────────────────────────────────────────

/**
 * Initialize the image URL cache from AsyncStorage.
 * Call once on app start (e.g., in App.tsx useEffect).
 */
export async function initImageCache(): Promise<void> {
  if (cacheInitialized) return;
  try {
    const raw = await AsyncStorage.getItem(CACHE_KEY);
    if (raw) {
      const stored: Record<string, string> = JSON.parse(raw);
      for (const [key, url] of Object.entries(stored)) {
        memoryCache.set(key, url);
      }
    }
    cacheInitialized = true;
  } catch {
    cacheInitialized = true; // Don't block on errors
  }
}

/**
 * Get an image URL for a vocabulary word.
 * Returns cached URL instantly, or fetches from Unsplash.
 * Returns null if Unsplash is unavailable.
 */
export async function getImageForWord(
  word: string,
  category: string
): Promise<string | null> {
  const cacheKey = `word:${word}`;
  const cached = memoryCache.get(cacheKey);
  if (cached) return cached;

  const query =
    WORD_IMAGE_KEYWORDS[word] ??
    `${word} ${CATEGORY_IMAGE_KEYWORDS[category] ?? ''}`.trim();

  const url = await fetchUnsplashUrl(query);
  if (url) {
    memoryCache.set(cacheKey, url);
    persistCache();
  }
  return url;
}

/**
 * Get an image URL for an interest category.
 */
export async function getImageForInterest(
  interest: string
): Promise<string | null> {
  const cacheKey = `interest:${interest}`;
  const cached = memoryCache.get(cacheKey);
  if (cached) return cached;

  const query = INTEREST_IMAGE_KEYWORDS[interest] ?? `${interest} activity`;
  const url = await fetchUnsplashUrl(query);
  if (url) {
    memoryCache.set(cacheKey, url);
    persistCache();
  }
  return url;
}

/**
 * Get an image URL for an onboarding concept (headers, avatars, game modes).
 */
export async function getImageForConcept(
  concept: string
): Promise<string | null> {
  const cacheKey = `concept:${concept}`;
  const cached = memoryCache.get(cacheKey);
  if (cached) return cached;

  const query = ONBOARDING_IMAGE_KEYWORDS[concept] ?? concept;
  const url = await fetchUnsplashUrl(query);
  if (url) {
    memoryCache.set(cacheKey, url);
    persistCache();
  }
  return url;
}

/**
 * Prefetch image URLs for a batch of words.
 * Useful before a round starts to warm the cache.
 */
export async function prefetchWordImages(
  words: string[],
  categories: string[]
): Promise<void> {
  const uncachedIndices: number[] = [];
  for (let i = 0; i < words.length; i++) {
    if (!memoryCache.has(`word:${words[i]}`)) {
      uncachedIndices.push(i);
    }
  }
  // Fetch uncached words in parallel (max 5 at a time to avoid rate limits)
  const batchSize = 5;
  for (let i = 0; i < uncachedIndices.length; i += batchSize) {
    const batch = uncachedIndices.slice(i, i + batchSize);
    await Promise.all(
      batch.map((idx) => getImageForWord(words[idx], categories[idx]))
    );
  }
}

/**
 * Clear all cached image URLs. Useful for debugging.
 */
export async function clearImageCache(): Promise<void> {
  memoryCache.clear();
  try {
    await AsyncStorage.removeItem(CACHE_KEY);
  } catch {
    // Ignore
  }
}

// ─── Private ───────────────────────────────────────────

/** Fetch a single image URL from Unsplash API */
async function fetchUnsplashUrl(query: string): Promise<string | null> {
  const accessKey = process.env.EXPO_PUBLIC_UNSPLASH_ACCESS_KEY ?? '';
  if (!accessKey) return null;

  try {
    const params = new URLSearchParams({
      query,
      orientation: 'squarish',
      content_filter: 'high', // child-safe only
    });
    const response = await fetch(`${UNSPLASH_API}?${params.toString()}`, {
      headers: { Authorization: `Client-ID ${accessKey}` },
    });
    if (!response.ok) return null;

    const data = await response.json();
    // Use 'small' size (400px wide) — good balance of quality & speed
    return data?.urls?.small ?? null;
  } catch {
    return null;
  }
}

/** Debounced persistence — save in-memory cache to AsyncStorage */
let persistTimer: ReturnType<typeof setTimeout> | null = null;

function persistCache(): void {
  if (persistTimer) clearTimeout(persistTimer);
  persistTimer = setTimeout(async () => {
    try {
      const obj: Record<string, string> = {};
      memoryCache.forEach((url, key) => {
        obj[key] = url;
      });
      await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(obj));
    } catch {
      // Ignore
    }
  }, 2000); // Batch writes every 2s
}
