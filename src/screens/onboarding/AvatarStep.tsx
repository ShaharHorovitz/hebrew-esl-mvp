import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import * as Haptics from 'expo-haptics';
import WordImage from '../../components/WordImage';
import { Gender } from '../../types';
import { Colors } from '../../theme/colors';

interface AvatarStepProps {
  initialGender?: Gender | null;
  onNext: (gender: Gender) => void;
  onBack: () => void;
}

const AVATAR_OPTIONS: { id: Gender; label: string }[] = [
  { id: 'boy', label: 'Boy' },
  { id: 'girl', label: 'Girl' },
  { id: 'other', label: 'Other' },
];

export default function AvatarStep({ initialGender = null, onNext, onBack }: AvatarStepProps) {
  const [gender, setGender] = useState<Gender | null>(initialGender);

  const handleSelect = (g: Gender) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setGender(g);
  };

  const handleNext = () => {
    if (!gender) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onNext(gender);
  };

  return (
    <View style={styles.container}>
      <WordImage word="masks" category="onboarding" size="hero" style={styles.headerImage} />
      <Text style={styles.title}>Choose your Avatar</Text>
      <Text style={styles.subtitle}>?מי את/ה</Text>

      <View style={styles.avatarRow}>
        {AVATAR_OPTIONS.map((opt) => {
          const isSelected = gender === opt.id;
          return (
            <TouchableOpacity
              key={opt.id}
              style={[styles.avatarCard, isSelected && styles.avatarCardSelected]}
              onPress={() => handleSelect(opt.id)}
              activeOpacity={0.7}
            >
              <WordImage word={opt.id} category="onboarding" size="thumbnail" />
              <Text style={[styles.avatarLabel, isSelected && styles.avatarLabelSelected]}>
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
          style={[styles.nextButton, !gender && styles.nextButtonDisabled]}
          onPress={handleNext}
          disabled={!gender}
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
    marginBottom: 32,
  },
  avatarRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 16,
    marginBottom: 32,
  },
  avatarCard: {
    width: 100,
    height: 120,
    borderRadius: 24,
    backgroundColor: Colors.surface,
    borderWidth: 3,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  avatarCardSelected: {
    borderColor: Colors.accent,
    backgroundColor: Colors.primaryLight,
    shadowColor: Colors.accent,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 12,
    elevation: 6,
  },
  avatarLabel: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  avatarLabelSelected: {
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
