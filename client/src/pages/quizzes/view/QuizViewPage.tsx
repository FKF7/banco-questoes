import { useEffect, useState } from "react";
import { flushSync } from "react-dom";
import {
  useLocation,
  useNavigate,
  useParams,
} from "react-router-dom";

import { apiFetch } from "../../../shared/api/client";

import { BackButton } from "../../../components/back-button/BackButton";
import { QuizPrintDocument } from "../../../components/quiz-print/QuizPrintDocument";
import { QuizPrintMenu } from "../../../components/quiz-print/QuizPrintMenu";

import { useAuth } from "../../../features/auth/AuthContext";
import { USER_ROLE } from "../../../features/auth/types";

import {
  DISCIPLINE_LABELS,
  QuizPrintMode,
  getEducationLevelLabel,
  getSchoolYearLabel,
  type Discipline,
  type EducationLevel,
  type QuestionDetailed,
  type QuizPrintMode as QuizPrintModeType,
  type QuizPrintOption,
  type SavedQuiz,
} from "../../../types";

import "./QuizViewPage.css";

type LocationState = {
  title?: string;
  description?: string | null;
  questions?: QuestionDetailed[];
  discipline?: Discipline;
  educationLevel?: EducationLevel;
  schoolYear?: number;
};

export default function QuizViewPage() {
  const { quizId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();

  const state = (location.state ?? {}) as LocationState;

  const [title, setTitle] = useState(
    state.title ?? "Questionário",
  );

  const [description, setDescription] = useState<string | null>(
    state.description ?? null,
  );

  const [questions, setQuestions] = useState<QuestionDetailed[]>(
    state.questions ?? [],
  );

  const [discipline, setDiscipline] = useState<
    Discipline | undefined
  >(state.discipline);

  const [educationLevel, setEducationLevel] = useState<
    EducationLevel | undefined
  >(state.educationLevel);

  const [schoolYear, setSchoolYear] = useState<number | undefined>(
    state.schoolYear,
  );

  const [loading, setLoading] = useState(!state.questions);
  const [error, setError] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);

  const [showAllAnswers, setShowAllAnswers] = useState(false);

  /*
   * Guarda somente as exceções ao estado global.
   *
   * Exemplo:
   * - showAllAnswers = true
   * - questionId = false
   *
   * Nesse caso, todas ficam visíveis, exceto aquela questão.
   */
  const [
    answerVisibilityOverrides,
    setAnswerVisibilityOverrides,
  ] = useState<Record<string, boolean>>({});

  const [printMode, setPrintMode] =
    useState<QuizPrintModeType>(
      QuizPrintMode.TEACHER_TEST,
    );

  const [
    includePrintExplanations,
    setIncludePrintExplanations,
  ] = useState(false);

  const isTeacher = user?.role === USER_ROLE.TEACHER;
  const isSavedQuiz = Boolean(quizId) && !state.questions;

  useEffect(() => {
    if (!isSavedQuiz || !quizId) {
      return;
    }

    apiFetch<SavedQuiz>(`/quizzes/${quizId}`)
      .then((quiz) => {
        setTitle(quiz.title);
        setDescription(quiz.description);
        setQuestions(quiz.questions);
        setDiscipline(quiz.discipline);
        setEducationLevel(quiz.education_level);
        setSchoolYear(quiz.school_year);
      })
      .catch((err) => {
        setError(
          err instanceof Error
            ? err.message
            : "Erro ao carregar questionário",
        );
      })
      .finally(() => setLoading(false));
  }, [isSavedQuiz, quizId]);

  async function handleDelete() {
    if (!quizId) {
      return;
    }

    const confirmed = window.confirm(
      "Tem certeza que deseja excluir este questionário?",
    );

    if (!confirmed) {
      return;
    }

    setIsDeleting(true);

    try {
      await apiFetch<void>(`/quizzes/${quizId}`, {
        method: "DELETE",
      });

      navigate("/teacher/quizzes");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Erro ao excluir questionário",
      );
    } finally {
      setIsDeleting(false);
    }
  }

  function shouldShowAnswer(questionId: string) {
    return (
      answerVisibilityOverrides[questionId] ??
      showAllAnswers
    );
  }

  function handleGlobalAnswerVisibility() {
    setShowAllAnswers((current) => !current);

    /*
     * Ao usar o controle global, todas as exceções locais
     * anteriores são apagadas.
     *
     * Isso garante que:
     * - Mostrar todas realmente mostre todas;
     * - Esconder todas realmente esconda todas.
     */
    setAnswerVisibilityOverrides({});
  }

  function toggleQuestionAnswer(questionId: string) {
    const currentlyVisible = shouldShowAnswer(questionId);

    setAnswerVisibilityOverrides((current) => ({
      ...current,
      [questionId]: !currentlyVisible,
    }));
  }

  function handlePrint(
    mode: QuizPrintModeType,
    includeExplanations: boolean,
  ) {
    flushSync(() => {
      setPrintMode(mode);
      setIncludePrintExplanations(includeExplanations);
    });

    window.print();
  }

  const teacherPrintOptions: QuizPrintOption[] = [
    {
      label: "Imprimir prova",
      mode: QuizPrintMode.TEACHER_TEST,
    },
    {
      label: "Imprimir somente gabarito",
      mode: QuizPrintMode.TEACHER_ANSWER_KEY,
    },
    {
      label: "Imprimir questões com respostas",
      mode: QuizPrintMode.TEACHER_DETAILED_ANSWER_KEY,
    },
    {
      label: "Imprimir respostas e explicações",
      mode: QuizPrintMode.TEACHER_FULL_ANSWER_KEY,
      includeExplanations: true,
    },
  ];

  if (loading) {
    return (
      <p className="quiz-view-message">
        Carregando questionário...
      </p>
    );
  }

  if (error) {
    return (
      <p className="quiz-view-error">
        {error}
      </p>
    );
  }

  if (questions.length === 0) {
    return (
      <p className="quiz-view-message">
        Nenhum questionário encontrado.
      </p>
    );
  }

  return (
    <>
      <section className="quiz-view-page screen-only">
        <div className="quiz-view-card">
          <div className="quiz-view-header">
            <div className="quiz-view-title-area">
              <BackButton
                to={
                  isTeacher
                    ? "/teacher/quizzes"
                    : "/student"
                }
                title="Voltar"
              />

              <div>
                <p className="quiz-view-eyebrow">
                  Questionário
                </p>

                <h1>{title}</h1>

                {description && (
                  <p className="quiz-view-description">
                    {description}
                  </p>
                )}
              </div>
            </div>

            <div className="quiz-view-actions">
              {isTeacher && (
                <>
                  <QuizPrintMenu
                    label="Imprimir"
                    options={teacherPrintOptions}
                    onPrint={handlePrint}
                  />

                  <button
                    type="button"
                    className="secondary-button"
                    onClick={handleGlobalAnswerVisibility}
                  >
                    {showAllAnswers
                      ? "Esconder respostas"
                      : "Mostrar respostas"}
                  </button>

                  {isSavedQuiz && (
                    <>
                      <button
                        type="button"
                        className="secondary-button"
                        onClick={() =>
                          navigate(
                            `/quizzes/${quizId}/edit`,
                          )
                        }
                      >
                        Editar
                      </button>

                      <button
                        type="button"
                        className="danger-button"
                        onClick={handleDelete}
                        disabled={isDeleting}
                      >
                        {isDeleting
                          ? "Excluindo..."
                          : "Excluir"}
                      </button>
                    </>
                  )}
                </>
              )}

              {!isTeacher && (
                <>
                  <button
                    type="button"
                    className="secondary-button"
                    onClick={() =>
                      handlePrint(
                        QuizPrintMode.STUDENT_TEST,
                        false,
                      )
                    }
                  >
                    Imprimir
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      navigate("/quizzes/answer", {
                        state: {
                          title,
                          description,
                          questions,
                          discipline,
                          educationLevel,
                          schoolYear,
                        },
                      })
                    }
                  >
                    Responder agora
                  </button>
                </>
              )}
            </div>
          </div>

          <div className="quiz-view-summary">
            <span>
              {questions.length} questões
            </span>
          </div>

          <div className="quiz-question-list">
            {questions.map((question, index) => {
              const answerVisible =
                shouldShowAnswer(question.id);

              const correctAlternative =
                question.alternatives.find(
                  (alternative) =>
                    alternative.is_correct,
                );

              return (
                <article
                  key={question.id}
                  className="quiz-question-card"
                >
                  <div className="quiz-question-header">
                    <h2>
                      Questão {index + 1}
                    </h2>

                    {isTeacher && (
                      <button
                        type="button"
                        className="small-secondary-button"
                        onClick={() =>
                          toggleQuestionAnswer(
                            question.id,
                          )
                        }
                      >
                        {answerVisible
                          ? "Esconder resposta"
                          : "Mostrar resposta"}
                      </button>
                    )}
                  </div>

                  <div className="quiz-question-meta">
                    <span>
                      {
                        DISCIPLINE_LABELS[
                          question.discipline
                        ]
                      }
                    </span>

                    <span>
                      {question.content}
                    </span>

                    <span>
                      {getEducationLevelLabel(
                        question.education_level,
                      )}
                    </span>

                    <span>
                      {getSchoolYearLabel(
                        question.education_level,
                        question.school_year,
                      )}
                    </span>

                    <span>
                      Dificuldade{" "}
                      {question.difficulty}/5
                    </span>
                  </div>

                  <p className="quiz-question-statement">
                    {question.statement}
                  </p>

                  <div className="quiz-alternative-list">
                    {question.alternatives
                      .slice()
                      .sort(
                        (first, second) =>
                          first.position -
                          second.position,
                      )
                      .map(
                        (
                          alternative,
                          alternativeIndex,
                        ) => (
                          <div
                            key={alternative.id}
                            className={
                              answerVisible &&
                              alternative.is_correct
                                ? "quiz-alternative correct"
                                : "quiz-alternative"
                            }
                          >
                            <strong>
                              {String.fromCharCode(
                                65 +
                                  alternativeIndex,
                              )}
                            </strong>

                            <span>
                              {alternative.text}
                            </span>
                          </div>
                        ),
                      )}
                  </div>

                  {answerVisible &&
                    correctAlternative && (
                      <div className="quiz-answer-box">
                        <p>
                          <strong>
                            Resposta correta:
                          </strong>{" "}
                          {
                            correctAlternative.text
                          }
                        </p>

                        {question.explanation && (
                          <p>
                            <strong>
                              Explicação:
                            </strong>{" "}
                            {
                              question.explanation
                            }
                          </p>
                        )}
                      </div>
                    )}
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <div className="print-only">
        <QuizPrintDocument
          title={title}
          description={description}
          discipline={discipline}
          educationLevel={educationLevel}
          schoolYear={schoolYear}
          questions={questions}
          mode={printMode}
          includeExplanations={
            includePrintExplanations
          }
        />
      </div>
    </>
  );
}