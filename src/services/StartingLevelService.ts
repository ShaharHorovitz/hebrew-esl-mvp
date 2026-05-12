import { PlacementScore } from '../types';

/**
 * Starting Level Service — Maps Age + Placement Score → Starting Level & Difficulty
 *
 * Age groups: Young (8-10), Middle (11-13), Teen (14-17)
 * Each group × score → a level range; we pick the midpoint.
 */

type AgeGroup = 'young' | 'middle' | 'teen';

function getAgeGroup(age: number): AgeGroup {
  if (age <= 10) return 'young';
  if (age <= 13) return 'middle';
  return 'teen';
}

const LEVEL_MATRIX: Record<AgeGroup, Record<PlacementScore, [number, number]>> = {
  young:  { low: [1, 3],  medium: [3, 5],  high: [5, 7] },
  middle: { low: [3, 5],  medium: [5, 8],  high: [8, 10] },
  teen:   { low: [5, 7],  medium: [7, 10], high: [10, 13] },
};

/** Calculate starting level from age and placement score (returns 1-15) */
export function calculateStartingLevel(
  age: number,
  placementScore: PlacementScore
): number {
  const ageGroup = getAgeGroup(age);
  const [min, max] = LEVEL_MATRIX[ageGroup][placementScore];
  return Math.min(15, Math.max(1, Math.round((min + max) / 2)));
}

/**
 * Updated difficulty derivation: age + placement score
 * Base difficulty from age, then ±1 from placement.
 */
export function deriveDifficultyV2(
  age: number,
  placementScore: PlacementScore
): 1 | 2 | 3 {
  // Base difficulty from age
  let baseDifficulty: number;
  if (age <= 10) baseDifficulty = 1;
  else if (age <= 13) baseDifficulty = 2;
  else baseDifficulty = 3;

  // Placement adjustment
  let adjustment = 0;
  if (placementScore === 'high') adjustment = 1;
  else if (placementScore === 'low') adjustment = -1;

  const final = Math.max(1, Math.min(3, baseDifficulty + adjustment));
  return final as 1 | 2 | 3;
}
