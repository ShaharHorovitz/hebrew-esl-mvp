import { buildSentencePrompt, buildPersonalizedSentencePrompt } from './SentencePrompt';
import { buildGamePrompt, buildPersonalizedGamePrompt } from './GamePrompt';
import { UserProfile } from '../types';

/**
 * LLM Service — OpenAI GPT sentence generation
 *
 * Generates contextual, age-appropriate English sentences for each word.
 * Falls back gracefully if API key is missing or request fails.
 */

const OPENAI_URL = 'https://api.openai.com/v1/chat/completions';
const OPENAI_MODEL = 'gpt-4o-mini';

// In-memory caches
const sentenceCache = new Map<string, string>();
const gameCache = new Map<string, { before: string; after: string; sentence: string }>();

/**
 * Generate a simple English sentence using the word in the context of an interest.
 * Returns null on any error — the quiz works perfectly without sentences.
 */
export async function generateSentence(
  word: string,
  interest: string,
  difficulty: 1 | 2 | 3
): Promise<string | null> {
  const cacheKey = `${word}:${interest}:${difficulty}`;

  // Return cached sentence if available
  if (sentenceCache.has(cacheKey)) {
    return sentenceCache.get(cacheKey)!;
  }

  // Read API key from Expo env
  const apiKey = process.env.EXPO_PUBLIC_OPENAI_API_KEY ?? '';

  if (!apiKey) {
    // No API key configured — silent degradation
    return null;
  }

  try {
    const prompt = buildSentencePrompt(word, interest, difficulty);

    const response = await fetch(OPENAI_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: OPENAI_MODEL,
        messages: [{ role: 'user', content: prompt }],
        max_tokens: 60,
        temperature: 0.7,
      }),
    });

    if (!response.ok) {
      console.warn('OpenAI API error:', response.status);
      return null;
    }

    const data = await response.json();
    const sentence: string | undefined =
      data.choices?.[0]?.message?.content?.trim();

    if (sentence) {
      sentenceCache.set(cacheKey, sentence);
      return sentence;
    }

    return null;
  } catch (error) {
    console.warn('Failed to generate sentence:', error);
    return null;
  }
}

// ─── Game sentence generation ────────────────────────────

export interface GameSentenceParts {
  before: string;
  after: string;
  sentence: string;
}

/**
 * Generate a fill-in-the-blank sentence for the adventure game.
 * Returns structured parts or null on error → GameService uses fallback templates.
 */
export async function generateGameSentence(
  word: string,
  interest: string,
  difficulty: 1 | 2 | 3
): Promise<GameSentenceParts | null> {
  const cacheKey = `game:${word}:${interest}:${difficulty}`;

  if (gameCache.has(cacheKey)) {
    return gameCache.get(cacheKey)!;
  }

  const apiKey = process.env.EXPO_PUBLIC_OPENAI_API_KEY ?? '';
  if (!apiKey) return null;

  try {
    const prompt = buildGamePrompt(word, interest, difficulty);

    const response = await fetch(OPENAI_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: OPENAI_MODEL,
        messages: [{ role: 'user', content: prompt }],
        max_tokens: 100,
        temperature: 0.7,
      }),
    });

    if (!response.ok) {
      console.warn('OpenAI game API error:', response.status);
      return null;
    }

    const data = await response.json();
    const content: string | undefined =
      data.choices?.[0]?.message?.content?.trim();

    if (!content) return null;

    // Parse JSON response
    const parsed = JSON.parse(content) as {
      before?: string;
      after?: string;
      sentence?: string;
    };

    if (
      typeof parsed.before === 'string' &&
      typeof parsed.after === 'string' &&
      typeof parsed.sentence === 'string'
    ) {
      const result: GameSentenceParts = {
        before: parsed.before,
        after: parsed.after,
        sentence: parsed.sentence,
      };
      gameCache.set(cacheKey, result);
      return result;
    }

    console.warn('Invalid game sentence JSON structure:', content);
    return null;
  } catch (error) {
    console.warn('Failed to generate game sentence:', error);
    return null;
  }
}

// ─── Personalized generation (uses UserProfile) ─────────

/** Generate a personalized sentence using the child's name and age */
export async function generatePersonalizedSentence(
  word: string,
  profile: UserProfile
): Promise<string | null> {
  const cacheKey = `p:${word}:${profile.name}:${profile.gender}:${profile.difficulty}`;
  if (sentenceCache.has(cacheKey)) return sentenceCache.get(cacheKey)!;

  const apiKey = process.env.EXPO_PUBLIC_OPENAI_API_KEY ?? '';
  if (!apiKey) return null;

  try {
    const prompt = buildPersonalizedSentencePrompt(word, profile);
    const response = await fetch(OPENAI_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: OPENAI_MODEL,
        messages: [{ role: 'user', content: prompt }],
        max_tokens: 60,
        temperature: 0.7,
      }),
    });
    if (!response.ok) return null;
    const data = await response.json();
    const sentence = data.choices?.[0]?.message?.content?.trim();
    if (sentence) {
      sentenceCache.set(cacheKey, sentence);
      return sentence;
    }
    return null;
  } catch {
    return null;
  }
}

/** Generate a personalized fill-in-the-blank sentence */
export async function generatePersonalizedGameSentence(
  word: string,
  profile: UserProfile
): Promise<GameSentenceParts | null> {
  const cacheKey = `pgame:${word}:${profile.name}:${profile.gender}:${profile.difficulty}`;
  if (gameCache.has(cacheKey)) return gameCache.get(cacheKey)!;

  const apiKey = process.env.EXPO_PUBLIC_OPENAI_API_KEY ?? '';
  if (!apiKey) return null;

  try {
    const prompt = buildPersonalizedGamePrompt(word, profile);
    const response = await fetch(OPENAI_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: OPENAI_MODEL,
        messages: [{ role: 'user', content: prompt }],
        max_tokens: 100,
        temperature: 0.7,
      }),
    });
    if (!response.ok) return null;
    const data = await response.json();
    const content = data.choices?.[0]?.message?.content?.trim();
    if (!content) return null;
    const parsed = JSON.parse(content) as { before?: string; after?: string; sentence?: string };
    if (
      typeof parsed.before === 'string' &&
      typeof parsed.after === 'string' &&
      typeof parsed.sentence === 'string'
    ) {
      const result: GameSentenceParts = { before: parsed.before, after: parsed.after, sentence: parsed.sentence };
      gameCache.set(cacheKey, result);
      return result;
    }
    return null;
  } catch {
    return null;
  }
}

// ─── Cache management ────────────────────────────────────

/** Clear the in-memory sentence cache */
export function clearSentenceCache(): void {
  sentenceCache.clear();
}

/** Clear the in-memory game sentence cache */
export function clearGameCache(): void {
  gameCache.clear();
}
