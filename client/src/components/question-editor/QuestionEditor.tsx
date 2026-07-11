import {
  DISCIPLINE_OPTIONS,
  EDUCATION_LEVEL_OPTIONS,
  SCHOOL_YEARS_BY_EDUCATION_LEVEL,
  getDefaultSchoolYear,
  type Discipline,
  type EducationLevel,
} from "../../types";
import "./QuestionEditor.css";

export type AlternativeForm = {
  text: string;
};

type QuestionEditorProps = {
  statement: string;
  explanation: string;
  discipline: Discipline;
  content: string;
  educationLevel: EducationLevel;
  schoolYear: number;
  difficulty: number;
  isPublic: boolean;
  alternatives: AlternativeForm[];
  correctAlternativeIndex: number;

  onStatementChange: (value: string) => void;
  onExplanationChange: (value: string) => void;
  onDisciplineChange: (value: Discipline) => void;
  onContentChange: (value: string) => void;
  onEducationLevelChange: (value: EducationLevel) => void;
  onSchoolYearChange: (value: number) => void;
  onDifficultyChange: (value: number) => void;
  onIsPublicChange: (value: boolean) => void;
  onAlternativesChange: (value: AlternativeForm[]) => void;
  onCorrectAlternativeIndexChange: (value: number) => void;

  onSave: () => void;
  onCancel: () => void;

  saveLabel: string;
  isSaving: boolean;
  error?: string;
};

export function QuestionEditor({
  statement,
  explanation,
  discipline,
  content,
  educationLevel,
  schoolYear,
  difficulty,
  isPublic,
  alternatives,
  correctAlternativeIndex,
  onStatementChange,
  onExplanationChange,
  onDisciplineChange,
  onContentChange,
  onEducationLevelChange,
  onSchoolYearChange,
  onDifficultyChange,
  onIsPublicChange,
  onAlternativesChange,
  onCorrectAlternativeIndexChange,
  onSave,
  onCancel,
  saveLabel,
  isSaving,
  error = "",
}: QuestionEditorProps) {
  function updateAlternative(index: number, text: string) {
    onAlternativesChange(
      alternatives.map((alternative, currentIndex) =>
        currentIndex === index ? { text } : alternative,
      ),
    );
  }

  function addAlternative() {
    if (alternatives.length >= 5) return;
    onAlternativesChange([...alternatives, { text: "" }]);
  }

  function removeAlternative(index: number) {
    if (alternatives.length <= 2) return;

    onAlternativesChange(
      alternatives.filter((_, currentIndex) => currentIndex !== index),
    );

    if (correctAlternativeIndex === index) {
      onCorrectAlternativeIndexChange(0);
    } else if (correctAlternativeIndex > index) {
      onCorrectAlternativeIndexChange(correctAlternativeIndex - 1);
    }
  }

  return (
    <form
      className="question-editor-form"
      onSubmit={(event) => {
        event.preventDefault();
        onSave();
      }}
    >
      <section className="question-editor-section">
        <h2>Dados gerais</h2>

        <label>
          Enunciado
          <textarea
            value={statement}
            onChange={(event) => onStatementChange(event.target.value)}
            placeholder="Digite o enunciado da questão..."
            rows={5}
            required
          />
        </label>

        <div className="question-editor-grid">
          <label>
            Disciplina
            <select
              value={discipline}
              onChange={(event) =>
                onDisciplineChange(Number(event.target.value) as Discipline)
              }
              required
            >
              {DISCIPLINE_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>

          <label>
            Conteúdo
            <input
              type="text"
              value={content}
              onChange={(event) => onContentChange(event.target.value)}
              placeholder="Ex: Potenciação"
              required
            />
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
              required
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
              required
            >
              {SCHOOL_YEARS_BY_EDUCATION_LEVEL[educationLevel].map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="question-editor-grid">
          <label>
            Dificuldade
            <select
              value={difficulty}
              onChange={(event) => onDifficultyChange(Number(event.target.value))}
              required
            >
              <option value={1}>1 - Muito fácil</option>
              <option value={2}>2 - Fácil</option>
              <option value={3}>3 - Média</option>
              <option value={4}>4 - Difícil</option>
              <option value={5}>5 - Muito difícil</option>
            </select>
          </label>

          <label>
            Visibilidade
            <select
              value={isPublic ? "public" : "private"}
              onChange={(event) => onIsPublicChange(event.target.value === "public")}
            >
              <option value="private">Privada</option>
              <option value="public">Pública</option>
            </select>
          </label>
        </div>
      </section>

      <section className="question-editor-section">
        <div className="question-editor-section-header">
          <h2>Alternativas</h2>

          <button
            type="button"
            className="secondary-button"
            onClick={addAlternative}
            disabled={alternatives.length >= 5}
          >
            Adicionar alternativa
          </button>
        </div>

        <div className="alternative-list">
          {alternatives.map((alternative, index) => (
            <div key={index} className="alternative-row">
              <label className="correct-radio">
                <input
                  type="radio"
                  name="correct-alternative"
                  checked={correctAlternativeIndex === index}
                  onChange={() => onCorrectAlternativeIndexChange(index)}
                />
              </label>

              <label className="alternative-input">
                Alternativa {String.fromCharCode(65 + index)}
                <input
                  type="text"
                  value={alternative.text}
                  onChange={(event) => updateAlternative(index, event.target.value)}
                  required
                />
              </label>

              <button
                type="button"
                className="remove-alternative-button"
                onClick={() => removeAlternative(index)}
                disabled={alternatives.length <= 2}
              >
                ×
              </button>
            </div>
          ))}
        </div>
      </section>

      <section className="question-editor-section">
        <h2>Explicação</h2>

        <label>
          Explicação opcional
          <textarea
            value={explanation}
            onChange={(event) => onExplanationChange(event.target.value)}
            rows={4}
          />
        </label>
      </section>

      {error && <p className="question-editor-error">{error}</p>}

      <div className="question-editor-actions">
        <button type="button" className="secondary-button" onClick={onCancel}>
          Cancelar
        </button>

        <button type="submit" disabled={isSaving}>
          {isSaving ? "Salvando..." : saveLabel}
        </button>
      </div>
    </form>
  );
}