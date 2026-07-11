import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { useAuth } from "../../features/auth/AuthContext";
import { USER_ROLE } from "../../features/auth/types";
import "./LoginPage.css";

export function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  return (
    <section className="login-page">
      <div className="login-card">
        <p className="login-eyebrow">Bem-vindo ao</p>
        <h1>Questorage</h1>

        <p className="login-description">
          Organize bancos de questões, crie questionários e acompanhe o desempenho dos alunos.
        </p>

        <form
          className="login-form"
          onSubmit={async (event) => {
            event.preventDefault();
            setError("");
            setIsSubmitting(true);

            try {
              const user = await login(email, password);

              if (user.role === USER_ROLE.TEACHER) {
                navigate("/teacher");
              } else {
                navigate("/student");
              }
            } catch (err) {
              setError(err instanceof Error ? err.message : "Erro ao fazer login");
            } finally {
              setIsSubmitting(false);
            }
          }}
        >
          <label>
            E-mail
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="seu@email.com"
              required
            />
          </label>

          <label>
            Senha
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="••••••••"
              required
            />
          </label>

          {error && <p className="login-error">{error}</p>}

          <button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Entrando..." : "Entrar"}
          </button>
        </form>

        <p className="login-register-text">
          Não possui cadastro? <Link to="/register">Registre-se aqui</Link>
        </p>
      </div>
    </section>
  );
}