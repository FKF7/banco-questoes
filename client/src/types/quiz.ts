import type { QuestionDetailed, Discipline } from "./question";
import type { EducationLevel } from "./education";


export const QuizQuestionSource = {
  MY_PRIVATE: 0,
  MINE: 1,
  ALL: 2,
} as const;

export type QuizQuestionSource =
  (typeof QuizQuestionSource)[keyof typeof QuizQuestionSource];

export type GeneratedQuiz = {
  questions: QuestionDetailed[];
};

export type QuizListItem = {
  id: string;
  author_id: string;
  title: string;
  description: string | null;
  discipline: Discipline;
  education_level: EducationLevel;
  school_year: number;
  question_count: number;
  created_at: string;
  updated_at: string;
};

export type SavedQuiz = {
  id: string;
  author_id: string;
  title: string;
  description: string | null;
  discipline: Discipline;
  education_level: EducationLevel;
  school_year: number;
  created_at: string;
  updated_at: string;
  questions: QuestionDetailed[];
};

export type QuizCorrection = {
  question_id: string;
  selected_alternative_id: string | null;
  correct_alternative_id: string;
  is_correct: boolean;
};

export type QuizSubmitResponse = {
  questions: QuestionDetailed[];
  corrections: QuizCorrection[];
  total_questions: number;
  correct_answers: number;
};

export const QuizPrintMode = {
  TEACHER_TEST: 0,
  STUDENT_TEST: 1,
  TEACHER_ANSWER_KEY: 2,
  TEACHER_DETAILED_ANSWER_KEY: 3,
  TEACHER_FULL_ANSWER_KEY: 4,
  STUDENT_RESULT: 5,
} as const;

export type QuizPrintMode = (typeof QuizPrintMode)[keyof typeof QuizPrintMode];

export type QuizPrintOption = {
  label: string;
  mode: QuizPrintMode;
  includeExplanations?: boolean;
};