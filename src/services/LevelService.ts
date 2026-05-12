import AsyncStorage from '@react-native-async-storage/async-storage';
import { LevelNode, LevelProgress, LevelStatus, Interest, INTEREST_CATEGORIES } from '../types';

/**
 * Level Service — Level map generation and progress tracking
 *
 * 15 levels total:
 *   Levels 1-5  = difficulty 1 (ages 8-10)
 *   Levels 6-10 = difficulty 2 (ages 11-13)
 *   Levels 11-15 = difficulty 3 (ages 14-17)
 */

const LEVEL_PROGRESS_KEY = '@esl_level_progress_v2';
const TOTAL_LEVELS = 15;
const QUESTIONS_PER_LEVEL = 10;

// ─── Defaults ────────────────────────────────────────────

export const DEFAULT_LEVEL_PROGRESS: LevelProgress = {
  completedLevels: [],
  currentLevel: 1,
  starsByLevel: {},
};

// ─── Star calculation ────────────────────────────────────

/** Calculate stars earned: 100%=3★, ≥80%=2★, ≥60%=1★, <60%=0★ */
export function calculateStars(correct: number, total: number): number {
  const pct = correct / total;
  if (pct >= 1.0) return 3;
  if (pct >= 0.8) return 2;
  if (pct >= 0.6) return 1;
  return 0;
}

// ─── Level difficulty mapping ────────────────────────────

/** Get difficulty for a level ID: 1-5→1, 6-10→2, 11-15→3 */
export function getDifficultyForLevel(levelId: number): 1 | 2 | 3 {
  if (levelId <= 5) return 1;
  if (levelId <= 10) return 2;
  return 3;
}

// ─── Level node generation ───────────────────────────────

/** Generate the full 15-level map with lock/unlock status */
export function generateLevelNodes(
  interests: Interest[],
  progress: LevelProgress
): LevelNode[] {
  // Gather all categories from selected interests
  const allCategories: string[] = [];
  for (const interest of interests) {
    for (const cat of INTEREST_CATEGORIES[interest]) {
      if (!allCategories.includes(cat)) {
        allCategories.push(cat);
      }
    }
  }
  // Always include basic categories
  if (!allCategories.includes('colors')) allCategories.push('colors');
  if (!allCategories.includes('numbers')) allCategories.push('numbers');

  const levels: LevelNode[] = [];
  for (let id = 1; id <= TOTAL_LEVELS; id++) {
    const difficulty = getDifficultyForLevel(id);

    // Distribute categories across levels — rotate through available ones
    const levelCategories = allCategories.filter(
      (_, i) => i % 3 === (id - 1) % 3
    );
    const cats = levelCategories.length > 0 ? levelCategories : allCategories;

    let status: LevelStatus;
    if (progress.completedLevels.includes(id)) {
      status = 'completed';
    } else if (id === progress.currentLevel) {
      status = 'current';
    } else if (id < progress.currentLevel) {
      status = 'unlocked';
    } else {
      status = 'locked';
    }

    levels.push({
      id,
      title: `Level ${id}`,
      difficulty,
      wordCategories: cats,
      questionsPerRound: QUESTIONS_PER_LEVEL,
      status,
    });
  }
  return levels;
}

// ─── Progress management ─────────────────────────────────

/** Complete a level: update progress, award stars, unlock next */
export function completeLevel(
  progress: LevelProgress,
  levelId: number,
  correct: number,
  total: number
): LevelProgress {
  const stars = calculateStars(correct, total);
  const completedLevels = progress.completedLevels.includes(levelId)
    ? progress.completedLevels
    : [...progress.completedLevels, levelId];

  // Keep best star rating
  const existingStars = progress.starsByLevel[levelId] ?? 0;

  return {
    completedLevels,
    currentLevel: Math.max(progress.currentLevel, levelId + 1),
    starsByLevel: {
      ...progress.starsByLevel,
      [levelId]: Math.max(existingStars, stars),
    },
  };
}

/** Get total stars earned across all levels */
export function getTotalStars(progress: LevelProgress): number {
  return Object.values(progress.starsByLevel).reduce((sum, s) => sum + s, 0);
}

// ─── Level progress initialization ───────────────────

/** Initialize level progress at a custom starting level (from placement test) */
export function initializeLevelProgress(startingLevel: number): LevelProgress {
  return {
    completedLevels: [],
    currentLevel: Math.max(1, Math.min(TOTAL_LEVELS, startingLevel)),
    starsByLevel: {},
  };
}

// ─── Persistence ─────────────────────────────────────────

export async function loadLevelProgress(): Promise<LevelProgress> {
  try {
    const raw = await AsyncStorage.getItem(LEVEL_PROGRESS_KEY);
    if (!raw) return { ...DEFAULT_LEVEL_PROGRESS };
    const parsed = JSON.parse(raw) as LevelProgress;
    if (!parsed.completedLevels || typeof parsed.currentLevel !== 'number') {
      return { ...DEFAULT_LEVEL_PROGRESS };
    }
    return parsed;
  } catch {
    return { ...DEFAULT_LEVEL_PROGRESS };
  }
}

export async function saveLevelProgress(progress: LevelProgress): Promise<void> {
  try {
    await AsyncStorage.setItem(LEVEL_PROGRESS_KEY, JSON.stringify(progress));
  } catch (error) {
    console.warn('Failed to save level progress:', error);
  }
}
