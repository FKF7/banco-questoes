import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiFetch } from "../../shared/api/client";
import { BackButton } from "../../components/back-button/BackButton";
import { USER_ROLE, type UserRole } from "../../features/auth/types";
import "./RegisterPage.css";

import {
  EDUCATION_LEVEL_OPTIONS,
  SCHOOL_YEARS_BY_EDUCATION_LEVEL,
  getDefaultSchoolYear,
  EducationLevel,
  DISCIPLINE_OPTIONS,
} from "../../types";

type Discipline = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

export default function RegisterPage() {
  const navigate = useNavigate();

  const [role, setRole] = useState<UserRole>(USER_ROLE.STUDENT);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [password, setPassword] = useState("");

  const [studentEducationLevel, setStudentEducationLevel] = useState<EducationLevel>(EducationLevel.HIGH_SCHOOL);
  const [schoolYear, setSchoolYear] = useState(getDefaultSchoolYear(EducationLevel.HIGH_SCHOOL));

  const [institution, setInstitution] = useState("");
  const [teacherEducationLevel, setTeacherEducationLevel] = useState<EducationLevel>(EducationLevel.HIGH_SCHOOL);
  const [disciplines, setDisciplines] = useState<Discipline[]>([]);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  function toggleDiscipline(discipline: Discipline) {
    setDisciplines((current) =>
      current.includes(discipline)
        ? current.filter((item) => item !== discipline)
        : [...current, discipline],
    );
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");
    setSuccess("");
    setIsSubmitting(true);

    const payload =
      role === USER_ROLE.STUDENT
        ? {
            name,
            email,
            password,
            birth_date: birthDate,
            role,
            student_profile: {
              education_level: studentEducationLevel,
              school_year: schoolYear,
            },
          }
        : {
            name,
            email,
            password,
            birth_date: birthDate,
            role,
            teacher_profile: {
              institution,
              education_level: teacherEducationLevel,
              disciplines,
            },
          };

    try {
      await apiFetch("/users", {
        method: "POST",
        body: JSON.stringify(payload),
      });

      setSuccess("Cadastro realizado com sucesso. Redirecionando para o login...");

      setTimeout(() => {
        navigate("/login");
      }, 900);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao realizar cadastro");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className="register-page">
      <div className="register-card">
        <div className="register-header">
          <BackButton to="/login" title="Voltar para Login" />

          <div>
            <p className="register-eyebrow">Crie sua conta</p>
            <h1>Criar Conta</h1>
          </div>
        </div>

        <form className="register-form" onSubmit={handleSubmit}>
          <section className="register-section">
            <h2>Dados básicos</h2>

            <div className="register-grid">
              <label>
                Nome Completo
                <input
                  type="text"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Seu nome"
                  required
                />
              </label>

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
                Data de nascimento
                <input
                  type="date"
                  value={birthDate}
                  onChange={(event) => setBirthDate(event.target.value)}
                  required
                />
              </label>

              <label>
                Senha
                <input
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Mínimo 6 caracteres"
                  minLength={6}
                  maxLength={72}
                  required
                />
              </label>
            </div>
          </section>

          <section className="register-section">
            <h2>Tipo de conta</h2>

            <div className="register-role-switch" aria-label="Tipo de conta">
              <button
                type="button"
                className={role === USER_ROLE.STUDENT ? "active" : ""}
                onClick={() => setRole(USER_ROLE.STUDENT)}
              >
                Aluno
              </button>

              <button
                type="button"
                className={role === USER_ROLE.TEACHER ? "active" : ""}
                onClick={() => setRole(USER_ROLE.TEACHER)}
              >
                Professor
              </button>
            </div>
          </section>

          <section className="register-section">
            <h2>
              {role === USER_ROLE.STUDENT
                ? "Dados de aluno"
                : "Dados de professor"}
            </h2>

            {role === USER_ROLE.STUDENT && (
              <div className="register-grid">
                <label>
                  Nível de ensino
                  <select
                    value={studentEducationLevel}
                    onChange={(event) => {
                      const value = Number(event.target.value) as EducationLevel;
                      setStudentEducationLevel(value);
                      setSchoolYear(getDefaultSchoolYear(value));
                    }}
                    required
                  >
                    {EDUCATION_LEVEL_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  Ano/Série
                  <select
                    value={schoolYear}
                    onChange={(event) => setSchoolYear(Number(event.target.value))}
                    required
                  >
                    {SCHOOL_YEARS_BY_EDUCATION_LEVEL[studentEducationLevel].map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            )}

            {role === USER_ROLE.TEACHER && (
              <>
                <div className="register-grid">
                  <label>
                    Instituição
                    <input
                      type="text"
                      value={institution}
                      onChange={(event) => setInstitution(event.target.value)}
                      placeholder="Ex: Escola Exemplo"
                      required
                    />
                  </label>

                  <label>
                    Nível de ensino principal
                    <select
                      value={teacherEducationLevel}
                      onChange={(event) =>
                        setTeacherEducationLevel(Number(event.target.value) as EducationLevel)
                      }
                      required
                    >
                      {EDUCATION_LEVEL_OPTIONS.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                <fieldset className="discipline-fieldset">
                  <legend>Disciplinas</legend>

                  <div className="discipline-list">
                    {DISCIPLINE_OPTIONS.map((discipline) => (
                      <label key={discipline.value} className="discipline-option">
                        <input
                          type="checkbox"
                          checked={disciplines.includes(discipline.value)}
                          onChange={() => toggleDiscipline(discipline.value)}
                        />

                        <span>{discipline.label}</span>
                      </label>
                    ))}
                  </div>
                </fieldset>
              </>
            )}
          </section>

          {error && <p className="register-error">{error}</p>}
          {success && <p className="register-success">{success}</p>}

          <button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Registrando..." : "Registrar"}
          </button>
        </form>
      </div>
    </section>
  );
}