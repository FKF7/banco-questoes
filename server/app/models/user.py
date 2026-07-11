import enum

from uuid import UUID, uuid4
from datetime import date

from sqlalchemy import Enum, ForeignKey, Integer, String, Date, Uuid
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base

from app.enums.discipline import Discipline
from app.enums.user_role import UserRole

from app.enums.education_level import EducationLevel
from sqlalchemy import Integer

class User(Base):
    __tablename__ = "users"

    id: Mapped[UUID] = mapped_column(
        Uuid,
        primary_key=True,
        default=uuid4,
    )

    name: Mapped[str] = mapped_column(String(100), nullable=False)
    email: Mapped[str] = mapped_column(String(255), unique=True, index=True, nullable=False)
    password_hash: Mapped[str] = mapped_column(String(255), nullable=False)
    birth_date: Mapped[date] = mapped_column(Date, nullable=False)

    role: Mapped[UserRole] = mapped_column(
        Integer,
        nullable=False,
    )

    student_profile = relationship(
        "StudentProfile",
        back_populates="user",
        uselist=False,
    )

    teacher_profile = relationship(
        "TeacherProfile",
        back_populates="user",
        uselist=False,
    )

from sqlalchemy import ForeignKey, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base

class StudentProfile(Base):
    __tablename__ = "student_profiles"

    id: Mapped[UUID] = mapped_column(
        Uuid,
        primary_key=True,
        default=uuid4,
    )

    user_id: Mapped[UUID] = mapped_column(
        ForeignKey("users.id"),
        unique=True,
        nullable=False,
    )

    education_level: Mapped[EducationLevel] = mapped_column(
        Enum(EducationLevel),
        nullable=False,
    )
    school_year: Mapped[int] = mapped_column(Integer, nullable=False)

    user = relationship("User", back_populates="student_profile")

class TeacherProfile(Base):
    __tablename__ = "teacher_profiles"

    id: Mapped[UUID] = mapped_column(
        Uuid,
        primary_key=True,
        default=uuid4,
    )

    user_id: Mapped[UUID] = mapped_column(
        ForeignKey("users.id"),
        unique=True,
        nullable=False,
    )

    education_level: Mapped[EducationLevel] = mapped_column(
        Enum(EducationLevel),
        nullable=False,
    )
    institution: Mapped[str] = mapped_column(String(150), nullable=False)

    user = relationship("User", back_populates="teacher_profile")

class TeacherDiscipline(Base):
    __tablename__ = "teacher_disciplines"

    id: Mapped[UUID] = mapped_column(
        Uuid,
        primary_key=True,
        default=uuid4,
    )

    teacher_profile_id: Mapped[UUID] = mapped_column(
        ForeignKey("teacher_profiles.id"),
        nullable=False,
    )

    discipline: Mapped[Discipline] = mapped_column(
        Enum(Discipline),
        nullable=False,
    )