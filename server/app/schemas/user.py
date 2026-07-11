from datetime import date
from uuid import UUID

from pydantic import BaseModel, EmailStr, model_validator

from app.models.user import UserRole
from app.enums.discipline import Discipline
from app.enums.education_level import EducationLevel


class StudentProfileCreate(BaseModel):
    education_level: EducationLevel
    school_year: int


class TeacherProfileCreate(BaseModel):
    institution: str
    education_level: EducationLevel
    disciplines: list[Discipline]


class UserCreate(BaseModel):
    name: str
    email: EmailStr
    password: str
    birth_date: date
    role: UserRole

    student_profile: StudentProfileCreate | None = None
    teacher_profile: TeacherProfileCreate | None = None

    @model_validator(mode="after")
    def validate_profile(self):
        if self.role == UserRole.STUDENT:
            if self.student_profile is None:
                raise ValueError("Student profile is required for students")
            if self.teacher_profile is not None:
                raise ValueError("Teacher profile must be empty for students")

        if self.role == UserRole.TEACHER:
            if self.teacher_profile is None:
                raise ValueError("Teacher profile is required for teachers")
            if self.student_profile is not None:
                raise ValueError("Student profile must be empty for teachers")

        return self


class UserResponse(BaseModel):
    id: UUID
    name: str
    email: EmailStr
    birth_date: date
    role: UserRole

    model_config = {"from_attributes": True}