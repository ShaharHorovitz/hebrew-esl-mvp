import React, { useState, useCallback, useEffect } from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator, StyleSheet, SafeAreaView } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import LearningCard from '../components/LearningCard';
import GameScreen from '../components/GameScreen';
import ProgressBar from '../components/ProgressBar';
import RoundComplete from '../components/RoundComplete';
import { generateQuizQuestion, selectWord, getWordsByInterests } from '../services/WordService';
import { generateGameQuestionForWord, buildFallbackQuestion } from '../services/GameService';
import {
  loadMasteryStore,
  saveMasteryStore,
  recordCorrectAnswer,
  DEFAULT_STORE,
} from '../services/MasteryService';
import {
  generatePersonalizedSentence,
  generatePersonalizedGameSentence,
} from '../services/LLMService';
import {
  completeLevel,
  calculateStars,
  loadLevelProgress,
  saveLevelProgress,
} from '../services/LevelService';
import { useUserProfile } from '../context/UserProfileContext';
import {
  QuizQuestion,
  GameQuestion,
  GameMode,
  MasteryStore,
  UserProfile,
  LevelProgress,
} from '../types';
import { Colors } from '../theme/colors';
import { prefetchWordImages } from '../services/ImageService';

type RootStackParamList = {
  Onboarding: undefined;
  LevelMap: undefined;
  GameSession: { levelId: number; difficulty: 1 | 2 | 3; gameMode: GameMode };
};

type Props = NativeStackScreenProps<RootStackParamList, 'GameSession'>;

const QUESTIONS_PER_ROUND = 10;

