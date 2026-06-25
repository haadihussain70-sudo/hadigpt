export interface AICharacter {
  id: string;
  name: string;
  avatar: string;
  accentColor: string; // Tailwind class name, e.g., "rose"
  themeBg: string; // e.g., "bg-rose-50 dark:bg-rose-950/20"
  themeBorder: string; // e.g., "border-rose-200 dark:border-rose-900/50"
  themeText: string; // e.g., "text-rose-600 dark:text-rose-400"
  themeBadge: string; // e.g., "bg-rose-100 text-rose-800 dark:bg-rose-900/50 dark:text-rose-200"
  themeGlow: string; // e.g., "shadow-rose-500/20"
  tagline: string;
  specialty: string;
  description: string;
  systemInstruction: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
}

export interface QuizQuestion {
  questionText: string;
  options: string[];
  correctAnswerIndex: number;
  explanation: string;
}

export interface QuizState {
  questions: QuizQuestion[];
  currentQuestionIndex: number;
  userScore: number;
  selectedOptionIndex: number | null;
  isAnswerSubmitted: boolean;
  isCompleted: boolean;
  topic: string;
  difficulty: string;
}
