import random
from uuid import UUID

from fastapi import HTTPException
from sqlalchemy.orm import Session, joinedload, selectinload

from app.enums.quiz_source import QuizQuestionSource
from app.enums.user_role import UserRole
from app.models.question import Question
from app.models.quiz import Quiz, QuizQuestion
from app.models.user import User
from app.schemas.quiz import QuizGenerateRequest, QuizSaveRequest, QuizSubmitRequest, QuizUpdateRequest


def question_to_detailed_dict(question: Question):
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


def apply_question_access_filter(query, current_user: User, source: QuizQuestionSource):
    if current_user.role == UserRole.STUDENT:
        return query.filter(Question.is_public == True)

    if current_user.role == UserRole.TEACHER:
        if source == QuizQuestionSource.MY_PRIVATE:
            return query.filter(
                Question.author_id == current_user.id,
                Question.is_public == False,
            )

        if source == QuizQuestionSource.MINE:
            return query.filter(Question.author_id == current_user.id)

        if source == QuizQuestionSource.ALL:
            return query.filter(
                (Question.is_public == True) | (Question.author_id == current_user.id)
            )

    raise HTTPException(status_code=400, detail="Invalid question source")


def generate_quiz(db: Session, data: QuizGenerateRequest, current_user: User):
    query = (
        db.query(Question)
        .options(
            joinedload(Question.author),
            selectinload(Question.alternatives),
        )
    )

    query = apply_question_access_filter(query, current_user, data.source)

    if data.discipline is not None:
        query = query.filter(Question.discipline == data.discipline)

    if data.education_level is not None:
        query = query.filter(Question.education_level == data.education_level)

    if data.school_year is not None:
        query = query.filter(Question.school_year == data.school_year)
    
    if data.exclude_question_ids:
        query = query.filter(~Question.id.in_(data.exclude_question_ids))

    questions = query.all()

    if len(questions) < data.question_count:
        raise HTTPException(
            status_code=400,
            detail="Not enough questions for selected filters",
        )

    selected_questions = random.sample(questions, data.question_count)

    return [question_to_detailed_dict(question) for question in selected_questions]


def create_saved_quiz(db: Session, data: QuizSaveRequest, current_user: User):
    if current_user.role != UserRole.TEACHER:
        raise HTTPException(status_code=403, detail="Only teachers can save quizzes")

    unique_question_ids = list(dict.fromkeys(data.question_ids))

    if len(unique_question_ids) != len(data.question_ids):
        raise HTTPException(status_code=400, detail="Question list cannot contain duplicates")

    questions = (
        db.query(Question)
        .options(
            joinedload(Question.author),
            selectinload(Question.alternatives),
        )
        .filter(
            Question.id.in_(unique_question_ids),
            (Question.is_public == True) | (Question.author_id == current_user.id),
        )
        .all()
    )

    questions_by_id = {question.id: question for question in questions}

    if len(questions_by_id) != len(unique_question_ids):
        raise HTTPException(status_code=404, detail="One or more questions were not found")

    quiz = Quiz(
        author_id=current_user.id,
        title=data.title,
        description=data.description,
        discipline=data.discipline,
        education_level=data.education_level,
        school_year=data.school_year,
    )

    db.add(quiz)
    db.flush()

    for position, question_id in enumerate(unique_question_ids):
        db.add(
            QuizQuestion(
                quiz_id=quiz.id,
                question_id=question_id,
                position=position,
            )
        )

    db.commit()

    return get_saved_quiz(db, quiz.id, current_user)


def list_saved_quizzes(db: Session, current_user: User):
    if current_user.role != UserRole.TEACHER:
        raise HTTPException(status_code=403, detail="Only teachers can access saved quizzes")

    quizzes = (
        db.query(Quiz)
        .options(selectinload(Quiz.quiz_questions))
        .filter(Quiz.author_id == current_user.id)
        .order_by(Quiz.created_at.desc())
        .all()
    )

    return [
        {
            "id": quiz.id,
            "author_id": quiz.author_id,
            "title": quiz.title,
            "description": quiz.description,
            "discipline": quiz.discipline,
            "education_level": quiz.education_level,
            "school_year": quiz.school_year,
            "question_count": len(quiz.quiz_questions),
            "created_at": quiz.created_at,
            "updated_at": quiz.updated_at,
        }
        for quiz in quizzes
    ]


