import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  SafeAreaView,
} from 'react-native';
import * as Speech from 'expo-speech';
import ConfettiCannon from 'react-native-confetti-cannon';
import { GameQuestion } from '../types';
import WordImage from './WordImage';
import ProgressBar from './ProgressBar';
import { Colors } from '../theme/colors';

interface GameScreenProps {
  question: GameQuestion;
  onAnswer: (isCorrect: boolean) => void;
  questionNumber: number;
  totalQuestions: number;
  onBack: () => void;
}

// Uniform soft pastel color for all word bubbles
const BUBBLE_COLOR = Colors.surfaceLight;
const BUBBLE_BORDER = Colors.border;

export default function GameScreen({
  question,
  onAnswer,
  questionNumber,
  totalQuestions,
  onBack,
}: GameScreenProps) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [answered, setAnswered] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [filledWord, setFilledWord] = useState<string | null>(null);

  // Animations
  const shakeAnim = useRef(new Animated.Value(0)).current;
  const blankScaleAnim = useRef(new Animated.Value(1)).current;
  const blankBgAnim = useRef(new Animated.Value(0)).current;
  const hebrewOpacity = useRef(new Animated.Value(0)).current;
  const bubbleScales = useRef(
    question.options.map(() => new Animated.Value(1))
  ).current;

  // Reset animations when question changes
  useEffect(() => {
    setSelectedIndex(null);
    setAnswered(false);
    setShowConfetti(false);
    setFilledWord(null);
    shakeAnim.setValue(0);
    blankScaleAnim.setValue(1);
    blankBgAnim.setValue(0);
    hebrewOpacity.setValue(0);
    bubbleScales.forEach((s) => s.setValue(1));
  }, [question]);

  const speakSentence = () => {
    Speech.speak(question.fullSentence, {
      language: 'en-US',
      rate: 0.75,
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

  const handleBubbleTap = (index: number) => {
    if (answered) return;

    // Scale pulse on tap
    Animated.sequence([
      Animated.timing(bubbleScales[index], {
        toValue: 0.9,
        duration: 80,
        useNativeDriver: true,
      }),
      Animated.timing(bubbleScales[index], {
        toValue: 1,
        duration: 80,
        useNativeDriver: true,
      }),
    ]).start();

    const isCorrect = index === question.correctIndex;
    setSelectedIndex(index);
    setAnswered(true);

    if (isCorrect) {
      // Fill the blank with the correct word
      setFilledWord(question.options[index]);

      // Animate blank background to green + bounce
      // Note: bg color uses JS driver, scale uses JS driver too
      // (can't mix native/JS drivers on the same Animated.View)
      Animated.parallel([
        Animated.timing(blankBgAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: false,
        }),
        Animated.sequence([
          Animated.timing(blankScaleAnim, {
            toValue: 1.15,
            duration: 200,
            useNativeDriver: false,
          }),
          Animated.timing(blankScaleAnim, {
            toValue: 1,
            duration: 200,
            useNativeDriver: false,
          }),
        ]),
      ]).start();

      // Show confetti
      setShowConfetti(true);

      // Speak full sentence
      setTimeout(() => speakSentence(), 400);

      // Fade in Hebrew translation
      Animated.timing(hebrewOpacity, {
        toValue: 1,
        duration: 500,
        delay: 300,
        useNativeDriver: true,
      }).start();

      // Auto-advance after celebration
      setTimeout(() => {
        onAnswer(true);
        setShowConfetti(false);
      }, 2500);
    } else {
      // Wrong answer: shake the selected bubble
      triggerShake();
      setTimeout(() => {
        setSelectedIndex(null);
        setAnswered(false);
        // Reset bubble scale
        bubbleScales[index].setValue(1);
      }, 800);
    }
  };

  const getBubbleStyle = (index: number) => {
    if (answered && selectedIndex === index) {
      if (index === question.correctIndex) {
        return [styles.bubble, styles.bubbleCorrect];
      }
      return [styles.bubble, styles.bubbleIncorrect];
    }
    return styles.bubble;
  };

  const blankBgColor = blankBgAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['#FFFFFF', '#E8F5E9'],
  });

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backButton}>
          <Text style={styles.backText}>← Topics</Text>
        </TouchableOpacity>
      </View>

      {/* Hearts progress */}
      <ProgressBar
        current={questionNumber}
        total={totalQuestions}
        variant="hearts"
      />

      {/* Image area — Unsplash photo */}
      <View style={styles.imageArea}>
        <View style={styles.imageBox}>
          <WordImage
            word={question.word.word}
            category={question.word.category}
            size="hero"
          />
        </View>
      </View>

      {/* Sentence with blank */}
      <View style={styles.sentenceArea}>
        <Animated.View style={{ transform: [{ translateX: shakeAnim }] }}>
          <View style={styles.sentenceRow}>
            {question.sentenceParts[0] ? (
              <Text style={styles.sentenceText}>{question.sentenceParts[0]} </Text>
            ) : null}
            <Animated.View
              style={[
                styles.blank,
                {
                  backgroundColor: blankBgColor,
                  transform: [{ scale: blankScaleAnim }],
                },
              ]}
            >
              <Text
                style={[
                  styles.blankText,
                  filledWord ? styles.blankTextFilled : null,
                ]}
              >
                {filledWord ?? '______'}
              </Text>
            </Animated.View>
            {question.sentenceParts[1] ? (
              <Text style={styles.sentenceText}> {question.sentenceParts[1]}</Text>
            ) : null}
          </View>
        </Animated.View>

        {/* TTS button */}
        {filledWord && (
          <TouchableOpacity onPress={speakSentence} style={styles.speakButton}>
            <Text style={styles.speakIcon}>🔊</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Hebrew translation (fades in after correct) */}
      <Animated.View style={[styles.hebrewArea, { opacity: hebrewOpacity }]}>
        <Text style={styles.hebrewText}>{question.word.hebrew}</Text>
      </Animated.View>

      {/* Word bubbles */}
      <View style={styles.bubblesContainer}>
        {question.options.map((option, index) => (
          <Animated.View
            key={`${option}-${index}`}
            style={{ transform: [{ scale: bubbleScales[index] }] }}
          >
            <TouchableOpacity
              style={getBubbleStyle(index)}
              onPress={() => handleBubbleTap(index)}
              activeOpacity={0.7}
              disabled={answered && selectedIndex === question.correctIndex}
            >
              <Text style={styles.bubbleText}>{option}</Text>
            </TouchableOpacity>
          </Animated.View>
        ))}
      </View>

      {/* Feedback text */}
      {answered && selectedIndex !== null && (
        <Text
          style={[
            styles.feedback,
            selectedIndex === question.correctIndex
              ? styles.feedbackCorrect
              : styles.feedbackIncorrect,
          ]}
        >
          {selectedIndex === question.correctIndex
            ? '!כל הכבוד 🎉'
            : '!נסה שוב 🔄'}
        </Text>
      )}

      {/* Confetti */}
      {showConfetti && (
        <ConfettiCannon
          count={60}
          origin={{ x: -10, y: 0 }}
          fadeOut
          autoStart
          fallSpeed={2500}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.backgroundLight,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 4,
  },
  backButton: {
    paddingVertical: 8,
    paddingRight: 16,
  },
  backText: {
    fontSize: 16,
    color: Colors.primary,
    fontWeight: '600',
  },
  imageArea: {
    alignItems: 'center',
    paddingVertical: 12,
  },
  imageBox: {
    width: 140,
    height: 140,
    borderRadius: 28,
    borderWidth: 3,
    borderColor: Colors.border,
    overflow: 'hidden',
    shadowColor: Colors.border,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 4,
  },
  sentenceArea: {
    paddingHorizontal: 24,
    paddingVertical: 16,
    alignItems: 'center',
  },
  sentenceRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sentenceText: {
    fontSize: 22,
    color: '#333',
    fontWeight: '600',
    lineHeight: 34,
  },
  blank: {
    borderWidth: 2,
    borderColor: Colors.textMuted,
    borderStyle: 'dashed',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 6,
    minWidth: 90,
    alignItems: 'center',
  },
  blankText: {
    fontSize: 22,
    color: Colors.textMuted,
    fontWeight: '700',
    letterSpacing: 2,
  },
  blankTextFilled: {
    color: Colors.accentDark,
    letterSpacing: 1,
  },
  speakButton: {
    marginTop: 10,
    paddingVertical: 6,
    paddingHorizontal: 20,
    backgroundColor: Colors.surfaceLight,
    borderRadius: 20,
  },
  speakIcon: {
    fontSize: 24,
  },
  hebrewArea: {
    alignItems: 'center',
    paddingVertical: 4,
  },
  hebrewText: {
    fontSize: 24,
    fontWeight: '700',
    color: Colors.primary,
    writingDirection: 'rtl',
  },
  bubblesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 12,
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  bubble: {
    paddingHorizontal: 22,
    paddingVertical: 14,
    borderRadius: 24,
    borderWidth: 2,
    borderColor: BUBBLE_BORDER,
    backgroundColor: BUBBLE_COLOR,
    minWidth: 100,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  bubbleCorrect: {
    backgroundColor: '#E8F5E9',
    borderColor: Colors.correct,
  },
  bubbleIncorrect: {
    backgroundColor: '#FFEBEE',
    borderColor: Colors.incorrect,
  },
  bubbleText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#333',
  },
  feedback: {
    textAlign: 'center',
    fontSize: 18,
    fontWeight: '700',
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
