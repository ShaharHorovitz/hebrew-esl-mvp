import { WORDS } from '../data/words';
import { AgeGroup, Word, QuizQuestion, Interest, INTEREST_CATEGORIES, MasteryStore } from '../types';

/**
 * Adaptive Word Service
 *
 * Handles word selection, filtering by interests/difficulty,
 * mastery-aware filtering, and quiz question generation.
 */

/** Basic categories always mixed in for variety — universally useful across interests */
const BASIC_CATEGORIES = ['colors', 'numbers', 'daily life', 'connectors'];

// ─── Multi-interest word pools ─────────────────────────────

/** Get all words matching an array of interests' related categories, optionally restricted by ageGroup */
export function getWordsByInterests(interests: Interest[], ageGroup?: AgeGroup): Word[] {
  const allCategories = new Set<string>();
  for (const interest of interests) {
    for (const cat of INTEREST_CATEGORIES[interest]) {
      allCategories.add(cat);
    }
  }
  // Always include basic categories for variety
  for (const cat of BASIC_CATEGORIES) {
    allCategories.add(cat);
  }
  const byCategory = WORDS.filter((w) => allCategories.has(w.category));
  if (!ageGroup) return byCategory;

  const byAge = byCategory.filter((w) => w.ageGroups.includes(ageGroup));
  // Fall back to category-only pool if ageGroup filter empties the set
  return byAge.length > 0 ? byAge : byCategory;
}

/** Get words filtered by interests + difficulty (+ optional ageGroup), excluding mastered words */
export function getAvailableWords(
  interests: Interest[],
  difficulty: 1 | 2 | 3,
  masteryStore?: MasteryStore,
  ageGroup?: AgeGroup
): Word[] {
  const pool = getWordsByInterests(interests, ageGroup).filter(
    (w) => w.difficulty <= difficulty
  );

  if (!masteryStore) return pool;

  const filtered = pool.filter((w) => !masteryStore.words[w.word]?.mastered);

  // Edge case: if ALL words are mastered, fall back to full pool (review mode)
  return filtered.length > 0 ? filtered : pool;
}

// ─── Word selection ────────────────────────────────────────

/** Pick a random word with verb de-duplication and mastery awareness */
export function selectWord(
  interests: Interest[],
  difficulty: 1 | 2 | 3,
  masteryStore?: MasteryStore,
  ageGroup?: AgeGroup
): Word {
  const pool = getAvailableWords(interests, difficulty, masteryStore, ageGroup);

  // Verb de-duplication: when multiple interests share 'verbs' category,
  // cap verb selection at ~30% to keep topical words dominant.
  const nonVerbs = pool.filter((w) => w.category !== 'verbs');
  const verbs = pool.filter((w) => w.category === 'verbs');

  let source: Word[];
  if (nonVerbs.length > 0 && verbs.length > 0) {
    source = Math.random() < 0.7 ? nonVerbs : verbs;
  } else {
    source = pool;
  }

  // Within chosen source, prefer words at current difficulty (70% chance)
  const atLevel = source.filter((w) => w.difficulty === difficulty);
  const useCurrentLevel = atLevel.length > 0 && Math.random() < 0.7;
  const finalPool = useCurrentLevel ? atLevel : source;

  return finalPool[Math.floor(Math.random() * finalPool.length)];
}

// ─── Quiz question generation ──────────────────────────────

/** Generate 3 multiple-choice Hebrew options including the correct translation */
export function generateQuizQuestion(
  interests: Interest[],
  difficulty: 1 | 2 | 3,
  masteryStore?: MasteryStore,
  ageGroup?: AgeGroup
): QuizQuestion {
  const correctWord = selectWord(interests, difficulty, masteryStore, ageGroup);

  // Build distractor pool from words in the same category first (ageGroup-filtered),
  // then fall back to same difficulty across all categories (unconstrained — variety > strictness).
  // Exclude words with the same Hebrew translation to avoid duplicates.
  const sameCategoryPool = WORDS.filter(
    (w) =>
      w.category === correctWord.category &&
      w.word !== correctWord.word &&
      w.hebrew !== correctWord.hebrew &&
      (!ageGroup || w.ageGroups.includes(ageGroup))
  );
  const fallbackPool = WORDS.filter(
    (w) =>
      w.difficulty <= difficulty &&
      w.word !== correctWord.word &&
      w.hebrew !== correctWord.hebrew
  );

  const distractorPool = sameCategoryPool.length >= 2 ? sameCategoryPool : fallbackPool;

  // Shuffle and pick 2 distractors with unique Hebrew translations
  const shuffled = [...distractorPool].sort(() => Math.random() - 0.5);
  const seenHebrew = new Set<string>([correctWord.hebrew]);
  const distractors: string[] = [];

  for (const w of shuffled) {
    if (!seenHebrew.has(w.hebrew)) {
      distractors.push(w.hebrew);
      seenHebrew.add(w.hebrew);
    }
    if (distractors.length === 2) break;
  }

  // Build options array with correct Hebrew answer at random position
  const options = [...distractors];
  const correctIndex = Math.floor(Math.random() * 3);
  options.splice(correctIndex, 0, correctWord.hebrew);

  return {
    word: correctWord,
    options,
    correctIndex,
  };
}

// ─── Helpers ───────────────────────────────────────────────

/** Get all unique categories available in the dataset */
export function getAllCategories(): string[] {
  return [...new Set(WORDS.map((w) => w.category))];
}

/** Get all available interests */
export function getAllInterests(): Interest[] {
  return Object.keys(INTEREST_CATEGORIES) as Interest[];
}
