import { useEffect, useState, type SetStateAction } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { apiFetch } from "../../../shared/api/client";

import { BackButton } from "../../../components/back-button/BackButton";
import { QuizEditor } from "../../../components/quiz-editor/QuizEditor";

import type {
  Discipline,
  EducationLevel,
  QuestionDetailed,
  SavedQuiz,
} from "../../../types";

import "./QuizEditPage.css";
import { useUnsavedChanges } from "../../../hooks/useUnsavedChanges";
import { ConfirmDialog } from "../../../components/confirm-dialog/ConfirmDialog";

export default function QuizEditPage() {
  const { quizId } = useParams();
  const navigate = useNavigate();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [discipline, setDiscipline] = useState<Discipline>(0);
  const [educationLevel, setEducationLevel] = useState<EducationLevel>(2);
  const [schoolYear, setSchoolYear] = useState(1);
  const [questions, setQuestions] = useState<QuestionDetailed[]>([]);

  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [isDiscardDialogOpen, setIsDiscardDialogOpen] = useState(false);

  const {
    isNavigationBlocked,
    allowNavigation,
    continueBlockedNavigation,
    cancelBlockedNavigation,
  } = useUnsavedChanges(hasUnsavedChanges);
 
  const [error, setError] = useState("");

  useEffect(() => {
    if (!quizId) {
      setError("Questionário não encontrado.");
      setLoading(false);
      return;
    }

    apiFetch<SavedQuiz>(`/quizzes/${quizId}`).then((quiz) => {
      setTitle(quiz.title);
      setDescription(quiz.description ?? "");
      setDiscipline(quiz.discipline);
      setEducationLevel(quiz.education_level);
      setSchoolYear(quiz.school_year);
      setQuestions(quiz.questions);
    }).catch((err) =>
      setError(err instanceof Error ? err.message : "Erro ao carregar questionário"),
    ).finally(() =>
      setLoading(false)
    );
  }, [quizId]);

  async function handleSave() {
    if (!quizId) return;

    if (!title.trim()) {
      setError("Informe um título para o questionário.");
      return;
    }

    if (questions.length === 0) {
      setError("O questionário precisa ter pelo menos uma questão.");
      return;
    }

    setIsSaving(true);
    setError("");

    try {
      const saved = await apiFetch<SavedQuiz>(`/quizzes/${quizId}`, {
        method: "PUT",
        body: JSON.stringify({
          title,
          description: description.trim() || null,
          discipline,
          education_level: educationLevel,
          school_year: schoolYear,
          question_ids: questions.map((question) => question.id),
        }),
      });

      setHasUnsavedChanges(false);
      allowNavigation();
      navigate(`/quizzes/${saved.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao salvar alterações");
    } finally {
      setIsSaving(false);
    }
  }

  function handleDiscard() {
    if (!hasUnsavedChanges) {
      allowNavigation();
      navigate(`/quizzes/${quizId}`);
      return;
    }

    setIsDiscardDialogOpen(true);
  }

  function confirmDiscard() {
    setIsDiscardDialogOpen(false);
    allowNavigation();
    navigate(`/quizzes/${quizId}`);
  }

  if (loading) {
    return <p className="quiz-edit-message">Carregando questionário...</p>;
  }

  if (error && questions.length === 0) {
    return <p className="quiz-edit-error">{error}</p>;
  }

  function setChangedField<T>(setter: React.Dispatch<SetStateAction<T>>, value: T) {
    setter(value);
    setHasUnsavedChanges(true);
  }

  return (
    <section className="quiz-edit-page">
      <div className="quiz-edit-card">
        <div className="quiz-edit-header">
          <BackButton to={`/quizzes/${quizId}`} title="Voltar para visualização" />

          <div>
            <p className="quiz-edit-eyebrow">Editar questionário</p>
            <h1>{title || "Questionário"}</h1>
          </div>
        </div>

        <QuizEditor
          title={title}
          description={description}
          discipline={discipline}
          educationLevel={educationLevel}
          schoolYear={schoolYear}
          questions={questions}
          onTitleChange={(value) => {setChangedField(setTitle, value)}}
          onDescriptionChange={(value) => {setChangedField(setDescription, value)}}
          onDisciplineChange={(value) => {setChangedField(setDiscipline, value)}}
          onEducationLevelChange={(value) => {setChangedField(setEducationLevel, value)}}
          onSchoolYearChange={(value) => {setChangedField(setSchoolYear, value)}}
          onQuestionsChange={(value) => {setChangedField(setQuestions, value)}}
          onSave={handleSave}
          onDiscard={handleDiscard}
          saveLabel="Salvar alterações"
          discardLabel="Descartar alterações"
          isSaving={isSaving}
          error={error}
        />
      </div>

      {isNavigationBlocked && (
        <ConfirmDialog
          title="Alterações não salvas"
          message="Você possui alterações que ainda não foram salvas. Deseja sair desta página mesmo assim?"
          confirmLabel="Sair sem salvar"
          danger
          onConfirm={continueBlockedNavigation}
          onCancel={cancelBlockedNavigation}
        />
      )}

      {isDiscardDialogOpen && (
        <ConfirmDialog
          title="Descartar alterações?"
          message="Todas as alterações feitas desde o último salvamento serão perdidas."
          confirmLabel="Descartar alterações"
          danger
          onConfirm={confirmDiscard}
          onCancel={() => setIsDiscardDialogOpen(false)}
        />
      )}
    </section>
  );
}