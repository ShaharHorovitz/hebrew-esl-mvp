import React, { useState, useCallback } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import * as Haptics from 'expo-haptics';
import WordImage from '../../components/WordImage';
import { PlacementAnswer, PlacementResult } from '../../types';
import {
  PLACEMENT_QUESTIONS,
  PlacementQuestion,
  buildPlacementResult,
} from '../../services/PlacementService';
import { Colors } from '../../theme/colors';

interface PlacementTestStepProps {
  onComplete: (result: PlacementResult) => void;
  onBack: () => void;
}

export default function PlacementTestStep({ onComplete, onBack }: PlacementTestStepProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<PlacementAnswer[]>([]);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);

  const question: PlacementQuestion | undefined = PLACEMENT_QUESTIONS[currentIndex];
  const totalQuestions = PLACEMENT_QUESTIONS.length;

  const handleAnswer = useCallback(
    (optionIndex: number) => {
      if (showFeedback || !question) return;

      const isCorrect = optionIndex === question.correctIndex;
      setSelectedOption(optionIndex);
      setShowFeedback(true);

      // Haptic feedback
      if (isCorrect) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      } else {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      }

      const answer: PlacementAnswer = {
        questionId: question.id,
        selectedAnswer: question.options[optionIndex],
        isCorrect,
        difficulty: question.difficulty,
      };

      const newAnswers = [...answers, answer];

      // Auto-advance after feedback delay
      setTimeout(() => {
        setSelectedOption(null);
        setShowFeedback(false);

        if (currentIndex + 1 >= totalQuestions) {
          // All questions done — calculate result
          const result = buildPlacementResult(newAnswers);
          onComplete(result);
        } else {
          setAnswers(newAnswers);
          setCurrentIndex(currentIndex + 1);
        }
      }, 1000);
    },
    [showFeedback, question, answers, currentIndex, totalQuestions, onComplete]
  );

  if (!question) return null;

  const getDifficultyLabel = (d: 1 | 2 | 3) => {
    if (d === 1) return 'Easy';
    if (d === 2) return 'Medium';
    return 'Hard';
  };

  const getDifficultyColor = (d: 1 | 2 | 3) => {
    if (d === 1) return Colors.accent;
    if (d === 2) return Colors.warning;
    return Colors.incorrect;
  };

  return (
    <View style={styles.container}>
      <WordImage word="brain" category="onboarding" size="hero" style={styles.headerImage} />
      <Text style={styles.title}>Quick Test</Text>
      <Text style={styles.subtitle}>Let's see what you know!</Text>

      {/* Progress dots */}
      <View style={styles.progressRow}>
        {Array.from({ length: totalQuestions }).map((_, i) => (
          <View
            key={i}
            style={[
              styles.progressDot,
              i === currentIndex && styles.progressDotActive,
              i < currentIndex && styles.progressDotDone,
            ]}
          />
        ))}
      </View>

      {/* Question card */}
      <View key={question.id} style={styles.questionCard}>
        <View style={[styles.difficultyBadge, { backgroundColor: getDifficultyColor(question.difficulty) }]}>
          <Text style={styles.difficultyText}>{getDifficultyLabel(question.difficulty)}</Text>
        </View>

        <Text style={styles.questionText}>{question.prompt}</Text>

        <View style={styles.optionsContainer}>
          {question.options.map((option, idx) => {
            let optStyle = styles.option;
            let textStyle = styles.optionText;

            if (showFeedback && idx === question.correctIndex) {
              optStyle = { ...styles.option, ...styles.optionCorrect };
              textStyle = { ...styles.optionText, ...styles.optionTextFeedback };
            } else if (showFeedback && idx === selectedOption && !question.options[idx]) {
              // Wrong selection
            }
            if (showFeedback && idx === selectedOption && idx !== question.correctIndex) {
              optStyle = { ...styles.option, ...styles.optionWrong };
              textStyle = { ...styles.optionText, ...styles.optionTextFeedback };
            }

            return (
              <TouchableOpacity
                key={idx}
                style={[
                  styles.option,
                  showFeedback && idx === question.correctIndex && styles.optionCorrect,
                  showFeedback && idx === selectedOption && idx !== question.correctIndex && styles.optionWrong,
                ]}
                onPress={() => handleAnswer(idx)}
                disabled={showFeedback}
                activeOpacity={0.7}
              >
                <Text
                  style={[
                    styles.optionText,
                    showFeedback && (idx === question.correctIndex || idx === selectedOption) && styles.optionTextFeedback,
                  ]}
                >
                  {option}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {showFeedback && (
          <Text style={[
            styles.feedbackText,
            selectedOption === question.correctIndex
              ? styles.feedbackCorrect
              : styles.feedbackWrong,
          ]}>
            {selectedOption === question.correctIndex ? 'Correct! ✓' : 'Not quite — moving on!'}
          </Text>
        )}
      </View>

      {currentIndex === 0 && (
        <TouchableOpacity
          style={styles.backButton}
          onPress={onBack}
          activeOpacity={0.7}
        >
          <Text style={styles.backButtonText}>← Back</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 16,
    alignItems: 'center',
  },
  headerImage: {
    marginBottom: 8,
    borderRadius: 60,
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    color: Colors.textPrimary,
    textAlign: 'center',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    color: Colors.textMuted,
    textAlign: 'center',
    marginBottom: 16,
  },
  progressRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 24,
  },
  progressDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: Colors.locked,
  },
  progressDotActive: {
    width: 24,
    borderRadius: 6,
    backgroundColor: Colors.accent,
  },
  progressDotDone: {
    backgroundColor: Colors.accentDark,
  },
  questionCard: {
    width: '100%',
    backgroundColor: Colors.onboardingCard,
    borderRadius: 24,
    padding: 24,
    borderWidth: 2,
    borderColor: Colors.border,
  },
  difficultyBadge: {
    alignSelf: 'flex-start',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 4,
    marginBottom: 16,
  },
  difficultyText: {
    fontSize: 12,
    fontWeight: '800',
    color: Colors.textOnAccent,
    textTransform: 'uppercase',
  },
  questionText: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: 20,
    lineHeight: 28,
  },
  optionsContainer: {
    gap: 10,
  },
  option: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderWidth: 2,
    borderColor: Colors.border,
  },
  optionCorrect: {
    backgroundColor: '#0D3B21',
    borderColor: Colors.correct,
  },
  optionWrong: {
    backgroundColor: '#3B0D0D',
    borderColor: Colors.incorrect,
  },
  optionText: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.textPrimary,
    textAlign: 'center',
  },
  optionTextFeedback: {
    color: '#FFFFFF',
  },
  feedbackText: {
    fontSize: 16,
    fontWeight: '700',
    textAlign: 'center',
    marginTop: 16,
  },
  feedbackCorrect: {
    color: Colors.correct,
  },
  feedbackWrong: {
    color: Colors.incorrect,
  },
  backButton: {
    marginTop: 16,
    paddingVertical: 12,
    paddingHorizontal: 20,
  },
  backButtonText: {
    color: Colors.textMuted,
    fontSize: 16,
    fontWeight: '600',
  },
});
