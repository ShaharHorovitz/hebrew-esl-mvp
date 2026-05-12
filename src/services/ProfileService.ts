import AsyncStorage from '@react-native-async-storage/async-storage';
import { UserProfile } from '../types';
import { getAgeGroup } from './StartingLevelService';

/**
 * Profile Service — User profile persistence
 *
 * Stores the user's name, age, gender, difficulty, interests,
 * placement result, and starting level.
 */

const PROFILE_KEY = '@esl_user_profile_v2';

/**
 * @deprecated Use deriveDifficultyV2 from StartingLevelService instead.
 * Kept for backward compatibility.
 */
export function deriveDifficulty(age: number): 1 | 2 | 3 {
  if (age <= 10) return 1;
  if (age <= 13) return 2;
  return 3;
}

/** Load user profile from AsyncStorage. Returns null if not found or invalid. */
export async function loadProfile(): Promise<UserProfile | null> {
  try {
    const raw = await AsyncStorage.getItem(PROFILE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<UserProfile>;
    // Validate required fields
    if (
      !parsed.name ||
      !parsed.age ||
      !parsed.gender ||
      !parsed.selectedInterests?.length ||
      !parsed.placementResult ||
      typeof parsed.startingLevel !== 'number'
    ) {
      return null;
    }
    // Lazy migration: profiles saved before ageGroup existed
    if (!parsed.ageGroup) {
      const migrated: UserProfile = { ...(parsed as UserProfile), ageGroup: getAgeGroup(parsed.age) };
      await saveProfile(migrated);
      return migrated;
    }
    return parsed as UserProfile;
  } catch {
    return null;
  }
}

/** Save user profile to AsyncStorage */
export async function saveProfile(profile: UserProfile): Promise<void> {
  try {
    await AsyncStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  } catch (error) {
    console.warn('Failed to save profile:', error);
  }
}

/** Clear user profile from AsyncStorage */
export async function clearProfile(): Promise<void> {
  try {
    await AsyncStorage.removeItem(PROFILE_KEY);
  } catch (error) {
    console.warn('Failed to clear profile:', error);
  }
}
