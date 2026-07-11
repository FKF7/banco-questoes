import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { QuizGeneratorDialog } from "../../components/quiz-generator-dialog/QuizGeneratorDialog";
import "./Dashboard.css";

export default function StudentDashboard() {
  const navigate = useNavigate();
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  return (
    <section className="dashboard">
      <div className="dashboard-header">
        <div>
          <p className="dashboard-eyebrow">Painel do aluno</p>
          <h1>Gerar questionário</h1>
          <p className="dashboard-description">
            Gere um questionário com questões públicas e resolva online.
          </p>
        </div>

        <div className="dashboard-actions">
          <button type="button" onClick={() => setIsDialogOpen(true)}>
            Gerar questionário
          </button>
        </div>
      </div>

      <div className="question-list">
        <article className="question-card">
          <h2>Como funciona?</h2>

          <p className="question-statement">
            Escolha os filtros desejados, gere um questionário e depois selecione
            “Responder agora” para resolver as questões online.
          </p>
        </article>
      </div>

      {isDialogOpen && (
        <QuizGeneratorDialog
          create={true}
          showSourceSelect={false}
          onClose={() => setIsDialogOpen(false)}
          onGenerated={(questions) => {
            navigate("/quizzes/preview", {
              state: {
                title: "Questionário gerado",
                description: null,
                questions,
              },
            });
          }}
        />
      )}
    </section>
  );
}