def get_saved_quiz(db: Session, quiz_id: UUID, current_user: User):
    if current_user.role != UserRole.TEACHER:
        raise HTTPException(status_code=403, detail="Only teachers can access saved quizzes")

    quiz = (
        db.query(Quiz)
        .options(
            selectinload(Quiz.quiz_questions)
            .joinedload(QuizQuestion.question)
            .joinedload(Question.author),
            selectinload(Quiz.quiz_questions)
            .joinedload(QuizQuestion.question)
            .selectinload(Question.alternatives),
        )
        .filter(Quiz.id == quiz_id)
        .first()
    )

    if quiz is None or quiz.author_id != current_user.id:
        raise HTTPException(status_code=404, detail="Quiz not found")

    ordered_quiz_questions = sorted(
        quiz.quiz_questions,
        key=lambda item: item.position,
    )

    return {
        "id": quiz.id,
        "author_id": quiz.author_id,
        "title": quiz.title,
        "description": quiz.description,
        "discipline": quiz.discipline,
        "education_level": quiz.education_level,
        "school_year": quiz.school_year,
        "created_at": quiz.created_at,
        "updated_at": quiz.updated_at,
        "questions": [
            question_to_detailed_dict(quiz_question.question)
            for quiz_question in ordered_quiz_questions
        ],
    }


def delete_saved_quiz(db: Session, quiz_id: UUID, current_user: User):
    if current_user.role != UserRole.TEACHER:
        raise HTTPException(status_code=403, detail="Only teachers can delete saved quizzes")

    quiz = db.query(Quiz).filter(Quiz.id == quiz_id).first()

    if quiz is None or quiz.author_id != current_user.id:
        raise HTTPException(status_code=404, detail="Quiz not found")

    db.delete(quiz)
    db.commit()


def submit_generated_quiz(db: Session, data: QuizSubmitRequest, current_user: User):
    if current_user.role != UserRole.STUDENT:
        raise HTTPException(status_code=403, detail="Only students can submit quiz answers")

    unique_question_ids = list(dict.fromkeys(data.question_ids))

    if len(unique_question_ids) != len(data.question_ids):
        raise HTTPException(status_code=400, detail="Question list cannot contain duplicates")

    answer_by_question_id = {}

    for answer in data.answers:
        if answer.question_id in answer_by_question_id:
            raise HTTPException(status_code=400, detail="Duplicate answer for question")

        answer_by_question_id[answer.question_id] = answer.alternative_id

    questions = (
        db.query(Question)
        .options(
            joinedload(Question.author),
            selectinload(Question.alternatives),
        )
        .filter(
            Question.id.in_(unique_question_ids),
            Question.is_public == True,
        )
        .all()
    )

    questions_by_id = {question.id: question for question in questions}

    if len(questions_by_id) != len(unique_question_ids):
        raise HTTPException(status_code=404, detail="One or more questions were not found")

    ordered_questions = [questions_by_id[question_id] for question_id in unique_question_ids]

    corrections = []
    correct_answers = 0

    for question in ordered_questions:
        correct_alternative = next(
            alternative for alternative in question.alternatives if alternative.is_correct
        )

        selected_alternative_id = answer_by_question_id.get(question.id)
        is_correct = selected_alternative_id == correct_alternative.id

        if is_correct:
            correct_answers += 1

        corrections.append(
            {
                "question_id": question.id,
                "selected_alternative_id": selected_alternative_id,
                "correct_alternative_id": correct_alternative.id,
                "is_correct": is_correct,
            }
        )

    return {
        "questions": [question_to_detailed_dict(question) for question in ordered_questions],
        "corrections": corrections,
        "total_questions": len(ordered_questions),
        "correct_answers": correct_answers,
    }

def update_saved_quiz(
    db: Session,
    quiz_id: UUID,
    data: QuizUpdateRequest,
    current_user: User,
):
    if current_user.role != UserRole.TEACHER:
        raise HTTPException(status_code=403, detail="Only teachers can edit saved quizzes")

    quiz = (
        db.query(Quiz)
        .options(selectinload(Quiz.quiz_questions))
        .filter(Quiz.id == quiz_id)
        .first()
    )

    if quiz is None or quiz.author_id != current_user.id:
        raise HTTPException(status_code=404, detail="Quiz not found")

    unique_question_ids = list(dict.fromkeys(data.question_ids))

    if len(unique_question_ids) != len(data.question_ids):
        raise HTTPException(status_code=400, detail="Question list cannot contain duplicates")

    questions = (
        db.query(Question)
        .filter(
            Question.id.in_(unique_question_ids),
            (Question.is_public == True) | (Question.author_id == current_user.id),
        )
        .all()
    )

    questions_by_id = {question.id: question for question in questions}

    if len(questions_by_id) != len(unique_question_ids):
        raise HTTPException(status_code=404, detail="One or more questions were not found")

    quiz.title = data.title
    quiz.description = data.description
    quiz.discipline = data.discipline
    quiz.education_level = data.education_level
    quiz.school_year = data.school_year

    for quiz_question in list(quiz.quiz_questions):
        db.delete(quiz_question)

    db.flush()

    for position, question_id in enumerate(unique_question_ids):
        db.add(
            QuizQuestion(
                quiz_id=quiz.id,
                question_id=question_id,
                position=position,
            )
        )

    db.commit()

    return get_saved_quiz(db, quiz.id, current_user)