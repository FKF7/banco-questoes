import type { EducationLevel } from "./education";

export type QuestionListItem = {
  id: string;
  author_id: string;
  statement: string;
  difficulty: number;
  school_year: number;
  education_level: EducationLevel;
  discipline: Discipline;
  content: string;
  is_public: boolean;
};

export type Alternative = {
  id: string;
  text: string;
  is_correct: boolean;
  position: number;
  image_url: string | null;
};

export type QuestionDetailed = {
  id: string;
  author_id: string;
  author_name: string;

  statement: string;
  explanation: string | null;

  difficulty: number;
  education_level: EducationLevel;
  school_year: number;
  discipline: Discipline;
  content: string;

  is_public: boolean;
  statement_image_url: string | null;

  created_at: string;
  updated_at: string;

  alternatives: Alternative[];
};

export type Discipline = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

export const DISCIPLINE_LABELS: Record<Discipline, string> = {
  0: "Matemática",
  1: "Física",
  2: "Química",
  3: "Biologia",
  4: "História",
  5: "Geografia",
  6: "Português",
  7: "Inglês",
  8: "Outros",
};

export const DISCIPLINE_OPTIONS = Object.entries(DISCIPLINE_LABELS).map(
  ([value, label]) => ({
    value: Number(value) as Discipline,
    label,
  }),
);

export type QuestionOriginFilter = "all" | "mine" | "public" | "private";