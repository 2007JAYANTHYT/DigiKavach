export interface QuizOption {
  id: string;
  option_text: string;
  display_order: number;
}

export interface QuizQuestion {
  id: string;
  category_id: string;
  question_text: string;
  difficulty: string;
  points: number;
  options: QuizOption[];
}

export interface QuizFeedbackItem {
  question_id: string;
  selected_option_id: string;
  correct_option_id: string | null;
  is_correct: boolean;
  explanation: string | null;
}

export interface QuizAttemptResult {
  id: string;
  category_id: string | null;
  score: number;
  total_questions: number;
  correct_answers: number;
  time_taken_seconds: number;
  created_at: string;
  feedback: QuizFeedbackItem[];
}
