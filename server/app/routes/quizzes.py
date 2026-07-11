from uuid import UUID

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.auth.dependencies import get_current_user, require_teacher
from app.database import get_db
from app.models.user import User
from app.schemas.quiz import GeneratedQuizResponse, QuizDetailedResponse, QuizGenerateRequest, QuizListResponse, QuizSaveRequest, QuizSubmitRequest, QuizSubmitResponse
from app.services.quiz_service import create_saved_quiz, delete_saved_quiz, generate_quiz, get_saved_quiz, list_saved_quizzes, submit_generated_quiz
from app.schemas.quiz import QuizUpdateRequest
from app.services.quiz_service import update_saved_quiz

router = APIRouter(
    prefix="/quizzes",
    tags=["Quizzes"],
)


@router.post("/generate", response_model=GeneratedQuizResponse)
def generate(
    data: QuizGenerateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    questions = generate_quiz(db, data, current_user)
    return {"questions": questions}


@router.post("", response_model=QuizDetailedResponse, status_code=201)
def save_quiz(
    data: QuizSaveRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_teacher),
):
    return create_saved_quiz(db, data, current_user)


@router.get("", response_model=list[QuizListResponse])
def list_quizzes(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_teacher),
):
    return list_saved_quizzes(db, current_user)


@router.get("/{quiz_id}", response_model=QuizDetailedResponse)
def get_quiz(
    quiz_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_teacher),
):
    return get_saved_quiz(db, quiz_id, current_user)


@router.delete("/{quiz_id}", status_code=204)
def delete_quiz(
    quiz_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_teacher),
):
    delete_saved_quiz(db, quiz_id, current_user)

@router.post("/submit", response_model=QuizSubmitResponse)
def submit_quiz(
    data: QuizSubmitRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return submit_generated_quiz(db, data, current_user)

@router.put("/{quiz_id}", response_model=QuizDetailedResponse)
def update_quiz(
    quiz_id: UUID,
    data: QuizUpdateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_teacher),
):
    return update_saved_quiz(db, quiz_id, data, current_user)