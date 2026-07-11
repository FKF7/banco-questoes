from uuid import UUID
from datetime import datetime

from pydantic import BaseModel, Field, model_validator

from app.enums.discipline import Discipline
from app.enums.education_level import EducationLevel, is_valid_school_year_for_level


class AlternativeCreate(BaseModel):
    text: str = Field(min_length=1)
    is_correct: bool = False
    image_url: str | None = None


class AlternativeResponse(BaseModel):
    id: UUID
    text: str
    is_correct: bool
    position: int
    image_url: str | None

    model_config = {"from_attributes": True}


class QuestionCreate(BaseModel):
    statement: str = Field(min_length=1)
    explanation: str | None = None

    difficulty: int = Field(ge=1, le=5)
    education_level: EducationLevel
    school_year: int = Field(ge=1, le=12)
    discipline: Discipline
    content: str = Field(min_length=1, max_length=150)

    is_public: bool = False
    statement_image_url: str | None = None

    alternatives: list[AlternativeCreate] = Field(min_length=2, max_length=5)

    @model_validator(mode="after")
    def validate_correct_alternative(self):
        correct_count = sum(1 for alternative in self.alternatives if alternative.is_correct)

        if correct_count != 1:
            raise ValueError("Question must have exactly one correct alternative")

        return self

    @model_validator(mode="after")
    def validate_school_year(self):
        if not is_valid_school_year_for_level(self.education_level, self.school_year):
            raise ValueError("School year is not valid for selected education level")

        return self
    

class QuestionListResponse(BaseModel):
    id: UUID
    author_id: UUID

    statement: str
    difficulty: int
    school_year: int
    education_level: EducationLevel
    discipline: Discipline
    content: str
    is_public: bool

    model_config = {"from_attributes": True}

class QuestionDetailedResponse(BaseModel):
    id: UUID
    author_id: UUID
    author_name: str

    statement: str
    explanation: str | None

    difficulty: int
    education_level: EducationLevel
    school_year: int
    discipline: Discipline
    content: str

    is_public: bool
    statement_image_url: str | None

    created_at: datetime
    updated_at: datetime

    alternatives: list[AlternativeResponse]

    model_config = {"from_attributes": True}

class QuestionUpdate(BaseModel):
    statement: str = Field(min_length=1)
    explanation: str | None = None

    difficulty: int = Field(ge=1, le=5)
    education_level: EducationLevel
    school_year: int = Field(ge=1, le=12)
    discipline: Discipline
    content: str = Field(min_length=1, max_length=150)

    is_public: bool = False
    statement_image_url: str | None = None

    alternatives: list[AlternativeCreate] = Field(min_length=2, max_length=5)

    @model_validator(mode="after")
    def validate_correct_alternative(self):
        correct_count = sum(1 for alternative in self.alternatives if alternative.is_correct)

        if correct_count != 1:
            raise ValueError("Question must have exactly one correct alternative")

        return self

    @model_validator(mode="after")
    def validate_school_year(self):
        if not is_valid_school_year_for_level(self.education_level, self.school_year):
            raise ValueError("School year is not valid for selected education level")

        return self