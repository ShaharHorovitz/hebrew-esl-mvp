import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import ConfettiCannon from 'react-native-confetti-cannon';
import { Colors } from '../theme/colors';

interface RoundCompleteProps {
  correct: number;
  total: number;
  onPlayAgain: () => void;
  onNewTopic: () => void;
  levelId?: number;
  starsEarned?: number;
}

function getMessage(percentage: number) {
  if (percentage >= 90) return { emoji: '🌟', hebrew: '!מדהים', english: 'Amazing!' };
  if (percentage >= 70) return { emoji: '🎉', hebrew: '!כל הכבוד', english: 'Great job!' };
  if (percentage >= 50) return { emoji: '👍', hebrew: '!יפה מאוד', english: 'Very nice!' };
  return { emoji: '💪', hebrew: '!המשך לתרגל', english: 'Keep practicing!' };
}

export default function RoundComplete({ correct, total, onPlayAgain, onNewTopic, levelId, starsEarned }: RoundCompleteProps) {
  const percentage = Math.round((correct / total) * 100);
  const message = getMessage(percentage);

  return (
    <View style={styles.container}>
      <ConfettiCannon count={100} origin={{ x: -10, y: 0 }} fadeOut autoStart fallSpeed={3000} />

      <Text style={styles.emoji}>{message.emoji}</Text>

      {levelId != null ? (
        <Text style={styles.hebrewTitle}>Level {levelId} Complete!</Text>
      ) : (
        <Text style={styles.hebrewTitle}>{message.hebrew}</Text>
      )}
      <Text style={styles.englishTitle}>{message.english}</Text>

      {/* Large stars display when starsEarned is provided */}
      {starsEarned != null && (
        <View style={styles.largeStarsRow}>
          {Array.from({ length: 3 }).map((_, i) => (
            <Text key={i} style={styles.largeStar}>
              {i < starsEarned ? '⭐' : '☆'}
            </Text>
          ))}
        </View>
      )}

      <View style={styles.scoreCard}>
        <Text style={styles.scoreNumber}>{correct}</Text>
        <Text style={styles.scoreDivider}>/</Text>
        <Text style={styles.scoreNumber}>{total}</Text>
      </View>
      <Text style={styles.scoreLabel}>Correct answers</Text>

      <View style={styles.starsRow}>
        {Array.from({ length: total }).map((_, i) => (
          <Text key={i} style={styles.star}>{i < correct ? '⭐' : '☆'}</Text>
        ))}
      </View>

      <TouchableOpacity style={styles.primaryButton} onPress={onPlayAgain} activeOpacity={0.7}>
        <Text style={styles.primaryButtonText}>Play Again 🔄</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.secondaryButton} onPress={onNewTopic} activeOpacity={0.7}>
        <Text style={styles.secondaryButtonText}>
          {levelId != null ? 'Back to Map 🗺️' : 'New Topic 📚'}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.backgroundLight,
    paddingHorizontal: 32,
  },
  emoji: {
    fontSize: 72,
    marginBottom: 12,
  },
  hebrewTitle: {
    fontSize: 36,
    fontWeight: '800',
    color: Colors.primary,
    writingDirection: 'rtl',
    marginBottom: 4,
  },
  englishTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#666',
    marginBottom: 24,
  },
  largeStarsRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  largeStar: {
    fontSize: 48,
  },
  scoreCard: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: 4,
  },
  scoreNumber: {
    fontSize: 48,
    fontWeight: '800',
    color: Colors.primary,
  },
  scoreDivider: {
    fontSize: 36,
    fontWeight: '300',
    color: '#999',
    marginHorizontal: 4,
  },
  scoreLabel: {
    fontSize: 16,
    color: '#666',
    marginBottom: 20,
  },
  starsRow: {
    flexDirection: 'row',
    gap: 4,
    marginBottom: 32,
  },
  star: {
    fontSize: 20,
  },
  primaryButton: {
    backgroundColor: Colors.accent,
    paddingVertical: 16,
    paddingHorizontal: 48,
    borderRadius: 16,
    marginBottom: 12,
    width: '100%',
    alignItems: 'center',
    shadowColor: Colors.accent,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  primaryButtonText: {
    color: Colors.textOnAccent,
    fontSize: 20,
    fontWeight: '800',
  },
  secondaryButton: {
    backgroundColor: Colors.surfaceLight,
    paddingVertical: 14,
    paddingHorizontal: 48,
    borderRadius: 16,
    width: '100%',
    alignItems: 'center',
  },
  secondaryButtonText: {
    color: Colors.primary,
    fontSize: 18,
    fontWeight: '700',
  },
});
