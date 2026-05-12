import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import * as Haptics from 'expo-haptics';
import WordImage from '../../components/WordImage';
import {
  Gender,
  Interest,
  PlacementResult,
  UserProfile,
  OnboardingSummary,
} from '../../types';
import { deriveDifficultyV2, calculateStartingLevel, getAgeGroup } from '../../services/StartingLevelService';
import { initializeLevelProgress, saveLevelProgress } from '../../services/LevelService';
import { useUserProfile } from '../../context/UserProfileContext';
import { Colors } from '../../theme/colors';

interface SummaryStepProps {
  name: string;
  age: number;
  gender: Gender;
  interests: Interest[];
  placementResult: PlacementResult;
  onComplete: () => void;
  onBack: () => void;
}


function getDifficultyLabel(d: 1 | 2 | 3): string {
  if (d === 1) return 'Beginner';
  if (d === 2) return 'Intermediate';
  return 'Advanced';
}

function getScoreEmoji(score: string): string {
  if (score === 'high') return '🔥';
  if (score === 'medium') return '👍';
  return '💪';
}

export default function SummaryStep({
  name,
  age,
  gender,
  interests,
  placementResult,
  onComplete,
  onBack,
}: SummaryStepProps) {
  const { setProfile } = useUserProfile();

  const difficulty = deriveDifficultyV2(age, placementResult.score);
  const startingLevel = calculateStartingLevel(age, placementResult.score);
  const ageGroup = getAgeGroup(age);

  const handleStart = async () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    // Build and save user profile
    const profile: UserProfile = {
      name,
      age,
      ageGroup,
      gender,
      difficulty,
      selectedInterests: interests,
      placementResult,
      startingLevel,
      createdAt: Date.now(),
    };
    await setProfile(profile);

    // Initialize level progress at the calculated starting level
    const levelProgress = initializeLevelProgress(startingLevel);
    await saveLevelProgress(levelProgress);

    // Build summary object (ready for Firebase)
    const summary: OnboardingSummary = {
      name,
      age,
      ageGroup,
      gender,
      interests,
      placementScore: placementResult.score,
      placementCorrect: placementResult.correctCount,
      placementTotal: placementResult.totalQuestions,
      derivedDifficulty: difficulty,
      startingLevel,
      completedAt: Date.now(),
    };
    console.log('[Onboarding Summary]', JSON.stringify(summary, null, 2));

    onComplete();
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <WordImage word={gender} category="onboarding" size="hero" style={styles.headerImage} />
        <Text style={styles.title}>Ready, {name}!</Text>
        <Text style={styles.subtitle}>Here's your profile</Text>

        {/* Profile card */}
        <View style={styles.profileCard}>
          <View style={styles.statRow}>
            <Text style={styles.statLabel}>Age</Text>
            <Text style={styles.statValue}>{age}</Text>
          </View>
          <View style={styles.divider} />

          <View style={styles.statRow}>
            <Text style={styles.statLabel}>Avatar</Text>
            <View style={styles.statRowRight}>
              <WordImage word={gender} category="onboarding" size="thumbnail" style={{ width: 28, height: 28, borderRadius: 14 }} />
              <Text style={styles.statValue}>{gender}</Text>
            </View>
          </View>
          <View style={styles.divider} />

          <View style={styles.statRow}>
            <Text style={styles.statLabel}>Interests</Text>
            <View style={styles.interestRow}>
              {interests.map((i) => (
                <WordImage key={i} word={i} category="interest" size="thumbnail" style={{ width: 28, height: 28, borderRadius: 8 }} />
              ))}
            </View>
          </View>
          <View style={styles.divider} />

          <View style={styles.statRow}>
            <Text style={styles.statLabel}>Placement</Text>
            <Text style={styles.statValue}>
              {getScoreEmoji(placementResult.score)}{' '}
              {placementResult.score.charAt(0).toUpperCase() + placementResult.score.slice(1)}{' '}
              ({placementResult.correctCount}/{placementResult.totalQuestions})
            </Text>
          </View>
          <View style={styles.divider} />

          <View style={styles.statRow}>
            <Text style={styles.statLabel}>Difficulty</Text>
            <Text style={[styles.statValue, { color: Colors.accent }]}>
              {getDifficultyLabel(difficulty)}
            </Text>
          </View>
          <View style={styles.divider} />

          <View style={styles.statRow}>
            <Text style={styles.statLabel}>Starting Level</Text>
            <View style={[styles.levelBadge, { backgroundColor: Colors.accent }]}>
              <Text style={styles.levelBadgeText}>Level {startingLevel}</Text>
            </View>
          </View>
        </View>

        {/* CTA Button */}
        <TouchableOpacity
          style={styles.startButton}
          onPress={handleStart}
          activeOpacity={0.7}
        >
          <Text style={styles.startButtonText}>Start Your Adventure! 🚀</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.backButton}
          onPress={onBack}
          activeOpacity={0.7}
        >
          <Text style={styles.backButtonText}>← Back</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 40,
    alignItems: 'center',
  },
  headerImage: {
    marginBottom: 8,
    borderRadius: 60,
  },
  title: {
    fontSize: 30,
    fontWeight: '800',
    color: Colors.textPrimary,
    textAlign: 'center',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    color: Colors.textMuted,
    textAlign: 'center',
    marginBottom: 24,
  },
  profileCard: {
    width: '100%',
    backgroundColor: Colors.onboardingCard,
    borderRadius: 24,
    padding: 20,
    borderWidth: 2,
    borderColor: Colors.border,
    marginBottom: 28,
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
  },
  statLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.textMuted,
  },
  statValue: {
    fontSize: 16,
    fontWeight: '800',
    color: Colors.textPrimary,
  },
  statRowRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  interestRow: {
    flexDirection: 'row',
    gap: 6,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.surface,
  },
  levelBadge: {
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  levelBadgeText: {
    fontSize: 14,
    fontWeight: '800',
    color: Colors.textOnAccent,
  },
  startButton: {
    width: '100%',
    backgroundColor: Colors.accent,
    paddingVertical: 18,
    borderRadius: 20,
    alignItems: 'center',
    shadowColor: Colors.accent,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 4,
    marginBottom: 12,
  },
  startButtonText: {
    color: Colors.textOnAccent,
    fontSize: 22,
    fontWeight: '800',
  },
  backButton: {
    paddingVertical: 12,
    paddingHorizontal: 20,
  },
  backButtonText: {
    color: Colors.textMuted,
    fontSize: 16,
    fontWeight: '600',
  },
});
