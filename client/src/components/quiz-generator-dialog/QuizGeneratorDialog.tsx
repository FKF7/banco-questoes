import { useState } from "react";
import { apiFetch } from "../../shared/api/client";
import {
  DISCIPLINE_OPTIONS,
  EDUCATION_LEVEL_OPTIONS,
  SCHOOL_YEARS_BY_EDUCATION_LEVEL,
  QuizQuestionSource,
  type Discipline,
  type EducationLevel,
  type GeneratedQuiz,
  type QuestionDetailed,
  type QuizQuestionSource as QuizQuestionSourceType,
} from "../../types";
import "./QuizGeneratorDialog.css";

type QuizGeneratorDialogProps = {
  create: boolean;
  showSourceSelect?: boolean;
  excludeQuestionIds?: string[];
  onClose: () => void;
  onGenerated: (questions: QuestionDetailed[]) => void;
};

export function QuizGeneratorDialog({
  create,
  showSourceSelect = true,
  excludeQuestionIds = [],
  onClose,
  onGenerated,
}: QuizGeneratorDialogProps) {
  const [questionCount, setQuestionCount] = useState(5);
  const [source, setSource] = useState<QuizQuestionSourceType>(QuizQuestionSource.ALL);
  const [discipline, setDiscipline] = useState<Discipline | "">("");
  const [educationLevel, setEducationLevel] = useState<EducationLevel | "">("");
  const [schoolYear, setSchoolYear] = useState<number | "">("");

  const [error, setError] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);

  async function handleGenerate() {
    setError("");
    setIsGenerating(true);

    try {
      const generated = await apiFetch<GeneratedQuiz>("/quizzes/generate", {
        method: "POST",
        body: JSON.stringify({
          question_count: questionCount,
          source,
          discipline: discipline === "" ? null : discipline,
          education_level: educationLevel === "" ? null : educationLevel,
          school_year: schoolYear === "" ? null : schoolYear,
          exclude_question_ids: excludeQuestionIds,
        }),
      });

      onGenerated(generated.questions);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao gerar questões");
    } finally {
      setIsGenerating(false);
    }
  }

  return (
    <div className="quiz-generator-backdrop">
      <div className="quiz-generator-dialog">
        <h2>{create ? "Gerar questionário" : "Adicionar questões"}</h2>

        <label>
          Número de questões
          <input
            type="number"
            min={1}
            max={30}
            value={questionCount}
            onChange={(event) => setQuestionCount(Number(event.target.value))}
          />
        </label>

        {showSourceSelect && (
          <label>
            Origem das questões
            <select
              value={source}
              onChange={(event) =>
                setSource(Number(event.target.value) as QuizQuestionSourceType)
              }
            >
              <option value={QuizQuestionSource.MY_PRIVATE}>Apenas minhas privadas</option>
              <option value={QuizQuestionSource.MINE}>Todas as minhas</option>
              <option value={QuizQuestionSource.ALL}>Todas acessíveis</option>
            </select>
          </label>
        )}

        <label>
          Disciplina
          <select
            value={discipline}
            onChange={(event) => {
              const value = event.target.value;
              setDiscipline(value === "" ? "" : (Number(value) as Discipline));
            }}
          >
            <option value="">Todas</option>
            {DISCIPLINE_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>

        <label>
          Nível de ensino
          <select
            value={educationLevel}
            onChange={(event) => {
              const value = event.target.value;
              setEducationLevel(value === "" ? "" : (Number(value) as EducationLevel));
              setSchoolYear("");
            }}
          >
            <option value="">Todos</option>
            {EDUCATION_LEVEL_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>

        <label>
          Ano/Série
          <select
            value={schoolYear}
            disabled={educationLevel === ""}
            onChange={(event) => {
              const value = event.target.value;
              setSchoolYear(value === "" ? "" : Number(value));
            }}
          >
            <option value="">Todos</option>
            {educationLevel !== "" &&
              SCHOOL_YEARS_BY_EDUCATION_LEVEL[educationLevel].map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
          </select>
        </label>

        {error && <p className="quiz-generator-error">{error}</p>}

        <div className="quiz-generator-actions">
          <button type="button" className="secondary-button" onClick={onClose}>
            Cancelar
          </button>

          <button type="button" onClick={handleGenerate} disabled={isGenerating}>
            {isGenerating ? "Gerando..." : create ? "Gerar" : "Adicionar"}
          </button>
        </div>
      </div>
    </div>
  );
}