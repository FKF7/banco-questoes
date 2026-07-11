import {
  DISCIPLINE_LABELS,
  getEducationLevelLabel,
  getSchoolYearLabel,
  QuizPrintMode,
  type Discipline,
  type EducationLevel,
  type QuestionDetailed,
  type QuizCorrection,
  type QuizPrintMode as QuizPrintModeType,
} from "../../types";

import "./QuizPrintDocument.css";

type QuizPrintDocumentProps = {
  title: string;
  description?: string | null;

  discipline?: Discipline;
  educationLevel?: EducationLevel;
  schoolYear?: number;

  questions: QuestionDetailed[];
  mode: QuizPrintModeType;

  answers?: Record<string, string>;
  corrections?: QuizCorrection[];

  includeExplanations?: boolean;
};

function getAlternativeLetter(
  question: QuestionDetailed,
  alternativeId: string | null | undefined,
) {
  if (!alternativeId) {
    return "Não respondida";
  }

  const orderedAlternatives = [...question.alternatives].sort(
    (first, second) => first.position - second.position,
  );

  const index = orderedAlternatives.findIndex(
    (alternative) => alternative.id === alternativeId,
  );

  if (index < 0) {
    return "Alternativa desconhecida";
  }

  return String.fromCharCode(65 + index);
}

function getCorrectAlternative(
  question: QuestionDetailed,
) {
  return [...question.alternatives]
    .sort((first, second) => first.position - second.position)
    .find((alternative) => alternative.is_correct);
}

function getCorrectAlternativeLetter(
  question: QuestionDetailed,
) {
  const correctAlternative = getCorrectAlternative(question);

  return getAlternativeLetter(
    question,
    correctAlternative?.id,
  );
}

