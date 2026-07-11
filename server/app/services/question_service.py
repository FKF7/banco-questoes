from uuid import UUID

from fastapi import HTTPException
from sqlalchemy.orm import Session, selectinload, joinedload

from app.models.question import Question, Alternative
from app.models.user import User
from app.schemas.question import QuestionCreate, QuestionUpdate


def create_question(db: Session, data: QuestionCreate, current_user: User) -> Question:
    question = Question(
        author_id=current_user.id,
        statement=data.statement,
        explanation=data.explanation,
        difficulty=data.difficulty,
        education_level=data.education_level,
        school_year=data.school_year,
        discipline=data.discipline,
        content=data.content,
        is_public=data.is_public,
        statement_image_url=data.statement_image_url,
    )

    db.add(question)
    db.flush()

    for index, alternative_data in enumerate(data.alternatives):
        alternative = Alternative(
            question_id=question.id,
            text=alternative_data.text,
            is_correct=alternative_data.is_correct,
            image_url=alternative_data.image_url,
            position=index,
        )

        db.add(alternative)

    db.commit()

    return get_accessible_question(db, question.id, current_user)


def list_accessible_questions(db: Session, current_user: User):
    questions = (
        db.query(Question)
        .options(joinedload(Question.author))
        .filter(
            (Question.is_public == True) | (Question.author_id == current_user.id)
        )
        .order_by(Question.created_at.desc())
        .all()
    )

    return [
        {
            "id": question.id,
            "author_id": question.author_id,
            "author_name": question.author.name,
            "statement": question.statement,
            "difficulty": question.difficulty,
            "school_year": question.school_year,
            "education_level": question.education_level,
            "discipline": question.discipline,
            "content": question.content,
            "is_public": question.is_public,
        }
        for question in questions
    ]

# deletable?
def get_accessible_question(db: Session, question_id: UUID, current_user: User) -> Question:
    question = (
        db.query(Question)
        .options(selectinload(Question.alternatives))
        .filter(Question.id == question_id)
        .first()
    )

    if question is None:
        raise HTTPException(status_code=404, detail="Question not found")

    if not question.is_public and question.author_id != current_user.id:
        raise HTTPException(status_code=404, detail="Question not found")

    return question

def get_detailed_question(db: Session, question_id: UUID, current_user: User):
    question = (
        db.query(Question)
        .options(
            selectinload(Question.alternatives),
            joinedload(Question.author),
        )
        .filter(Question.id == question_id)
        .first()
    )

    if question is None:
        raise HTTPException(status_code=404, detail="Question not found")

    if not question.is_public and question.author_id != current_user.id:
        raise HTTPException(status_code=404, detail="Question not found")

    return {
        "id": question.id,
        "author_id": question.author_id,
        "author_name": question.author.name,
        "statement": question.statement,
        "explanation": question.explanation,
        "difficulty": question.difficulty,
        "education_level": question.education_level,
        "school_year": question.school_year,
        "discipline": question.discipline,
        "content": question.content,
        "is_public": question.is_public,
        "statement_image_url": question.statement_image_url,
        "created_at": question.created_at,
        "updated_at": question.updated_at,
        "alternatives": question.alternatives,
    }


def delete_question(db: Session, question_id: UUID, current_user: User):
    question = db.query(Question).filter(Question.id == question_id).first()

    if question is None:
        raise HTTPException(status_code=404, detail="Question not found")

    if question.author_id != current_user.id:
        raise HTTPException(status_code=404, detail="Question not found")

    db.delete(question)
    db.commit()

def update_question(
    db: Session,
    question_id: UUID,
    data: QuestionUpdate,
    current_user: User,
):
    question = (
        db.query(Question)
        .options(selectinload(Question.alternatives))
        .filter(Question.id == question_id)
        .first()
    )

    if question is None or question.author_id != current_user.id:
        raise HTTPException(status_code=404, detail="Question not found")

    question.statement = data.statement
    question.explanation = data.explanation
    question.difficulty = data.difficulty
    question.education_level = data.education_level
    question.school_year = data.school_year
    question.discipline = data.discipline
    question.content = data.content
    question.is_public = data.is_public
    question.statement_image_url = data.statement_image_url

    for alternative in list(question.alternatives):
        db.delete(alternative)

    db.flush()

    for index, alternative_data in enumerate(data.alternatives):
        db.add(
            Alternative(
                question_id=question.id,
                text=alternative_data.text,
                is_correct=alternative_data.is_correct,
                image_url=alternative_data.image_url,
                position=index,
            )
        )

    db.commit()

    return get_detailed_question(db, question.id, current_user)