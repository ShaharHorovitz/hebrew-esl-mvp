import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import * as Haptics from 'expo-haptics';
import WordImage from '../../components/WordImage';
import { Interest } from '../../types';
import { Colors } from '../../theme/colors';

interface InterestsStepProps {
  initialInterests?: Interest[];
  onNext: (interests: Interest[]) => void;
  onBack: () => void;
}

const INTEREST_OPTIONS: { id: Interest; label: string }[] = [
  { id: 'basketball', label: 'Basketball' },
  { id: 'gaming', label: 'Gaming' },
  { id: 'dance', label: 'Dance' },
  { id: 'music', label: 'Music' },
  { id: 'science', label: 'Science' },
  { id: 'movies', label: 'Movies' },
];

export default function InterestsStep({ initialInterests = [], onNext, onBack }: InterestsStepProps) {
  const [selected, setSelected] = useState<Set<Interest>>(new Set(initialInterests));

  const toggleInterest = (interest: Interest) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(interest)) {
        next.delete(interest);
      } else {
        next.add(interest);
      }
      return next;
    });
  };

  const handleNext = () => {
    if (selected.size === 0) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onNext(Array.from(selected));
  };

  return (
    <View style={styles.container}>
      <WordImage word="sparkle" category="onboarding" size="hero" style={styles.headerImage} />
      <Text style={styles.title}>What do you love?</Text>
      <Text style={styles.subtitle}>?מה את/ה אוהב/ת</Text>

      <View style={styles.grid}>
        {INTEREST_OPTIONS.map((opt) => {
          const isSelected = selected.has(opt.id);
          return (
            <TouchableOpacity
              key={opt.id}
              style={[styles.card, isSelected && styles.cardSelected]}
              onPress={() => toggleInterest(opt.id)}
              activeOpacity={0.7}
            >
              {isSelected && (
                <View style={styles.checkmark}>
                  <Text style={styles.checkmarkText}>✓</Text>
                </View>
              )}
              <WordImage word={opt.id} category="interest" size="thumbnail" />
              <Text style={[styles.cardLabel, isSelected && styles.cardLabelSelected]}>
                {opt.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <View style={styles.buttonRow}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={onBack}
          activeOpacity={0.7}
        >
          <Text style={styles.backButtonText}>← Back</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.nextButton, selected.size === 0 && styles.nextButtonDisabled]}
          onPress={handleNext}
          disabled={selected.size === 0}
          activeOpacity={0.7}
        >
          <Text style={styles.nextButtonText}>
            {selected.size === 0
              ? 'Pick a topic!'
              : `Next (${selected.size}) →`}
          </Text>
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
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 12,
    marginBottom: 24,
  },
  card: {
    width: '45%',
    aspectRatio: 1.2,
    backgroundColor: Colors.surface,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: 'transparent',
    position: 'relative',
  },
  cardSelected: {
    borderColor: Colors.accent,
    backgroundColor: Colors.primaryLight,
  },
  checkmark: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: Colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkmarkText: {
    color: Colors.textOnAccent,
    fontSize: 14,
    fontWeight: '800',
  },
  cardLabel: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  cardLabelSelected: {
    color: Colors.accent,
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
