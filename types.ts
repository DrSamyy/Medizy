export interface Question {
  question: string;
  options: string[];
  correctAnswer: string;
}

export enum GameState {
  SETUP = 'SETUP',
  PLAYING = 'PLAYING',
  FINISHED = 'FINISHED',
}

export type Theme = 'teal' | 'rose' | 'sky' | 'violet';

export interface UserProfile {
  name: string;
  theme: Theme;
  avatar?: string;
}

export interface StoredFile {
  id: string;
  name: string;
  content: string;
  dateAdded: number; // timestamp
  questionCount: number;
  subject?: string;
  lastPlayed?: number; // timestamp
}

export interface QuizSession {
  currentQuestionIndex: number;
  userAnswers: (string | null)[];
}