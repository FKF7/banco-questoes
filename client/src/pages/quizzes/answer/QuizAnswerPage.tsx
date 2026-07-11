import { useMemo, useState } from "react";
import { flushSync } from "react-dom";
import { useLocation, useNavigate } from "react-router-dom";

import { apiFetch } from "../../../shared/api/client";
import { BackButton } from "../../../components/back-button/BackButton";
import { QuizPrintDocument } from "../../../components/quiz-print/QuizPrintDocument";
import { QuizPrintMenu } from "../../../components/quiz-print/QuizPrintMenu";

import {
  type QuestionDetailed,
  type QuizCorrection,
  type QuizSubmitResponse,
  QuizPrintMode,
  type Discipline,
  type EducationLevel,
  type QuizPrintMode as QuizPrintModeType,
  type QuizPrintOption
} from "../../../types";

import "./QuizAnswerPage.css";

type LocationState = {
  title?: string;
  description?: string | null;
  questions?: QuestionDetailed[];
  discipline?: Discipline;
  educationLevel?: EducationLevel;
  schoolYear?: number;
};

export default function QuizAnswerPage() {
  const navigate = useNavigate();
  const location = useLocation();

  const {
    title = "Questionário",
    description = null,
    questions: initialQuestions = [],
    discipline,
    educationLevel,
    schoolYear,
  } = (location.state ?? {}) as LocationState;

  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [result, setResult] = useState<QuizSubmitResponse | null>(null);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [printMode, setPrintMode] = useState<QuizPrintModeType>(QuizPrintMode.STUDENT_RESULT);
  const [includePrintExplanations, setIncludePrintExplanations] = useState(false);

  const questions = result?.questions ?? initialQuestions;

  const correctionsByQuestionId = useMemo(() => {
    const map: Record<string, QuizCorrection> = {};

    result?.corrections.forEach((correction) => {
      map[correction.question_id] = correction;
    });

    return map;
  }, [result]);

  async function handleSubmit() {
    setError("");
    setIsSubmitting(true);

    try {
      const response = await apiFetch<QuizSubmitResponse>("/quizzes/submit", {
        method: "POST",
        body: JSON.stringify({
          question_ids: questions.map((question) => question.id),
          answers: questions.map((question) => ({
            question_id: question.id,
            alternative_id: answers[question.id] ?? null,
          })),
        }),
      });

      setResult(response);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao enviar respostas");
    } finally {
      setIsSubmitting(false);
    }
  }

  if (questions.length === 0) {
    return (
      <section className="quiz-answer-page">
        <p className="quiz-answer-error">Nenhum questionário encontrado.</p>
      </section>
    );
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

  const studentResultPrintOptions: QuizPrintOption[] = [
    {
      label: "Imprimir resultado",
      mode: QuizPrintMode.STUDENT_RESULT,
      includeExplanations: false,
    },
    {
      label: "Imprimir resultado com explicações",
      mode: QuizPrintMode.STUDENT_RESULT,
      includeExplanations: true,
    },
  ];

  return (
    <>
      <section className="quiz-answer-page screen-only">
        <div className="quiz-answer-card">
          <div className="quiz-answer-header">
            <div className="quiz-answer-title-area">
              <BackButton to="/student" title="Voltar" />

              <div>
                <p className="quiz-answer-eyebrow">
                  {result ? "Resultado" : "Responder questionário"}
                </p>

                <h1>{title}</h1>

                {description && (
                  <p className="quiz-answer-description">{description}</p>
                )}
              </div>
            </div>

            {result && (
              <div className="quiz-score-box">
                {result.correct_answers}/{result.total_questions}
              </div>
            )}
          </div>

          {result && (
            <p className="quiz-answer-summary">
              Você acertou <strong>{result.correct_answers}</strong> de{" "}
              <strong>{result.total_questions}</strong> questões.
            </p>
          )}

          <div className="quiz-answer-list">
            {questions.map((question, index) => {
              const correction = correctionsByQuestionId[question.id];
              const wasSubmitted = Boolean(result);
              const isCorrect = correction?.is_correct;

              return (
                <article
                  key={question.id}
                  className={
                    wasSubmitted
                      ? isCorrect
                        ? "quiz-answer-question correct"
                        : "quiz-answer-question wrong"
                      : "quiz-answer-question"
                  }
                >
                  <div className="quiz-answer-question-header">
                    <h2>Questão {index + 1}</h2>

                    {wasSubmitted && (
                      <span>
                        {isCorrect ? "Correta" : "Incorreta"}
                      </span>
                    )}
                  </div>

                  <p className="quiz-answer-statement">{question.statement}</p>

                  <div className="quiz-answer-alternatives">
                    {question.alternatives
                      .slice()
                      .sort((a, b) => a.position - b.position)
                      .map((alternative, alternativeIndex) => {
                        const selected = answers[question.id] === alternative.id;
                        const isCorrectAlternative =
                          correction?.correct_alternative_id === alternative.id;

                        return (
                          <label
                            key={alternative.id}
                            className={
                              wasSubmitted && isCorrectAlternative
                                ? "quiz-answer-alternative correct"
                                : wasSubmitted && selected && !isCorrectAlternative
                                  ? "quiz-answer-alternative wrong"
                                  : "quiz-answer-alternative"
                            }
                          >
                            <input
                              type="radio"
                              name={question.id}
                              value={alternative.id}
                              checked={selected}
                              disabled={wasSubmitted}
                              onChange={() =>
                                setAnswers((current) => ({
                                  ...current,
                                  [question.id]: alternative.id,
                                }))
                              }
                            />

                            <strong>{String.fromCharCode(65 + alternativeIndex)}</strong>
                            <span>{alternative.text}</span>
                          </label>
                        );
                      })}
                  </div>

                  {wasSubmitted && !isCorrect && question.explanation && (
                    <div className="quiz-answer-explanation">
                      <strong>Explicação:</strong>
                      <p>{question.explanation}</p>
                    </div>
                  )}
                </article>
              );
            })}
          </div>

          {error && <p className="quiz-answer-error">{error}</p>}

          <div className="quiz-answer-actions">
            {!result ? (
              <button type="button" onClick={handleSubmit} disabled={isSubmitting}>
                {isSubmitting ? "Enviando..." : "Enviar respostas"}
              </button>
            ) : (
              <>
                <QuizPrintMenu
                  label="Imprimir resultado"
                  options={studentResultPrintOptions}
                  onPrint={handlePrint}
                />

                <button type="button" onClick={() => navigate("/student")}>
                  Voltar ao painel
                </button>
              </>
            )}
          </div>
        </div>
      </section>

      {result && (
        <div className="print-only">
          <QuizPrintDocument
            title={title}
            description={description}
            discipline={discipline}
            educationLevel={educationLevel}
            schoolYear={schoolYear}
            questions={result.questions}
            mode={printMode}
            answers={answers}
            corrections={result.corrections}
            includeExplanations={includePrintExplanations}
          />
        </div>
      )}
    </>
  );
}