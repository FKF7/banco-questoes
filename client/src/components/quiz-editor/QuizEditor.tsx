import { useState } from "react";
import { QuizGeneratorDialog } from "../quiz-generator-dialog/QuizGeneratorDialog";
import {
  DISCIPLINE_OPTIONS,
  DISCIPLINE_LABELS,
  EDUCATION_LEVEL_OPTIONS,
  SCHOOL_YEARS_BY_EDUCATION_LEVEL,
  getDefaultSchoolYear,
  getEducationLevelLabel,
  getSchoolYearLabel,
  type Discipline,
  type EducationLevel,
  type QuestionDetailed,
} from "../../types";
import "./QuizEditor.css";

type QuizEditorProps = {
  title: string;
  description: string;
  discipline: Discipline;
  educationLevel: EducationLevel;
  schoolYear: number;
  questions: QuestionDetailed[];

  onTitleChange: (value: string) => void;
  onDescriptionChange: (value: string) => void;
  onDisciplineChange: (value: Discipline) => void;
  onEducationLevelChange: (value: EducationLevel) => void;
  onSchoolYearChange: (value: number) => void;
  onQuestionsChange: (questions: QuestionDetailed[]) => void;

  onSave: () => void;
  onDiscard: () => void;

  saveLabel?: string;
  discardLabel?: string;
  isSaving?: boolean;
  error?: string;
};

export function QuizEditor({
  title,
  description,
  discipline,
  educationLevel,
  schoolYear,
  questions,
  onTitleChange,
  onDescriptionChange,
  onDisciplineChange,
  onEducationLevelChange,
  onSchoolYearChange,
  onQuestionsChange,
  onSave,
  onDiscard,
  saveLabel = "Salvar",
  discardLabel = "Descartar",
  isSaving = false,
  error = "",
}: QuizEditorProps) {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);

  function removeQuestion(questionId: string) {
    onQuestionsChange(questions.filter((question) => question.id !== questionId));
  }

  return (
    <div className="quiz-editor">
      <section className="quiz-editor-section">
        <h2>Informações do questionário</h2>

        <div className="quiz-editor-grid">
          <label>
            Título
            <input
              value={title}
              onChange={(event) => onTitleChange(event.target.value)}
              placeholder="Ex: Revisão de Matemática"
            />
          </label>

          <label>
            Disciplina
            <select
              value={discipline}
              onChange={(event) =>
                onDisciplineChange(Number(event.target.value) as Discipline)
              }
            >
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
                const value = Number(event.target.value) as EducationLevel;
                onEducationLevelChange(value);
                onSchoolYearChange(getDefaultSchoolYear(value));
              }}
            >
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
              onChange={(event) => onSchoolYearChange(Number(event.target.value))}
            >
              {SCHOOL_YEARS_BY_EDUCATION_LEVEL[educationLevel].map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        <label>
          Descrição
          <textarea
            value={description}
            onChange={(event) => onDescriptionChange(event.target.value)}
            placeholder="Descrição opcional do questionário"
            rows={3}
          />
        </label>
      </section>

      <section className="quiz-editor-section">
        <div className="quiz-editor-section-header">
          <div>
            <h2>Questões</h2>
            <p>{questions.length} questões no questionário</p>
          </div>

          <button type="button" className="secondary-button" onClick={() => setIsAddDialogOpen(true)}>
            Adicionar questões
          </button>
        </div>

        <div className="quiz-editor-question-list">
          {questions.map((question, index) => {
            const orderedAlternatives = [...question.alternatives].sort(
              (first, second) => first.position - second.position,
            );

            return (
              <article key={question.id} className="quiz-editor-question-card">
                <div className="quiz-editor-question-header">
                  <h3>Questão {index + 1}</h3>

                  <button
                    type="button"
                    className="remove-question-button"
                    onClick={() => removeQuestion(question.id)}
                  >
                    Remover
                  </button>
                </div>

                <div className="quiz-editor-question-meta">
                  <span>{DISCIPLINE_LABELS[question.discipline]}</span>

                  <span>{question.content}</span>

                  <span>
                    {getEducationLevelLabel(question.education_level)}
                  </span>

                  <span>
                    {getSchoolYearLabel(
                      question.education_level,
                      question.school_year,
                    )}
                  </span>

                  <span>Dificuldade {question.difficulty}/5</span>

                  <span>
                    {question.is_public ? "Pública" : "Privada"}
                  </span>
                </div>

                <section className="quiz-editor-question-content">
                  <h4>Enunciado</h4>

                  <p className="quiz-editor-question-statement">
                    {question.statement}
                  </p>
                </section>

                <section className="quiz-editor-question-content">
                  <h4>Alternativas</h4>

                  <div className="quiz-editor-alternative-list">
                    {orderedAlternatives.map((alternative, alternativeIndex) => (
                      <div
                        key={alternative.id}
                        className={
                          alternative.is_correct
                            ? "quiz-editor-alternative correct"
                            : "quiz-editor-alternative"
                        }
                      >
                        <strong>
                          {String.fromCharCode(65 + alternativeIndex)}
                        </strong>

                        <span>{alternative.text}</span>

                        {alternative.is_correct && (
                          <span className="quiz-editor-correct-label">
                            Correta
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </section>

                {question.explanation && (
                  <section className="quiz-editor-question-content">
                    <h4>Explicação</h4>

                    <p className="quiz-editor-question-explanation">
                      {question.explanation}
                    </p>
                  </section>
                )}
              </article>
            );
          })}
        </div>
      </section>

      {error && <p className="quiz-editor-error">{error}</p>}

      <div className="quiz-editor-actions">
        <button type="button" className="danger-button" onClick={onDiscard}>
          {discardLabel}
        </button>

        <button type="button" onClick={onSave} disabled={isSaving}>
          {isSaving ? "Salvando..." : saveLabel}
        </button>
      </div>

      {isAddDialogOpen && (
        <QuizGeneratorDialog
          create={false}
          excludeQuestionIds={questions.map((question) => question.id)}
          onClose={() => setIsAddDialogOpen(false)}
          onGenerated={(newQuestions) => {
            onQuestionsChange([...questions, ...newQuestions]);
            setIsAddDialogOpen(false);
          }}
        />
      )}
    </div>
  );
}