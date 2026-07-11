import { useEffect, useState, type SetStateAction } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { apiFetch } from "../../../shared/api/client";
import { BackButton } from "../../../components/back-button/BackButton";
import {
  type AlternativeForm,
  QuestionEditor,
} from "../../../components/question-editor/QuestionEditor";

import {
  EducationLevel,
  type Discipline,
  type QuestionDetailed,
} from "../../../types";

import { ConfirmDialog } from "../../../components/confirm-dialog/ConfirmDialog";
import { useUnsavedChanges } from "../../../hooks/useUnsavedChanges";

import "./QuestionEditPage.css";

export default function QuestionEditPage() {
  const { questionId } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [statement, setStatement] = useState("");
  const [explanation, setExplanation] = useState("");

  const [discipline, setDiscipline] = useState<Discipline>(0);
  const [content, setContent] = useState("");

  const [educationLevel, setEducationLevel] = useState<EducationLevel>(
    EducationLevel.HIGH_SCHOOL,
  );
  const [schoolYear, setSchoolYear] = useState(1);

  const [difficulty, setDifficulty] = useState(3);
  const [isPublic, setIsPublic] = useState(false);

  const [alternatives, setAlternatives] = useState<AlternativeForm[]>([]);
  const [correctAlternativeIndex, setCorrectAlternativeIndex] = useState(0);

  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [isDiscardDialogOpen, setIsDiscardDialogOpen] = useState(false);

  const {
    isNavigationBlocked,
    allowNavigation,
    continueBlockedNavigation,
    cancelBlockedNavigation,
  } = useUnsavedChanges(hasUnsavedChanges);

  useEffect(() => {
    if (!questionId) return;

    apiFetch<QuestionDetailed>(`/questions/${questionId}`)
      .then((question) => {
        setStatement(question.statement);
        setExplanation(question.explanation ?? "");

        setDiscipline(question.discipline);
        setContent(question.content);

        setEducationLevel(question.education_level);
        setSchoolYear(question.school_year);

        setDifficulty(question.difficulty);
        setIsPublic(question.is_public);

        setAlternatives(
          question.alternatives
            .sort((a, b) => a.position - b.position)
            .map((alternative) => ({
              text: alternative.text,
            })),
        );

        setCorrectAlternativeIndex(
          question.alternatives.findIndex(
            (alternative) => alternative.is_correct,
          ),
        );
      })
      .catch((err) =>
        setError(
          err instanceof Error
            ? err.message
            : "Erro ao carregar questão",
        ),
      )
      .finally(() => setLoading(false));
  }, [questionId]);

  async function handleSave() {
    if (!questionId) return;

    setSaving(true);
    setError("");

    try {
      await apiFetch<QuestionDetailed>(`/questions/${questionId}`, {
        method: "PUT",
        body: JSON.stringify({
          statement,
          explanation: explanation || null,

          discipline,
          content,

          education_level: educationLevel,
          school_year: schoolYear,

          difficulty,
          is_public: isPublic,
          statement_image_url: null,

          alternatives: alternatives.map((alternative, index) => ({
            text: alternative.text,
            image_url: null,
            is_correct: index === correctAlternativeIndex,
          })),
        }),
      });

      allowNavigation();
      navigate(`/questions/${questionId}`);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Erro ao salvar questão",
      );
    } finally {
      setSaving(false);
    }
  }

  function handleDiscard() {
    if (!hasUnsavedChanges) {
      allowNavigation();
      navigate(`/questions/${questionId}`);
      return;
    }

    setIsDiscardDialogOpen(true);
  }

  function confirmDiscard() {
    setIsDiscardDialogOpen(false);
    allowNavigation();
    navigate(`/questions/${questionId}`);
  }

  if (loading) {
    return (
      <section className="question-edit-page">
        <p>Carregando questão...</p>
      </section>
    );
  }

  if (error && alternatives.length === 0) {
    return (
      <section className="question-edit-page">
        <p className="question-edit-error">{error}</p>
      </section>
    );
  }

  function setChangedField<T>(setter: React.Dispatch<SetStateAction<T>>, value: T) {
    setter(value);
    setHasUnsavedChanges(true);
  }

  return (
    <section className="question-edit-page">
      <div className="question-edit-card">
        <div className="question-edit-header">
          <BackButton
            to={`/questions/${questionId}`}
            title="Voltar para a visualização"
          />

          <div>
            <p className="question-edit-eyebrow">
              Editar questão
            </p>

            <h1>Editar questão</h1>
          </div>
        </div>

        <QuestionEditor
          statement={statement}
          explanation={explanation}
          discipline={discipline}
          content={content}
          educationLevel={educationLevel}
          schoolYear={schoolYear}
          difficulty={difficulty}
          isPublic={isPublic}
          alternatives={alternatives}
          correctAlternativeIndex={correctAlternativeIndex}
          onStatementChange={(value) => setChangedField(setStatement, value)}
          onExplanationChange={(value) => setChangedField(setExplanation, value)}
          onDisciplineChange={(value) => setChangedField(setDiscipline, value)}
          onContentChange={(value) => setChangedField(setContent, value)}
          onEducationLevelChange={(value) => setChangedField(setEducationLevel, value)}
          onSchoolYearChange={(value) => setChangedField(setSchoolYear, value)}
          onDifficultyChange={(value) => setChangedField(setDifficulty, value)}
          onIsPublicChange={(value) => setChangedField(setIsPublic, value)}
          onAlternativesChange={(value) => setChangedField(setAlternatives, value)}
          onCorrectAlternativeIndexChange={(value) => setChangedField(setCorrectAlternativeIndex, value)}
          onSave={handleSave}
          onCancel={handleDiscard}
          saveLabel="Salvar alterações"
          isSaving={saving}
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