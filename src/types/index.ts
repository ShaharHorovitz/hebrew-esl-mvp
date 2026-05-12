export type AgeGroup = 'young' | 'middle' | 'teen';

export interface Word {
  word: string;
  hebrew: string;
  category: string;
  difficulty: 1 | 2 | 3;
  ageGroups: AgeGroup[];
}

export interface QuizQuestion {
  word: Word;
  options: string[];
  correctIndex: number;
  sentence?: string; // AI-generated contextual sentence (loaded async)
}

// ─── Interest & Category mapping ──────────────────────────

export type Interest = 'basketball' | 'gaming' | 'dance' | 'music' | 'science' | 'movies';

export const INTEREST_CATEGORIES: Record<Interest, string[]> = {
  basketball: ['sports', 'body parts', 'verbs'],
  gaming: ['gaming', 'tech', 'school', 'numbers', 'verbs', 'colors'],
  dance: ['dance', 'music', 'body parts', 'verbs'],
  music: ['music', 'feelings', 'verbs'],
  science: ['tech', 'nature', 'space', 'numbers', 'school'],
  movies: ['tech', 'feelings', 'family', 'verbs', 'colors'],
};

// ─── Mastery tracking ─────────────────────────────────────

/** Per-word mastery tracking */
export interface WordMastery {
  correctCount: number;
  lastSeen: number;       // timestamp
  mastered: boolean;
  difficulty: 1 | 2 | 3;  // difficulty level when mastery was earned
}

/** Full persisted state — saved to AsyncStorage */
export interface MasteryStore {
  words: Record<string, WordMastery>; // keyed by English word
  selectedInterests: Interest[];
  currentDifficulty: 1 | 2 | 3;
  totalCorrect: number;
  totalAnswered: number;
}

// ─── Game mode types ─────────────────────────────────────

export type GameMode = 'quiz' | 'adventure';

/** Fill-in-the-blank game question */
export interface GameQuestion {
  word: Word;                      // the target word to learn
  sentenceParts: [string, string]; // [before blank, after blank]
  fullSentence: string;            // complete sentence for TTS
  options: string[];               // 4 English word choices (1 correct + 3 distractors)
  correctIndex: number;            // index of correct word in options
}

// ─── Gender & Avatar ──────────────────────────────────────

export type Gender = 'boy' | 'girl' | 'other';

// ─── Placement Test ───────────────────────────────────────

export type PlacementScore = 'low' | 'medium' | 'high';

export interface PlacementAnswer {
  questionId: number;
  selectedAnswer: string;
  isCorrect: boolean;
  difficulty: 1 | 2 | 3;
}

export interface PlacementResult {
  answers: PlacementAnswer[];
  score: PlacementScore;
  correctCount: number;
  totalQuestions: number;
}

// ─── User Profile ─────────────────────────────────────────

export interface UserProfile {
  name: string;
  age: number;                     // 8-17
  ageGroup: AgeGroup;              // derived from age: 8-10 young, 11-13 middle, 14-17 teen
  gender: Gender;
  difficulty: 1 | 2 | 3;          // derived from age + placement score
  selectedInterests: Interest[];
  placementResult: PlacementResult;
  startingLevel: number;           // 1-15, calculated from age + score + interests
  createdAt: number;               // timestamp
}

// ─── Onboarding Summary (for Firebase/backend) ───────────

export interface OnboardingSummary {
  name: string;
  age: number;
  ageGroup: AgeGroup;
  gender: Gender;
  interests: Interest[];
  placementScore: PlacementScore;
  placementCorrect: number;
  placementTotal: number;
  derivedDifficulty: 1 | 2 | 3;
  startingLevel: number;
  completedAt: number;
}

// ─── Level Map types ────────────────────────────────────

export type LevelStatus = 'locked' | 'unlocked' | 'current' | 'completed';

export interface LevelNode {
  id: number;                      // 1-15
  title: string;
  difficulty: 1 | 2 | 3;
  wordCategories: string[];
  questionsPerRound: number;       // 10
  status: LevelStatus;
}

export interface LevelProgress {
  completedLevels: number[];       // completed level IDs
  currentLevel: number;            // next unlocked level ID
  starsByLevel: Record<number, number>; // 0-3 stars per level
}
