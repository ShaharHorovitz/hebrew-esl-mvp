import React, { useState, useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Animated } from 'react-native';
import * as Speech from 'expo-speech';
import ConfettiCannon from 'react-native-confetti-cannon';
import { QuizQuestion } from '../types';
import WordImage from './WordImage';
import { Colors } from '../theme/colors';

interface LearningCardProps {
  question: QuizQuestion;
  onAnswer: (isCorrect: boolean) => void;
  sentence?: string | null;
  sentenceLoading?: boolean;
}

/** Parse **bold** markdown in AI sentence to render bold text */
function renderSentence(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/);
  return parts.map((part, i) =>
    i % 2 === 1 ? (
      <Text key={i} style={{ fontWeight: '800', color: Colors.primary }}>
        {part}
      </Text>
    ) : (
      <Text key={i}>{part}</Text>
    )
  );
}

export default function LearningCard({ question, onAnswer, sentence, sentenceLoading }: LearningCardProps) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [answered, setAnswered] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const shakeAnim = useRef(new Animated.Value(0)).current;

  const handleSpeak = () => {
    Speech.speak(question.word.word, {
      language: 'en-US',
      rate: 0.8, // slower for children
    });
  };

  const triggerShake = () => {
    Animated.sequence([
      Animated.timing(shakeAnim, { toValue: 12, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -12, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 10, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -10, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 0, duration: 60, useNativeDriver: true }),
    ]).start();
  };

  const handleSelect = (index: number) => {
    if (answered) return;

    const isCorrect = index === question.correctIndex;
    setSelectedIndex(index);
    setAnswered(true);

    if (isCorrect) {
      setShowConfetti(true);
      // Proceed after celebration delay
      setTimeout(() => {
        onAnswer(true);
        setSelectedIndex(null);
        setAnswered(false);
        setShowConfetti(false);
      }, 1600);
    } else {
      // Shake and let child retry
      triggerShake();
      setTimeout(() => {
        setSelectedIndex(null);
        setAnswered(false);
      }, 1200);
    }
  };

  const getOptionStyle = (index: number) => {
    if (!answered || selectedIndex === null) return styles.option;
    if (index === question.correctIndex && selectedIndex === index)
      return [styles.option, styles.correct];
    if (index === selectedIndex) return [styles.option, styles.incorrect];
    return styles.option;
  };

  const getOptionTextStyle = (index: number) => {
    if (!answered || selectedIndex === null) return styles.optionText;
    if (index === question.correctIndex && selectedIndex === index)
      return [styles.optionText, styles.correctText];
    if (index === selectedIndex) return [styles.optionText, styles.incorrectText];
    return styles.optionText;
  };

  const difficultyLabel = ['', 'Easy', 'Medium', 'Hard'][question.word.difficulty];
  const difficultyColor = ['', Colors.correct, Colors.warning, Colors.incorrect][question.word.difficulty];

  return (
    <View style={styles.wrapper}>
      <Animated.View style={[styles.card, { transform: [{ translateX: shakeAnim }] }]}>
        {/* Category & difficulty badge */}
        <View style={styles.badges}>
          <View style={styles.categoryBadge}>
            <Text style={styles.categoryBadgeText}>{question.word.category}</Text>
          </View>
          <View style={[styles.difficultyBadge, { backgroundColor: difficultyColor }]}>
            <Text style={styles.badgeText}>{difficultyLabel}</Text>
          </View>
        </View>

        {/* Prompt */}
        <Text style={styles.prompt}>?מה התרגום</Text>

        {/* Word display with image and speaker */}
        <View style={styles.wordContainer}>
          <WordImage
            word={question.word.word}
            category={question.word.category}
            size="card"
            showOverlay
          />
          <View style={styles.wordOverlay}>
            <Text style={styles.word}>{question.word.word.toUpperCase()}</Text>
            <TouchableOpacity onPress={handleSpeak} style={styles.speakButton} activeOpacity={0.6}>
              <Text style={styles.speakIcon}>🔊</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* AI sentence hint */}
        {sentenceLoading && (
          <View style={styles.sentenceContainer}>
            <Text style={styles.sentenceLoading}>Loading hint...</Text>
          </View>
        )}
        {sentence && !sentenceLoading && (
          <View style={styles.sentenceContainer}>
            <Text style={styles.sentenceText}>{renderSentence(sentence)}</Text>
          </View>
        )}

        {/* Hebrew multiple choice options */}
        <View style={styles.optionsContainer}>
          {question.options.map((option, index) => (
            <TouchableOpacity
              key={`${option}-${index}`}
              style={getOptionStyle(index)}
              onPress={() => handleSelect(index)}
              activeOpacity={0.7}
              disabled={answered}
            >
              <Text style={styles.optionNumber}>{index + 1}</Text>
              <Text style={getOptionTextStyle(index)}>{option}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Feedback */}
        {answered && selectedIndex !== null && (
          <Text
            style={[
              styles.feedback,
              selectedIndex === question.correctIndex
                ? styles.feedbackCorrect
                : styles.feedbackIncorrect,
            ]}
          >
            {selectedIndex === question.correctIndex ? '!כל הכבוד 🎉' : '!לא נכון, נסה שוב 🔄'}
          </Text>
        )}
      </Animated.View>

      {/* Confetti overlay */}
      {showConfetti && (
        <ConfettiCannon
          count={60}
          origin={{ x: -10, y: 0 }}
          fadeOut
          autoStart
          fallSpeed={2500}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'relative',
  },
  card: {
    backgroundColor: Colors.backgroundCard,
    borderRadius: 24,
    padding: 24,
    marginHorizontal: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 6,
  },
  badges: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  categoryBadge: {
    backgroundColor: Colors.surfaceLight,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  categoryBadgeText: {
    color: Colors.primaryLight,
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'capitalize',
  },
  difficultyBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: '700',
  },
  prompt: {
    fontSize: 18,
    color: Colors.textMuted,
    textAlign: 'center',
    marginBottom: 8,
    writingDirection: 'rtl',
  },
  wordContainer: {
    borderRadius: 16,
    marginBottom: 20,
    overflow: 'hidden',
    position: 'relative' as const,
  },
  wordOverlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  },
  word: {
    fontSize: 32,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 3,
    textShadowColor: 'rgba(0,0,0,0.6)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 6,
  },
  speakButton: {
    marginTop: 10,
    paddingVertical: 6,
    paddingHorizontal: 20,
    backgroundColor: 'rgba(255,255,255,0.25)',
    borderRadius: 20,
  },
  speakIcon: {
    fontSize: 28,
  },
  sentenceContainer: {
    backgroundColor: Colors.surfaceLight,
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
    borderLeftWidth: 3,
    borderLeftColor: Colors.accent,
  },
  sentenceText: {
    fontSize: 16,
    color: Colors.textDark,
    fontStyle: 'italic',
    textAlign: 'center',
    lineHeight: 22,
  },
  sentenceLoading: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
  },
  optionsContainer: {
    gap: 10,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surfaceLight,
    borderRadius: 16,
    padding: 14,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  correct: {
    backgroundColor: '#E8F5E9',
    borderColor: Colors.correct,
  },
  incorrect: {
    backgroundColor: '#FFEBEE',
    borderColor: Colors.incorrect,
  },
  optionNumber: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Colors.surfaceLight,
    textAlign: 'center',
    lineHeight: 28,
    fontSize: 14,
    fontWeight: '700',
    color: '#666',
    marginRight: 12,
  },
  optionText: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
    flex: 1,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  correctText: {
    color: '#2E7D32',
  },
  incorrectText: {
    color: '#C62828',
  },
  feedback: {
    marginTop: 14,
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'center',
    paddingVertical: 8,
    writingDirection: 'rtl',
  },
  feedbackCorrect: {
    color: Colors.correct,
  },
  feedbackIncorrect: {
    color: Colors.incorrect,
  },
});