export default function GameSessionScreen({ navigation, route }: Props) {
  const { levelId, difficulty, gameMode } = route.params;
  const { profile } = useUserProfile();

  // ─── Loading state ───────────────────────────────────
  const [isLoading, setIsLoading] = useState(true);
  const [masteryStore, setMasteryStore] = useState<MasteryStore>(DEFAULT_STORE);
  const [levelProgress, setLevelProgress] = useState<LevelProgress | null>(null);

  // ─── Quiz mode state ─────────────────────────────────
  const [question, setQuestion] = useState<QuizQuestion | null>(null);
  const [sentence, setSentence] = useState<string | null>(null);
  const [sentenceLoading, setSentenceLoading] = useState(false);

  // ─── Adventure mode state ────────────────────────────
  const [gameQuestion, setGameQuestion] = useState<GameQuestion | null>(null);

  // ─── Round tracking ──────────────────────────────────
  const [roundQuestion, setRoundQuestion] = useState(0);
  const [roundCorrect, setRoundCorrect] = useState(0);
  const [showRoundComplete, setShowRoundComplete] = useState(false);

  // ─── Load data on mount ──────────────────────────────
  useEffect(() => {
    (async () => {
      const [store, lp] = await Promise.all([
        loadMasteryStore(),
        loadLevelProgress(),
      ]);
      setMasteryStore(store);
      setLevelProgress(lp);
      setIsLoading(false);

      // Load first question + prefetch images for upcoming words
      if (profile) {
        if (gameMode === 'quiz') {
          loadQuizQuestion(profile, store);
        } else {
          loadAdventureQuestion(profile, store);
        }

        // Prefetch images for the word pool so cards load instantly
        const wordPool = getWordsByInterests(profile.selectedInterests, profile.ageGroup)
          .filter((w) => w.difficulty <= difficulty)
          .slice(0, QUESTIONS_PER_ROUND);
        prefetchWordImages(
          wordPool.map((w) => w.word),
          wordPool.map((w) => w.category)
        );
      }
    })();
  }, [profile]);

  // ─── Quiz question loader ────────────────────────────
  const loadQuizQuestion = useCallback(
    (prof: UserProfile, store: MasteryStore) => {
      const q = generateQuizQuestion(prof.selectedInterests, difficulty, store, prof.ageGroup);
      setQuestion(q);
      setSentence(null);
      setSentenceLoading(true);

      generatePersonalizedSentence(q.word.word, prof)
        .then((s) => {
          setSentence(s);
          setSentenceLoading(false);
        })
        .catch(() => setSentenceLoading(false));
    },
    [difficulty]
  );

  // ─── Adventure question loader ───────────────────────
  const loadAdventureQuestion = useCallback(
    async (prof: UserProfile, store: MasteryStore) => {
      const word = selectWord(prof.selectedInterests, difficulty, store, prof.ageGroup);

      // Try LLM first, fall back to templates
      let parts: { before: string; after: string; sentence: string } | null = null;
      try {
        parts = await generatePersonalizedGameSentence(word.word, prof);
      } catch {
        // Will use fallback
      }

      const sentenceParts = parts ?? buildFallbackQuestion(word, difficulty);
      const q = generateGameQuestionForWord(word, difficulty, sentenceParts, prof.ageGroup);
      setGameQuestion(q);
    },
    [difficulty]
  );

  // ─── Answer handler ──────────────────────────────────
  const handleAnswer = async (isCorrect: boolean) => {
    if (!profile) return;

    const newRoundQuestion = roundQuestion + 1;
    setRoundQuestion(newRoundQuestion);

    const currentWord =
      gameMode === 'adventure' ? gameQuestion?.word.word : question?.word.word;

    if (isCorrect && currentWord) {
      setRoundCorrect(roundCorrect + 1);

      // Update mastery
      const updatedStore = recordCorrectAnswer(masteryStore, currentWord, difficulty);
      setMasteryStore(updatedStore);
      saveMasteryStore(updatedStore);

      // Next question or round complete
      if (newRoundQuestion >= QUESTIONS_PER_ROUND) {
        // Complete the level
        if (levelProgress) {
          const newCorrect = roundCorrect + 1;
          const updatedProgress = completeLevel(
            levelProgress,
            levelId,
            newCorrect,
            QUESTIONS_PER_ROUND
          );
          setLevelProgress(updatedProgress);
          await saveLevelProgress(updatedProgress);
        }
        setShowRoundComplete(true);
      } else if (gameMode === 'adventure') {
        loadAdventureQuestion(profile, updatedStore);
      } else {
        loadQuizQuestion(profile, updatedStore);
      }
    }
  };

  // ─── Round complete handlers ─────────────────────────
  const handlePlayAgain = () => {
    setRoundQuestion(0);
    setRoundCorrect(0);
    setShowRoundComplete(false);
    if (profile) {
      if (gameMode === 'adventure') {
        loadAdventureQuestion(profile, masteryStore);
      } else {
        loadQuizQuestion(profile, masteryStore);
      }
    }
  };

  const handleBackToMap = () => {
    navigation.goBack();
  };

  // ─── Loading screen ──────────────────────────────────
  if (isLoading || !profile) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar style="light" />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.accent} />
        </View>
      </SafeAreaView>
    );
  }

  // ─── Round complete screen ───────────────────────────
  if (showRoundComplete) {
    const starsEarned = calculateStars(roundCorrect, QUESTIONS_PER_ROUND);
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar style="light" />
        <RoundComplete
          correct={roundCorrect}
          total={QUESTIONS_PER_ROUND}
          onPlayAgain={handlePlayAgain}
          onNewTopic={handleBackToMap}
          levelId={levelId}
          starsEarned={starsEarned}
        />
      </SafeAreaView>
    );
  }

  // ─── Adventure game screen ─────────────────────────
  if (gameMode === 'adventure' && gameQuestion) {
    return (
      <>
        <StatusBar style="light" />
        <GameScreen
          question={gameQuestion}
          onAnswer={handleAnswer}
          questionNumber={roundQuestion}
          totalQuestions={QUESTIONS_PER_ROUND}
          onBack={handleBackToMap}
        />
      </>
    );
  }

  // ─── Quiz screen ─────────────────────────────────────
  if (!question) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar style="light" />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.accent} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" />

      {/* Header with back button */}
      <View style={styles.header}>
        <TouchableOpacity onPress={handleBackToMap} style={styles.backButton}>
          <Text style={styles.backText}>← Map</Text>
        </TouchableOpacity>
        <Text style={styles.levelText}>Level {levelId}</Text>
      </View>

      {/* Progress bar */}
      <ProgressBar current={roundQuestion} total={QUESTIONS_PER_ROUND} />

      {/* Quiz card */}
      <View style={styles.cardContainer}>
        <LearningCard
          question={question}
          onAnswer={handleAnswer}
          sentence={sentence}
          sentenceLoading={sentenceLoading}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.backgroundLight,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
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
  levelText: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.primary,
  },
  cardContainer: {
    flex: 1,
    justifyContent: 'center',
    paddingBottom: 20,
  },
});
