import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import * as Haptics from 'expo-haptics';
import WordImage from '../../components/WordImage';
import { Colors } from '../../theme/colors';

interface AgeStepProps {
  initialAge?: number | null;
  onNext: (age: number) => void;
  onBack: () => void;
}

const AGES = [8, 9, 10, 11, 12, 13, 14, 15, 16, 17];

function getDifficultyLabel(age: number): string {
  if (age <= 10) return 'Beginner';
  if (age <= 13) return 'Intermediate';
  return 'Advanced';
}

export default function AgeStep({ initialAge = null, onNext, onBack }: AgeStepProps) {
  const [age, setAge] = useState<number | null>(initialAge);

  const handleSelectAge = (a: number) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setAge(a);
  };

  const handleNext = () => {
    if (age === null) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onNext(age);
  };

  return (
    <View style={styles.container}>
      <WordImage word="birthday" category="onboarding" size="hero" style={styles.headerImage} />
      <Text style={styles.title}>How old are you?</Text>
      <Text style={styles.subtitle}>?בן/בת כמה את/ה</Text>

      <View style={styles.ageGrid}>
        {AGES.map((a) => {
          const isSelected = age === a;
          return (
            <TouchableOpacity
              key={a}
              style={[styles.ageButton, isSelected && styles.ageButtonSelected]}
              onPress={() => handleSelectAge(a)}
              activeOpacity={0.7}
            >
              <Text style={[styles.ageText, isSelected && styles.ageTextSelected]}>
                {a}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {age !== null && (
        <View style={styles.difficultyHint}>
          <Text style={styles.difficultyHintText}>
            Level: {getDifficultyLabel(age)} ⭐
          </Text>
        </View>
      )}

      <View style={styles.buttonRow}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={onBack}
          activeOpacity={0.7}
        >
          <Text style={styles.backButtonText}>← Back</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.nextButton, age === null && styles.nextButtonDisabled]}
          onPress={handleNext}
          disabled={age === null}
          activeOpacity={0.7}
        >
          <Text style={styles.nextButtonText}>Next →</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 24,
    alignItems: 'center',
  },
  headerImage: {
    marginBottom: 12,
    borderRadius: 60,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: Colors.textPrimary,
    textAlign: 'center',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 18,
    color: Colors.textMuted,
    textAlign: 'center',
    writingDirection: 'rtl',
    marginBottom: 28,
  },
  ageGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 12,
    marginBottom: 20,
  },
  ageButton: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: Colors.surface,
    borderWidth: 3,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ageButtonSelected: {
    backgroundColor: Colors.accent,
    borderColor: Colors.accent,
    shadowColor: Colors.accent,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 10,
    elevation: 6,
  },
  ageText: {
    fontSize: 22,
    fontWeight: '800',
    color: Colors.textPrimary,
  },
  ageTextSelected: {
    color: Colors.textOnAccent,
  },
  difficultyHint: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    paddingVertical: 10,
    paddingHorizontal: 24,
    marginBottom: 20,
  },
  difficultyHintText: {
    color: Colors.accent,
    fontSize: 16,
    fontWeight: '700',
  },
  buttonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    gap: 12,
    marginTop: 8,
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
  nextButton: {
    flex: 1,
    backgroundColor: Colors.accent,
    paddingVertical: 16,
    borderRadius: 20,
    alignItems: 'center',
    shadowColor: Colors.accent,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 4,
  },
  nextButtonDisabled: {
    backgroundColor: Colors.locked,
    shadowOpacity: 0,
    elevation: 0,
  },
  nextButtonText: {
    color: Colors.textOnAccent,
    fontSize: 20,
    fontWeight: '800',
  },
});
