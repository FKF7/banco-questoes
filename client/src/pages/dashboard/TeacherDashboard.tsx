import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiFetch } from "../../shared/api/client";
import { useAuth } from "../../features/auth/AuthContext";
import {
  DISCIPLINE_LABELS,
  DISCIPLINE_OPTIONS,
  EDUCATION_LEVEL_OPTIONS,
  SCHOOL_YEARS_BY_EDUCATION_LEVEL,
  getEducationLevelLabel,
  getSchoolYearLabel,
  type Discipline,
  type EducationLevel,
  type QuestionListItem,
  type QuestionOriginFilter,
} from "../../types";
import "./Dashboard.css";

export default function TeacherDashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [questions, setQuestions] = useState<QuestionListItem[]>([]);

  const [educationLevelFilter, setEducationLevelFilter] =
    useState<EducationLevel | "">("");
  const [schoolYearFilter, setSchoolYearFilter] = useState<number | "">("");
  const [disciplineFilter, setDisciplineFilter] = useState<Discipline | "">("");
  const [contentFilter, setContentFilter] = useState("");
  const [originFilter, setOriginFilter] = useState<QuestionOriginFilter>("all");
  const [minDifficultyFilter, setMinDifficultyFilter] = useState(1);
  const [maxDifficultyFilter, setMaxDifficultyFilter] = useState(5);

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  function handleMinDifficultyChange(value: number) {
    setMinDifficultyFilter(value);

    if (value > maxDifficultyFilter) {
      setMaxDifficultyFilter(value);
    }
  }

  function handleMaxDifficultyChange(value: number) {
    setMaxDifficultyFilter(value);

    if (value < minDifficultyFilter) {
      setMinDifficultyFilter(value);
    }
  }

  useEffect(() => {
    apiFetch<QuestionListItem[]>("/questions")
      .then(setQuestions)
      .catch((err) =>
        setError(err instanceof Error ? err.message : "Erro ao carregar questões"),
      )
      .finally(() => setLoading(false));
  }, []);

  const filteredQuestions = useMemo(() => {
    return questions.filter((question) => {
      const isOwner = question.author_id === user?.id;

      const matchesEducationLevel =
        educationLevelFilter === "" ||
        question.education_level === educationLevelFilter;

      const matchesSchoolYear =
        schoolYearFilter === "" || question.school_year === schoolYearFilter;

      const matchesDiscipline =
        disciplineFilter === "" || question.discipline === disciplineFilter;

      const matchesContent =
        !contentFilter ||
        question.content.toLowerCase().includes(contentFilter.toLowerCase());

      const matchesDifficulty =
        question.difficulty >= minDifficultyFilter &&
        question.difficulty <= maxDifficultyFilter;

      const matchesOrigin =
        originFilter === "all" ||
        (originFilter === "mine" && isOwner) ||
        (originFilter === "public" && question.is_public) ||
        (originFilter === "private" && isOwner && !question.is_public);

      return (
        matchesEducationLevel &&
        matchesSchoolYear &&
        matchesDiscipline &&
        matchesContent &&
        matchesDifficulty &&
        matchesOrigin
      );
    });
  }, [
    questions,
    user?.id,
    educationLevelFilter,
    schoolYearFilter,
    disciplineFilter,
    contentFilter,
    minDifficultyFilter,
    maxDifficultyFilter,
    originFilter,
  ]);

  return (
    <section className="dashboard">
      <div className="dashboard-header">
        <div>
          <p className="dashboard-eyebrow">Painel do professor</p>
          <h1>Minhas questões</h1>
          <p className="dashboard-description">
            Gerencie suas questões e visualize questões públicas disponíveis.
          </p>
        </div>

        <div className="dashboard-actions">
          <button type="button" onClick={() => navigate("/questions/new")}>
            Criar questão
          </button>
        </div>
      </div>

      <div className="dashboard-filters">
        <label>
          Nível de ensino
          <select
            value={educationLevelFilter}
            onChange={(event) => {
              const value = event.target.value;
              setEducationLevelFilter(
                value === "" ? "" : (Number(value) as EducationLevel),
              );
              setSchoolYearFilter("");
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
          Ano Escolar
          <select
            value={schoolYearFilter}
            onChange={(event) => {
              const value = event.target.value;
              setSchoolYearFilter(value === "" ? "" : Number(value));
            }}
            disabled={educationLevelFilter === ""}
          >
            <option value="">Todos</option>

            {educationLevelFilter !== "" &&
              SCHOOL_YEARS_BY_EDUCATION_LEVEL[educationLevelFilter].map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
          </select>
        </label>

        <label>
          Disciplina
          <select
            value={disciplineFilter}
            onChange={(event) => {
              const value = event.target.value;
              setDisciplineFilter(value === "" ? "" : (Number(value) as Discipline));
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
          Conteúdo
          <input
            type="text"
            value={contentFilter}
            onChange={(event) => setContentFilter(event.target.value)}
            placeholder="Ex: Multiplicação"
          />
        </label>

        <label className="difficulty-range-filter">
          Intervalo de Dificuldades
          <div className="difficulty-range-inputs">
            <select
              value={minDifficultyFilter}
              onChange={(event) =>
                handleMinDifficultyChange(Number(event.target.value))
              }
            >
              <option value={1}>1</option>
              <option value={2}>2</option>
              <option value={3}>3</option>
              <option value={4}>4</option>
              <option value={5}>5</option>
            </select>

            <select
              value={maxDifficultyFilter}
              onChange={(event) =>
                handleMaxDifficultyChange(Number(event.target.value))
              }
            >
              <option value={1}>1</option>
              <option value={2}>2</option>
              <option value={3}>3</option>
              <option value={4}>4</option>
              <option value={5}>5</option>
            </select>
          </div>
        </label>

        <label>
          Origem
          <select
            value={originFilter}
            onChange={(event) =>
              setOriginFilter(event.target.value as QuestionOriginFilter)
            }
          >
            <option value="all">Todas</option>
            <option value="mine">Somente minhas</option>
            <option value="public">Somente públicas</option>
            <option value="private">Minhas privadas</option>
          </select>
        </label>
      </div>

      {loading && <p className="dashboard-message">Carregando questões...</p>}

      {error && <p className="dashboard-error">{error}</p>}

      {!loading && !error && filteredQuestions.length === 0 && (
        <p className="dashboard-message">Nenhuma questão encontrada.</p>
      )}

      <div className="question-list">
        {filteredQuestions.map((question) => {
          const isOwner = question.author_id === user?.id;

          return (
            <article key={question.id} className="question-card">
              <div className="question-card-header">
                <div>
                  <span className="question-visibility">
                    {question.is_public ? "Pública" : "Privada"}
                  </span>

                  {isOwner && <span className="question-owner">Sua questão</span>}
                </div>

                <span className="question-difficulty">
                  Dificuldade {question.difficulty}/5
                </span>
              </div>

              <div className="question-meta">
                <span>{DISCIPLINE_LABELS[question.discipline]}</span>
                <span>{question.content}</span>
                <span>{getEducationLevelLabel(question.education_level)}</span>
                <span>
                  {getSchoolYearLabel(
                    question.education_level,
                    question.school_year,
                  )}
                </span>
              </div>

              <p className="question-statement">{question.statement}</p>

              <div className="question-card-actions">
                <button type="button" onClick={() => navigate(`/questions/${question.id}`)}>
                  Visualizar
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}