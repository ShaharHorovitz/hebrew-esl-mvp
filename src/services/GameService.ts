import { WORDS } from '../data/words';
import { AgeGroup, Word, GameQuestion, Interest, MasteryStore } from '../types';
import { selectWord } from './WordService';

/**
 * Game Service — Fill-in-the-blank question generation
 *
 * Generates GameQuestions with 4 English word options (1 correct + 3 distractors).
 * Provides offline fallback templates when OpenAI is unavailable.
 */

// ─── Fallback sentence templates ─────────────────────────
// {W} is replaced with the blank position

type Template = { before: string; after: string };

const TEMPLATES_BY_DIFFICULTY: Record<1 | 2 | 3, Template[]> = {
  1: [
    { before: 'I see a', after: '' },
    { before: 'The', after: 'is big' },
    { before: 'I like', after: '' },
    { before: 'A', after: 'is here' },
    { before: 'The', after: 'is small' },
    { before: 'Look at the', after: '' },
    { before: 'I have a', after: '' },
    { before: 'This is a', after: '' },
    { before: 'I can see a', after: '' },
    { before: 'The', after: 'is nice' },
  ],
  2: [
    { before: 'I like to', after: 'every day' },
    { before: 'The', after: 'is very happy today' },
    { before: 'My friend has a', after: 'at home' },
    { before: 'We can see the', after: 'from here' },
    { before: 'I want to', after: 'with my friends' },
    { before: 'The little', after: 'is so cute' },
    { before: 'Can you find the', after: 'in the picture' },
    { before: 'I love this', after: 'so much' },
    { before: 'She likes to', after: 'after school' },
    { before: 'The', after: 'is in the garden' },
  ],
  3: [
    { before: 'Yesterday we saw a beautiful', after: 'at the park' },
    { before: 'My favorite thing to do is', after: 'on weekends' },
    { before: 'The children were excited to', after: 'during recess' },
    { before: 'We discovered a special', after: 'near the river' },
    { before: 'Everyone in the class likes to', after: 'together' },
    { before: 'The teacher asked us to', after: 'for the project' },
    { before: 'I always enjoy watching the', after: 'in the morning' },
    { before: 'My family and I love to', after: 'on holidays' },
    { before: 'The', after: 'was the best part of the day' },
    { before: 'Can you imagine a world without', after: 'around us' },
  ],
};

// ─── Fallback question builder ───────────────────────────

/**
 * Build a fill-in-the-blank question from a random template.
 * Used when OpenAI is unavailable.
 */
export function buildFallbackQuestion(
  word: Word,
  difficulty: 1 | 2 | 3
): { before: string; after: string; sentence: string } {
  const templates = TEMPLATES_BY_DIFFICULTY[difficulty];
  const template = templates[Math.floor(Math.random() * templates.length)];

  const before = template.before;
  const after = template.after;
  const sentence = [before, word.word, after].filter(Boolean).join(' ');

  return { before, after, sentence };
}

// ─── Distractor generation ───────────────────────────────

/**
 * Pick 3 distractor words (English) that are different from the correct word.
 * Same-category pool is ageGroup-filtered when provided; fallback stays unconstrained for variety.
 */
function pickDistractors(correctWord: Word, difficulty: 1 | 2 | 3, ageGroup?: AgeGroup): string[] {
  // Same category pool (ageGroup-filtered if provided)
  const sameCategoryPool = WORDS.filter(
    (w) =>
      w.category === correctWord.category &&
      w.word !== correctWord.word &&
      (!ageGroup || w.ageGroups.includes(ageGroup))
  );

  // Fallback: same difficulty across all categories
  const fallbackPool = WORDS.filter(
    (w) =>
      w.difficulty <= difficulty &&
      w.word !== correctWord.word
  );

  const pool = sameCategoryPool.length >= 3 ? sameCategoryPool : fallbackPool;

  // Shuffle and pick 3 unique words
  const shuffled = [...pool].sort(() => Math.random() - 0.5);
  const seen = new Set<string>([correctWord.word]);
  const distractors: string[] = [];

  for (const w of shuffled) {
    if (!seen.has(w.word)) {
      distractors.push(w.word);
      seen.add(w.word);
    }
    if (distractors.length === 3) break;
  }

  return distractors;
}

// ─── Main question generator ─────────────────────────────

/**
 * Generate a complete GameQuestion.
 *
 * @param sentenceParts - If provided (from OpenAI), uses these. Otherwise uses fallback templates.
 */
export function generateGameQuestion(
  interests: Interest[],
  difficulty: 1 | 2 | 3,
  masteryStore?: MasteryStore,
  sentenceParts?: { before: string; after: string; sentence: string },
  ageGroup?: AgeGroup
): GameQuestion {
  const word = selectWord(interests, difficulty, masteryStore, ageGroup);

  // Get sentence parts (from LLM or fallback)
  const parts = sentenceParts ?? buildFallbackQuestion(word, difficulty);

  // Generate 3 distractors + correct word → shuffle into 4 options
  const distractors = pickDistractors(word, difficulty, ageGroup);
  const options = [...distractors];
  const correctIndex = Math.floor(Math.random() * 4);
  options.splice(correctIndex, 0, word.word);

  return {
    word,
    sentenceParts: [parts.before, parts.after],
    fullSentence: parts.sentence,
    options,
    correctIndex,
  };
}

/**
 * Generate a GameQuestion with a specific word (for use with pre-fetched LLM sentences).
 */
export function generateGameQuestionForWord(
  word: Word,
  difficulty: 1 | 2 | 3,
  sentenceParts?: { before: string; after: string; sentence: string },
  ageGroup?: AgeGroup
): GameQuestion {
  const parts = sentenceParts ?? buildFallbackQuestion(word, difficulty);
  const distractors = pickDistractors(word, difficulty, ageGroup);
  const options = [...distractors];
  const correctIndex = Math.floor(Math.random() * 4);
  options.splice(correctIndex, 0, word.word);

  return {
    word,
    sentenceParts: [parts.before, parts.after],
    fullSentence: parts.sentence,
    options,
    correctIndex,
  };
}
