import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiFetch } from "../../../shared/api/client";
import { type QuizListItem } from "../../../types";
import { QuizGeneratorDialog } from "../../../components/quiz-generator-dialog/QuizGeneratorDialog";
import {
  DISCIPLINE_LABELS,
  getEducationLevelLabel,
  getSchoolYearLabel,
} from "../../../types";
import "./TeacherQuizzesPage.css";


export default function TeacherQuizzesPage() {
  const navigate = useNavigate();

  const [quizzes, setQuizzes] = useState<QuizListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [isDialogOpen, setIsDialogOpen] = useState(false);

  useEffect(() => {
    apiFetch<QuizListItem[]>("/quizzes")
      .then(setQuizzes)
      .catch((err) =>
        setError(err instanceof Error ? err.message : "Erro ao carregar questionários"),
      )
      .finally(() => setLoading(false));
  }, []);

  return (
    <section className="quiz-page">
      <div className="quiz-page-header">
        <div>
          <p className="quiz-page-eyebrow">Painel do professor</p>
          <h1>Questionários</h1>
          <p className="quiz-page-description">
            Acesse questionários salvos ou gere um novo a partir do banco de questões.
          </p>
        </div>

        <button type="button" onClick={() => setIsDialogOpen(true)}>
          Criar questionário
        </button>
      </div>

      {loading && <p className="quiz-message">Carregando questionários...</p>}
      {error && <p className="quiz-error">{error}</p>}

      {!loading && quizzes.length === 0 && (
        <p className="quiz-message">Nenhum questionário salvo ainda.</p>
      )}

      <div className="quiz-list">
        {quizzes.map((quiz) => (
          <article key={quiz.id} className="quiz-card">
            <div className="quiz-card-header">
              <h2>{quiz.title}</h2>

              <span className="quiz-question-count">
                {quiz.question_count} questões
              </span>
            </div>

            <div className="quiz-card-meta">
              <span>{DISCIPLINE_LABELS[quiz.discipline]}</span>
              <span>{getEducationLevelLabel(quiz.education_level)}</span>
              <span>
                {getSchoolYearLabel(quiz.education_level, quiz.school_year)}
              </span>
            </div>

            {quiz.description && (
              <p className="quiz-description">
                {quiz.description}
              </p>
            )}

            <div className="quiz-card-actions">
              <button
                type="button"
                onClick={() => navigate(`/quizzes/${quiz.id}`)}
              >
                Visualizar
              </button>
            </div>
          </article>
        ))}
      </div>

      {isDialogOpen && (
        <QuizGeneratorDialog
          create={true}
          onClose={() => setIsDialogOpen(false)}
          onGenerated={(questions) => {
            navigate("/quizzes/draft", {
              state: { questions },
            });
          }}
        />
      )}
    </section>
  );
}