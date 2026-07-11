import { useState, type SetStateAction } from "react";
import { useNavigate } from "react-router-dom";

import { apiFetch } from "../../../shared/api/client";
import { BackButton } from "../../../components/back-button/BackButton";
import {
  QuestionEditor,
  type AlternativeForm,
} from "../../../components/question-editor/QuestionEditor";

import {
  EducationLevel,
  getDefaultSchoolYear,
  type Discipline,
  type QuestionDetailed,
} from "../../../types";

import { ConfirmDialog } from "../../../components/confirm-dialog/ConfirmDialog";
import { useUnsavedChanges } from "../../../hooks/useUnsavedChanges";

import "./QuestionCreatePage.css";

export default function QuestionCreatePage() {
  const navigate = useNavigate();

  const [statement, setStatement] = useState("");
  const [explanation, setExplanation] = useState("");

  const [discipline, setDiscipline] = useState<Discipline>(0);
  const [content, setContent] = useState("");

  const [educationLevel, setEducationLevel] = useState<EducationLevel>(
    EducationLevel.HIGH_SCHOOL,
  );

  const [schoolYear, setSchoolYear] = useState(
    getDefaultSchoolYear(EducationLevel.HIGH_SCHOOL),
  );

  const [difficulty, setDifficulty] = useState(1);
  const [isPublic, setIsPublic] = useState(false);

  const [alternatives, setAlternatives] = useState<AlternativeForm[]>([
    { text: "" },
    { text: "" },
  ]);

  const [correctAlternativeIndex, setCorrectAlternativeIndex] = useState(0);

  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [isDiscardDialogOpen, setIsDiscardDialogOpen] = useState(false);

  const {
    isNavigationBlocked,
    allowNavigation,
    continueBlockedNavigation,
    cancelBlockedNavigation,
  } = useUnsavedChanges(hasUnsavedChanges);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  function validateForm() {
    if (!statement.trim()) return "Informe o enunciado da questão.";
    if (!content.trim()) return "Informe o conteúdo da questão.";

    const hasEmptyAlternative = alternatives.some(
      (alternative) => !alternative.text.trim(),
    );

    if (hasEmptyAlternative) {
      return "Todas as alternativas devem estar preenchidas.";
    }

    return "";
  }

  async function handleSave() {
    const validationError = validateForm();

    if (validationError) {
      setError(validationError);
      return;
    }

    setSaving(true);
    setError("");

    try {
      const createdQuestion = await apiFetch<QuestionDetailed>("/questions", {
        method: "POST",
        body: JSON.stringify({
          statement,
          explanation: explanation.trim() || null,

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
      navigate(`/questions/${createdQuestion.id}`);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Erro ao criar questão",
      );
    } finally {
      setSaving(false);
    }
  }

  function handleDiscard() {
    if (!hasUnsavedChanges) {
      allowNavigation();
      navigate(`/teacher`);
      return;
    }

    setIsDiscardDialogOpen(true);
  }

  function confirmDiscard() {
    setIsDiscardDialogOpen(false);
    allowNavigation();
    navigate(`/teacher`);
  }

  function setChangedField<T>(setter: React.Dispatch<SetStateAction<T>>, value: T) {
    setter(value);
    setHasUnsavedChanges(true);
  }

  return (
    <section className="question-create-page">
      <div className="question-create-card">
        <div className="question-create-header">
          <BackButton to="/teacher" title="Voltar para o painel" />

          <div>
            <p className="question-create-eyebrow">
              Banco de questões
            </p>

            <h1>Criar questão</h1>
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
          saveLabel="Salvar questão"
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
          cancelLabel="Voltar"
          danger
          onConfirm={confirmDiscard}
          onCancel={() => setIsDiscardDialogOpen(false)}
        />
      )}
    </section>
  );
}