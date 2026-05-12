import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import WordImage from '../../components/WordImage';
import { Colors } from '../../theme/colors';

interface NameStepProps {
  initialName?: string;
  onNext: (name: string) => void;
}

export default function NameStep({ initialName = '', onNext }: NameStepProps) {
  const [name, setName] = useState(initialName);

  const handleNext = () => {
    if (!name.trim()) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onNext(name.trim());
  };

  return (
    <View style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.inner}
      >
        <WordImage word="hero" category="onboarding" size="hero" style={styles.headerImage} />
        <Text style={styles.title}>What's your name?</Text>
        <Text style={styles.subtitle}>?מה השם שלך</Text>

        <View style={styles.inputWrapper}>
          <View style={styles.inputGradientBorder}>
            <TextInput
              style={styles.nameInput}
              value={name}
              onChangeText={setName}
              placeholder="Type your name..."
              placeholderTextColor={Colors.textMuted}
              autoFocus
              maxLength={20}
              returnKeyType="next"
              onSubmitEditing={handleNext}
            />
          </View>
        </View>

        <TouchableOpacity
          style={[styles.nextButton, !name.trim() && styles.nextButtonDisabled]}
          onPress={handleNext}
          disabled={!name.trim()}
          activeOpacity={0.7}
        >
          <Text style={styles.nextButtonText}>Next</Text>
          <Text style={styles.nextArrow}>→</Text>
        </TouchableOpacity>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  inner: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerImage: {
    marginBottom: 16,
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
    fontSize: 18,
    color: Colors.textMuted,
    textAlign: 'center',
    writingDirection: 'rtl',
    marginBottom: 36,
  },
  inputWrapper: {
    width: '100%',
    marginBottom: 28,
  },
  inputGradientBorder: {
    borderRadius: 22,
    padding: 3,
    backgroundColor: Colors.accent,
  },
  nameInput: {
    backgroundColor: Colors.onboardingInput,
    borderRadius: 19,
    paddingVertical: 18,
    paddingHorizontal: 24,
    fontSize: 22,
    fontWeight: '700',
    color: Colors.textPrimary,
    textAlign: 'center',
  },
  nextButton: {
    flexDirection: 'row',
    backgroundColor: Colors.accent,
    paddingVertical: 16,
    paddingHorizontal: 48,
    borderRadius: 20,
    alignItems: 'center',
    gap: 8,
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
  nextArrow: {
    color: Colors.textOnAccent,
    fontSize: 20,
    fontWeight: '800',
  },
});
