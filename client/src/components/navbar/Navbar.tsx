import { Link } from "react-router-dom";
import { useAuth } from "../../features/auth/AuthContext";
import { USER_ROLE } from "../../features/auth/types";
import "./Navbar.css";

export function Navbar() {
  const { user, logout } = useAuth();

  return (
    <header className="navbar">
      <div className="navbar-left">
        <Link to="/" className="navbar-logo">
          Questorage
        </Link>

        <nav className="navbar-main-links">
          {user?.role === USER_ROLE.TEACHER && (
            <>
              <Link to="/teacher">Questões</Link>
              <Link to="/teacher/quizzes">Questionários</Link>
            </>
          )}
        </nav>
      </div>

      <nav className="navbar-actions">
        {!user && (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register">Registro</Link>
          </>
        )}

        {user && (
          <button type="button" onClick={logout}>
            Sair
          </button>
        )}
      </nav>
    </header>
  );
}