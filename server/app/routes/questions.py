from uuid import UUID

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.auth.dependencies import get_current_user, require_teacher
from app.database import get_db
from app.models.user import User
from app.schemas.question import QuestionCreate, QuestionListResponse, QuestionDetailedResponse, QuestionUpdate
from app.services.question_service import create_question, delete_question, get_detailed_question, list_accessible_questions, update_question

router = APIRouter(
    prefix="/questions",
    tags=["Questions"],
)


@router.post("", response_model=QuestionListResponse, status_code=201)
def create(
    data: QuestionCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_teacher),
):
    return create_question(db, data, current_user)


@router.get("", response_model=list[QuestionListResponse])
def list_all(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return list_accessible_questions(db, current_user)


@router.get("/{question_id}", response_model=QuestionDetailedResponse)
def get_by_id(
    question_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return get_detailed_question(db, question_id, current_user)


@router.delete("/{question_id}", status_code=204)
def delete_by_id(
    question_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_teacher),
):
    delete_question(db, question_id, current_user)

@router.put("/{question_id}", response_model=QuestionDetailedResponse)
def update_by_id(
    question_id: UUID,
    data: QuestionUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_teacher),
):
    return update_question(db, question_id, data, current_user)