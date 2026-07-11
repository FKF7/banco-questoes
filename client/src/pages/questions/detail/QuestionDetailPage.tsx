import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { apiFetch } from "../../../shared/api/client";
import { BackButton } from "../../../components/back-button/BackButton";
import { useAuth } from "../../../features/auth/AuthContext";
import { DISCIPLINE_LABELS, getEducationLevelLabel, getSchoolYearLabel, type QuestionDetailed } from "../../../types";
import "./QuestionDetailPage.css";

export default function QuestionDetailPage() {
  const { questionId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [question, setQuestion] = useState<QuestionDetailed | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);

  const isOwner = question?.author_id === user?.id;

  useEffect(() => {
    if (!questionId) {
      setError("Questão não encontrada.");
      setLoading(false);
      return;
    }

    apiFetch<QuestionDetailed>(`/questions/${questionId}`)
      .then(setQuestion)
      .catch((err) =>
        setError(err instanceof Error ? err.message : "Erro ao carregar questão"),
      )
      .finally(() => setLoading(false));
  }, [questionId]);

  async function handleDelete() {
    if (!questionId) return;

    const confirmed = window.confirm(
      "Tem certeza que deseja excluir esta questão? Esta ação não pode ser desfeita.",
    );

    if (!confirmed) return;

    setIsDeleting(true);

    try {
      await apiFetch<void>(`/questions/${questionId}`, {
        method: "DELETE",
      });

      navigate("/teacher");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao excluir questão");
    } finally {
      setIsDeleting(false);
    }
  }

  if (loading) {
    return <p className="question-detail-message">Carregando questão...</p>;
  }

  if (error) {
    return <p className="question-detail-error">{error}</p>;
  }

  if (!question) {
    return <p className="question-detail-message">Questão não encontrada.</p>;
  }

  return (
    <section className="question-detail-page">
      <article className="question-detail-card">
        <div className="question-detail-header">
            <div className="question-detail-title-area">
                <BackButton to="/teacher" title="Voltar para o painel" />

                <p className="question-detail-eyebrow">Detalhes da questão</p>
            </div>

            {isOwner && (
                <div className="question-detail-top-actions">
                <button
                    type="button"
                    className="secondary-button"
                    onClick={() => navigate(`/questions/${question.id}/edit`)}
                >
                    Editar
                </button>

                <button
                    type="button"
                    className="danger-button"
                    onClick={handleDelete}
                    disabled={isDeleting}
                >
                    {isDeleting ? "Excluindo..." : "Excluir"}
                </button>
                </div>
            )}
        </div>

        <div className="question-detail-badges">
            <span>{question.is_public ? "Pública" : "Privada"}</span>
            <span>{isOwner ? "Sua questão" : "Questão de outro professor"}</span>
            <span>Dificuldade {question.difficulty}/5</span>
        </div>

        <section className="question-detail-section">
          <h2>Informações</h2>

          <div className="question-detail-meta">
            <span>{DISCIPLINE_LABELS[question.discipline]}</span>
            <span>{question.content}</span>
            <span>{getEducationLevelLabel(question.education_level)}</span>
            <span>
                {getSchoolYearLabel(question.education_level, question.school_year)}
            </span>
            <span>Autor: {question.author_name}</span>
          </div>
        </section>

        <section className="question-detail-section">
          <h2>Enunciado</h2>
          <p className="question-detail-statement">{question.statement}</p>
        </section>

        <section className="question-detail-section">
          <h2>Alternativas</h2>

          <div className="question-detail-alternatives">
            {question.alternatives
              .slice()
              .sort((a, b) => a.position - b.position)
              .map((alternative, index) => (
                <div
                  key={alternative.id}
                  className={
                    alternative.is_correct
                      ? "question-detail-alternative correct"
                      : "question-detail-alternative"
                  }
                >
                  <strong>{String.fromCharCode(65 + index)}</strong>
                  <span>{alternative.text}</span>

                  {alternative.is_correct && (
                    <span className="correct-label">Correta</span>
                  )}
                </div>
              ))}
          </div>
        </section>

        {question.explanation && (
          <section className="question-detail-section">
            <h2>Explicação</h2>
            <p className="question-detail-explanation">{question.explanation}</p>
          </section>
        )}
      </article>
    </section>
  );
}