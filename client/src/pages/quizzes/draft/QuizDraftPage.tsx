import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import { apiFetch } from "../../../shared/api/client";

import { BackButton } from "../../../components/back-button/BackButton";
import { QuizEditor } from "../../../components/quiz-editor/QuizEditor";

import {
  EducationLevel,
  getDefaultSchoolYear,
  type Discipline,
  type QuestionDetailed,
  type SavedQuiz,
} from "../../../types";

import "./QuizDraftPage.css";
import { useUnsavedChanges } from "../../../hooks/useUnsavedChanges";
import { ConfirmDialog } from "../../../components/confirm-dialog/ConfirmDialog";

type LocationState = {
  questions?: QuestionDetailed[];
};

export default function QuizDraftPage() {
  const navigate = useNavigate();
  const location = useLocation();

  const { questions: initialQuestions = [] } =
    (location.state ?? {}) as LocationState;

  const [title, setTitle] = useState("Novo questionário");
  const [description, setDescription] = useState("");

  const [discipline, setDiscipline] = useState<Discipline>(0);

  const [educationLevel, setEducationLevel] =
    useState<EducationLevel>(EducationLevel.HIGH_SCHOOL);

  const [schoolYear, setSchoolYear] = useState(
    getDefaultSchoolYear(EducationLevel.HIGH_SCHOOL),
  );

  const [questions, setQuestions] =
    useState<QuestionDetailed[]>(initialQuestions);

  const [isSaving, setIsSaving] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(true);
  const [isDiscardDialogOpen, setIsDiscardDialogOpen] = useState(false);

  const {
    isNavigationBlocked,
    allowNavigation,
    continueBlockedNavigation,
    cancelBlockedNavigation,
  } = useUnsavedChanges(hasUnsavedChanges);

  const [error, setError] = useState("");

  async function handleSave() {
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
      const saved = await apiFetch<SavedQuiz>("/quizzes", {
        method: "POST",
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
      setError(
        err instanceof Error
          ? err.message
          : "Erro ao salvar questionário",
      );
    } finally {
      setIsSaving(false);
    }
  }

  function handleDiscard() {
    setIsDiscardDialogOpen(true);
  }

  function confirmDiscard() {
    setIsDiscardDialogOpen(false);
    allowNavigation();
    navigate("/teacher/quizzes");
  }

  if (initialQuestions.length === 0) {
    return (
      <section className="quiz-draft-page">
        <p className="quiz-draft-error">
          Nenhum questionário temporário encontrado.
        </p>
      </section>
    );
  }

  return (
    <section className="quiz-draft-page">
      <div className="quiz-draft-card">
        <div className="quiz-draft-header">
          <BackButton
            to="/teacher/quizzes"
            title="Voltar para questionários"
          />

          <div>
            <p className="quiz-draft-eyebrow">
              Questionário temporário
            </p>

            <h1>Revisar questionário</h1>
          </div>
        </div>

        <QuizEditor
          title={title}
          description={description}
          discipline={discipline}
          educationLevel={educationLevel}
          schoolYear={schoolYear}
          questions={questions}
          onTitleChange={setTitle}
          onDescriptionChange={setDescription}
          onDisciplineChange={setDiscipline}
          onEducationLevelChange={setEducationLevel}
          onSchoolYearChange={setSchoolYear}
          onQuestionsChange={setQuestions}
          onSave={handleSave}
          onDiscard={handleDiscard}
          saveLabel="Salvar questionário"
          discardLabel="Descartar"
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
          cancelLabel="Voltar"
          danger
          onConfirm={confirmDiscard}
          onCancel={() => setIsDiscardDialogOpen(false)}
        />
      )}
    </section>
  );
}