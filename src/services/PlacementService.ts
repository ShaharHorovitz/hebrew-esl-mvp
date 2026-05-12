import { PlacementAnswer, PlacementResult, PlacementScore } from '../types';

/**
 * Placement Service — Mini-test for determining starting level
 *
 * 5 hardcoded questions of increasing difficulty (2 easy, 2 medium, 1 hard).
 * Weighted scoring: harder questions are worth more.
 */

export interface PlacementQuestion {
  id: number;
  difficulty: 1 | 2 | 3;
  prompt: string;
  options: string[];
  correctIndex: number;
}

export const PLACEMENT_QUESTIONS: PlacementQuestion[] = [
  // ── Difficulty 1 (Easy) ──────────────────────────────────
  {
    id: 1,
    difficulty: 1,
    prompt: 'Which word is a color?',
    options: ['Apple', 'Blue', 'Run'],
    correctIndex: 1,
  },
  {
    id: 2,
    difficulty: 1,
    prompt: 'Which word is an animal?',
    options: ['Table', 'Happy', 'Dog'],
    correctIndex: 2,
  },

  // ── Difficulty 2 (Medium) ────────────────────────────────
  {
    id: 3,
    difficulty: 2,
    prompt: 'Complete: I ___ to the park yesterday.',
    options: ['Go', 'Went', 'Going'],
    correctIndex: 1,
  },
  {
    id: 4,
    difficulty: 2,
    prompt: 'Choose the correct word: She ___ a beautiful song.',
    options: ['Singed', 'Sang', 'Singing'],
    correctIndex: 1,
  },

  // ── Difficulty 3 (Hard) ──────────────────────────────────
  {
    id: 5,
    difficulty: 3,
    prompt: 'Choose the synonym for "Vast":',
    options: ['Small', 'Huge', 'Quick'],
    correctIndex: 1,
  },
];

/**
 * Calculate placement score using weighted scoring.
 * Hard questions count for more than easy ones.
 */
export function calculatePlacementScore(answers: PlacementAnswer[]): PlacementScore {
  let weightedScore = 0;
  let maxScore = 0;

  for (const a of answers) {
    const weight = a.difficulty; // 1, 2, or 3
    maxScore += weight;
    if (a.isCorrect) weightedScore += weight;
  }

  const ratio = maxScore > 0 ? weightedScore / maxScore : 0;

  if (ratio >= 0.7) return 'high';
  if (ratio >= 0.4) return 'medium';
  return 'low';
}

/** Build a PlacementResult from a list of answers */
export function buildPlacementResult(answers: PlacementAnswer[]): PlacementResult {
  return {
    answers,
    score: calculatePlacementScore(answers),
    correctCount: answers.filter((a) => a.isCorrect).length,
    totalQuestions: answers.length,
  };
}
