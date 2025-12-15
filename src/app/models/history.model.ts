import { Flashcard } from './flashcard.model';
import { Users } from './users.model';

// Interface pour l'historique avec flashcard populée
export interface History {
  _id?: string;
  user: string | Users;
  flashcard: PopulatedFlashcard;  // ← Modifié
  category: string;
  isCorrect: boolean;
  userAnswer?: string;
  createdAt?: string;
  updatedAt?: string;
}

// Interface pour flashcard populée (depuis le backend avec populate)
export interface PopulatedFlashcard {
  _id: string;
  question: string;
  answer: string;
}

// Réponse de recordAttempt
export interface RecordAttemptResponse {
  status: string;
  data: {
    isCorrect: boolean;
    correctAnswer: string;
    history: History;
  };
}

// Réponse de getUserHistory
export interface HistoryResponse {
  status: string;
  results: number;
  data: History[];
}

// Réponse de getUserStats
export interface StatsResponse {
  status: string;
  data: {
    global: GlobalStats;
    byCategory: CategoryStats[];
  };
}

export interface GlobalStats {
  totalAttempts: number;
  totalCorrect: number;
  scorePercentage: number;
}

export interface CategoryStats {
  _id: string;
  category: string;
  totalAttempts: number;
  correctAnswers: number;
  scorePercentage: number;
}