export function QuizPrintDocument({
  title,
  description = null,
  discipline,
  educationLevel,
  schoolYear,
  questions,
  mode,
  answers = {},
  corrections = [],
  includeExplanations = false,
}: QuizPrintDocumentProps) {
  const correctionsByQuestionId = new Map(
    corrections.map((correction) => [
      correction.question_id,
      correction,
    ]),
  );

  const isTeacherTest =
    mode === QuizPrintMode.TEACHER_TEST;

  const isStudentTest =
    mode === QuizPrintMode.STUDENT_TEST;

  const isSummaryAnswerKey =
    mode === QuizPrintMode.TEACHER_ANSWER_KEY;

  const isDetailedAnswerKey =
    mode === QuizPrintMode.TEACHER_DETAILED_ANSWER_KEY;

  const isFullAnswerKey =
    mode === QuizPrintMode.TEACHER_FULL_ANSWER_KEY;

  const isStudentResult =
    mode === QuizPrintMode.STUDENT_RESULT;

  const printsQuestions =
    isTeacherTest ||
    isStudentTest ||
    isDetailedAnswerKey ||
    isFullAnswerKey ||
    isStudentResult;

  const showsCorrectAnswers =
    isDetailedAnswerKey ||
    isFullAnswerKey ||
    isStudentResult;

  const showsExplanations =
    isFullAnswerKey ||
    (
      isStudentResult &&
      includeExplanations
    );

  const showsAnswerKeyAtEnd =
    isStudentTest;

  return (
    <div className="quiz-print-document">
      <header className="quiz-print-header">
        <p className="quiz-print-brand">
          Questorage
        </p>

        <h1>{title}</h1>

        {(discipline !== undefined ||
          educationLevel !== undefined ||
          schoolYear !== undefined) && (
          <p className="quiz-print-metadata">
            {discipline !== undefined && (
              <span>
                {DISCIPLINE_LABELS[discipline]}
              </span>
            )}

            {educationLevel !== undefined && (
              <span>
                {getEducationLevelLabel(educationLevel)}
              </span>
            )}

            {educationLevel !== undefined &&
              schoolYear !== undefined && (
                <span>
                  {getSchoolYearLabel(
                    educationLevel,
                    schoolYear,
                  )}
                </span>
              )}
          </p>
        )}

        {description && (
          <p className="quiz-print-description">
            {description}
          </p>
        )}

        {isTeacherTest && (
          <div className="quiz-print-student-fields">
            <div className="quiz-print-name-field">
              Nome:
              <span />
            </div>

            <div className="quiz-print-short-fields">
              <div>
                Turma:
                <span />
              </div>

              <div>
                Data:
                <span />
              </div>
            </div>
          </div>
        )}
      </header>

      {printsQuestions && (
        <main className="quiz-print-question-list">
          {questions.map((question, questionIndex) => {
            const orderedAlternatives =
              [...question.alternatives].sort(
                (first, second) =>
                  first.position - second.position,
              );

            const correction =
              correctionsByQuestionId.get(question.id);

            const selectedAlternativeId =
              answers[question.id] ??
              correction?.selected_alternative_id ??
              null;

            const correctAlternative =
              getCorrectAlternative(question);

            return (
              <article
                key={question.id}
                className="quiz-print-question"
              >
                <div className="quiz-print-question-title">
                  <strong>
                    {questionIndex + 1}.
                  </strong>

                  <p>{question.statement}</p>
                </div>

                <div className="quiz-print-alternatives">
                  {orderedAlternatives.map(
                    (
                      alternative,
                      alternativeIndex,
                    ) => {
                      const alternativeLetter =
                        String.fromCharCode(
                          65 + alternativeIndex,
                        );

                      const isSelected =
                        selectedAlternativeId ===
                        alternative.id;

                      const isCorrect =
                        alternative.is_correct;

                      return (
                        <div
                          key={alternative.id}
                          className={[
                            "quiz-print-alternative",
                            isStudentResult &&
                            isSelected
                              ? "selected"
                              : "",
                            showsCorrectAnswers &&
                            isCorrect
                              ? "correct"
                              : "",
                            isStudentResult &&
                            isSelected &&
                            !isCorrect
                              ? "incorrect"
                              : "",
                          ]
                            .filter(Boolean)
                            .join(" ")}
                        >
                          <span className="quiz-print-alternative-letter">
                            {alternativeLetter})
                          </span>

                          <span>
                            {alternative.text}
                          </span>

                          {isStudentResult && isSelected && isCorrect && (
                            <strong className="quiz-print-result-label">
                              Sua resposta — correta
                            </strong>
                          )}

                          {isStudentResult && isSelected && !isCorrect && (
                            <strong className="quiz-print-result-label">
                              Sua resposta
                            </strong>
                          )}

                          {showsCorrectAnswers && isCorrect && !isSelected && (
                            <strong className="quiz-print-result-label">
                              Correta
                            </strong>
                          )}
                        </div>
                      );
                    },
                  )}
                </div>

                {isStudentResult && (
                  <div
                    className={[
                      "quiz-print-correction",
                      correction?.is_correct
                        ? "correct"
                        : "incorrect",
                    ].join(" ")}
                  >
                    <p>
                      <strong>Resultado:</strong>{" "}
                      {correction?.is_correct
                        ? "Correta"
                        : "Incorreta"}
                    </p>

                    <p>
                      <strong>Sua resposta:</strong>{" "}
                      {getAlternativeLetter(
                        question,
                        selectedAlternativeId,
                      )}
                    </p>

                    <p>
                      <strong>Resposta correta:</strong>{" "}
                      {getAlternativeLetter(
                        question,
                        correctAlternative?.id,
                      )}
                    </p>
                  </div>
                )}

                {(isDetailedAnswerKey ||
                  isFullAnswerKey) && (
                  <div className="quiz-print-correction correct">
                    <p>
                      <strong>Resposta correta:</strong>{" "}
                      {getCorrectAlternativeLetter(
                        question,
                      )}
                      {correctAlternative
                        ? ` — ${correctAlternative.text}`
                        : ""}
                    </p>
                  </div>
                )}

                {showsExplanations &&
                  question.explanation && (
                    <section className="quiz-print-explanation">
                      <h2>Explicação</h2>

                      <p>
                        {question.explanation}
                      </p>
                    </section>
                  )}
              </article>
            );
          })}
        </main>
      )}

      {(showsAnswerKeyAtEnd ||
        isSummaryAnswerKey) && (
        <section
          className={[
            "quiz-print-answer-key",
            showsAnswerKeyAtEnd
              ? "new-page"
              : "",
          ]
            .filter(Boolean)
            .join(" ")}
        >
          <header className="quiz-print-answer-key-header">
            <p className="quiz-print-brand">
              Questorage
            </p>

            <h1>Gabarito</h1>

            <p>{title}</p>
          </header>

          <div className="quiz-print-answer-key-grid">
            {questions.map(
              (question, questionIndex) => (
                <div
                  key={question.id}
                  className="quiz-print-answer-key-item"
                >
                  <strong>
                    {questionIndex + 1}
                  </strong>

                  <span>
                    {getCorrectAlternativeLetter(
                      question,
                    )}
                  </span>
                </div>
              ),
            )}
          </div>
        </section>
      )}
    </div>
  );
}