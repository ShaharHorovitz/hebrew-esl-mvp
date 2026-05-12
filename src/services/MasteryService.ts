import AsyncStorage from '@react-native-async-storage/async-storage';
import { MasteryStore, WordMastery, Interest } from '../types';

const STORAGE_KEY = '@esl_mastery_v2';
const MASTERY_THRESHOLD = 3;            // correct answers to master a word
const DIFFICULTY_ADVANCE_RATIO = 0.7;   // 70% mastered to advance difficulty

export const DEFAULT_STORE: MasteryStore = {
  words: {},
  selectedInterests: [],
  currentDifficulty: 1,
  totalCorrect: 0,
  totalAnswered: 0,
};

// ─── Persistence ───────────────────────────────────────────

export async function loadMasteryStore(): Promise<MasteryStore> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_STORE };
    const parsed = JSON.parse(raw) as MasteryStore;
    // Basic validation
    if (!parsed.words || !Array.isArray(parsed.selectedInterests)) {
      return { ...DEFAULT_STORE };
    }
    return parsed;
  } catch (error) {
    console.warn('Failed to load mastery store, using defaults:', error);
    return { ...DEFAULT_STORE };
  }
}

export async function saveMasteryStore(store: MasteryStore): Promise<void> {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch (error) {
    console.warn('Failed to save mastery store:', error);
  }
}

export async function resetProgress(): Promise<void> {
  try {
    await AsyncStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    console.warn('Failed to reset progress:', error);
  }
}

// ─── Pure mastery logic (no side effects) ──────────────────

/** Record a correct answer for a word. Returns a new store. */
export function recordCorrectAnswer(
  store: MasteryStore,
  wordKey: string,
  difficulty: 1 | 2 | 3
): MasteryStore {
  const existing: WordMastery = store.words[wordKey] ?? {
    correctCount: 0,
    lastSeen: 0,
    mastered: false,
    difficulty,
  };

  const newCount = existing.correctCount + 1;
  const nowMastered = newCount >= MASTERY_THRESHOLD;

  return {
    ...store,
    totalCorrect: store.totalCorrect + 1,
    totalAnswered: store.totalAnswered + 1,
    words: {
      ...store.words,
      [wordKey]: {
        correctCount: newCount,
        lastSeen: Date.now(),
        mastered: nowMastered,
        difficulty,
      },
    },
  };
}

/** Record an answered question (for wrong answers — just bump totalAnswered). */
export function recordAnswer(store: MasteryStore): MasteryStore {
  return {
    ...store,
    totalAnswered: store.totalAnswered + 1,
  };
}

/** Check if a specific word is mastered */
export function isWordMastered(store: MasteryStore, wordKey: string): boolean {
  return store.words[wordKey]?.mastered === true;
}

/** Count words mastered at a specific difficulty level */
export function getMasteredCount(store: MasteryStore, difficulty: 1 | 2 | 3): number {
  return Object.values(store.words).filter(
    (m) => m.mastered && m.difficulty === difficulty
  ).length;
}

/** Should difficulty advance? True when ≥70% of available words at level are mastered */
export function shouldAdvanceDifficulty(
  _store: MasteryStore,
  availableWordsAtLevel: number,
  masteredAtLevel: number
): boolean {
  if (availableWordsAtLevel === 0) return false;
  return masteredAtLevel / availableWordsAtLevel >= DIFFICULTY_ADVANCE_RATIO;
}
