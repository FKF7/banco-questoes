import { createBrowserRouter, Navigate } from "react-router-dom";
import { AppLayout } from "../layouts/AppLayout";
import { LoginPage } from "../pages/login/LoginPage";
import StudentDashboard from "../pages/dashboard/StudentDashboard";
import TeacherDashboard from "../pages/dashboard/TeacherDashboard";
import RegisterPage from "../pages/register/RegisterPage";
import { RequireAuth } from "../features/auth/RequireAuth";
import { useAuth } from "../features/auth/AuthContext";
import { USER_ROLE } from "../features/auth/types";
import QuestionCreatePage from "../pages/questions/create/QuestionCreatePage";
import QuestionDetailPage from "../pages/questions/detail/QuestionDetailPage";
import TeacherQuizzesPage from "../pages/quizzes/teacher/TeacherQuizzesPage";
import QuizDraftPage from "../pages/quizzes/draft/QuizDraftPage";
import QuizViewPage from "../pages/quizzes/view/QuizViewPage";
import QuizEditPage from "../pages/quizzes/edit/QuizEditPage";
import QuizAnswerPage from "../pages/quizzes/answer/QuizAnswerPage";
import QuestionEditPage from "../pages/questions/edit/QuestionEditPage";

function DashboardRedirect() {
  const { user } = useAuth();

  if (!user) return <Navigate to="/login" replace />;
  if (user.role === USER_ROLE.TEACHER) return <Navigate to="/teacher" replace />;

  return <Navigate to="/student" replace />;
}

export const router = createBrowserRouter([
  {
    element: <AppLayout />,
    children: [
      {
        path: "/login",
        element: <LoginPage />,
      },
      {
        path: "/register",
        element: <RegisterPage />,
      },
      {
        path: "/",
        element: (
          <RequireAuth>
            <DashboardRedirect />
          </RequireAuth>
        ),
      },
      {
        path: "/student",
        element: (
          <RequireAuth>
            <StudentDashboard />
          </RequireAuth>
        ),
      },
      {
        path: "/teacher",
        element: (
          <RequireAuth>
            <TeacherDashboard />
          </RequireAuth>
        ),
      },
      {
        path: "/questions/new",
        element: (
          <RequireAuth>
            <QuestionCreatePage />
          </RequireAuth>
        ),
      },
      {
        path: "/questions/:questionId",
        element: (
          <RequireAuth>
            <QuestionDetailPage />
          </RequireAuth>
        ),
      },
      {
        path: "/teacher/quizzes",
        element: (
          <RequireAuth>
            <TeacherQuizzesPage />
          </RequireAuth>
        ),
      },
      {
        path: "/quizzes/draft",
        element: (
          <RequireAuth>
            <QuizDraftPage />
          </RequireAuth>
        ),
      },
      {
        path: "/quizzes/:quizId",
        element: (
          <RequireAuth>
            <QuizViewPage />
          </RequireAuth>
        ),
      },
      {
        path: "/quizzes/:quizId/edit",
        element: (
          <RequireAuth>
            <QuizEditPage />
          </RequireAuth>
        ),
      },
      {
        path: "/quizzes/preview",
        element: (
          <RequireAuth>
            <QuizViewPage />
          </RequireAuth>
        ),
      },
      {
        path: "/quizzes/answer",
        element: (
          <RequireAuth>
            <QuizAnswerPage />
          </RequireAuth>
        ),
      },
      {
        path: "/questions/:questionId/edit",
        element: (
          <RequireAuth>
            <QuestionEditPage />
          </RequireAuth>
        ),
      }
    ],
  },
]);