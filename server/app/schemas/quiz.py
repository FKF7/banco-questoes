from uuid import UUID
from datetime import datetime

from pydantic import BaseModel, Field, model_validator

from app.enums.discipline import Discipline
from app.enums.education_level import EducationLevel, is_valid_school_year_for_level
from app.enums.quiz_source import QuizQuestionSource
from app.schemas.question import QuestionDetailedResponse


class QuizGenerateRequest(BaseModel):
    question_count: int = Field(ge=1, le=30)

    discipline: Discipline | None = None
    education_level: EducationLevel | None = None
    school_year: int | None = None

    source: QuizQuestionSource = QuizQuestionSource.ALL
    exclude_question_ids: list[UUID] = []

    @model_validator(mode="after")
    def validate_school_year_filter(self):
        if self.school_year is not None and self.education_level is None:
            raise ValueError("education_level is required when school_year is provided")

        if self.school_year is not None and self.education_level is not None:
            if not is_valid_school_year_for_level(self.education_level, self.school_year):
                raise ValueError("School year is not valid for selected education level")

        return self


class GeneratedQuizResponse(BaseModel):
    questions: list[QuestionDetailedResponse]


class QuizSaveRequest(BaseModel):
    title: str = Field(min_length=1, max_length=150)
    description: str | None = None

    discipline: Discipline
    education_level: EducationLevel
    school_year: int

    question_ids: list[UUID] = Field(min_length=1, max_length=50)

    @model_validator(mode="after")
    def validate_school_year(self):
        if not is_valid_school_year_for_level(self.education_level, self.school_year):
            raise ValueError("School year is not valid for selected education level")

        return self


class QuizListResponse(BaseModel):
    id: UUID
    author_id: UUID

    title: str
    description: str | None

    discipline: Discipline
    education_level: EducationLevel
    school_year: int

    question_count: int

    created_at: datetime
    updated_at: datetime


class QuizDetailedResponse(BaseModel):
    id: UUID
    author_id: UUID

    title: str
    description: str | None

    discipline: Discipline
    education_level: EducationLevel
    school_year: int

    created_at: datetime
    updated_at: datetime

    questions: list[QuestionDetailedResponse]


class QuizAnswerSubmit(BaseModel):
    question_id: UUID
    alternative_id: UUID | None = None


class QuizSubmitRequest(BaseModel):
    question_ids: list[UUID] = Field(min_length=1, max_length=50)
    answers: list[QuizAnswerSubmit]


class QuizQuestionCorrection(BaseModel):
    question_id: UUID
    selected_alternative_id: UUID | None
    correct_alternative_id: UUID
    is_correct: bool


class QuizSubmitResponse(BaseModel):
    questions: list[QuestionDetailedResponse]
    corrections: list[QuizQuestionCorrection]
    total_questions: int
    correct_answers: int

class QuizUpdateRequest(BaseModel):
    title: str = Field(min_length=1, max_length=150)
    description: str | None = None

    discipline: Discipline
    education_level: EducationLevel
    school_year: int

    question_ids: list[UUID] = Field(min_length=1, max_length=50)

    @model_validator(mode="after")
    def validate_school_year(self):
        if not is_valid_school_year_for_level(self.education_level, self.school_year):
            raise ValueError("School year is not valid for selected education level")

        return self