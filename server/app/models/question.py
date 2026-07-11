from uuid import UUID, uuid4
from datetime import datetime, timezone

from sqlalchemy import Boolean, DateTime, ForeignKey, Integer, String, Text, Uuid
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base
from app.enums.discipline import Discipline
from app.enums.education_level import EducationLevel


class Question(Base):
    __tablename__ = "questions"

    id: Mapped[UUID] = mapped_column(Uuid, primary_key=True, default=uuid4)

    author_id: Mapped[UUID] = mapped_column(
        ForeignKey("users.id"),
        nullable=False,
        index=True,
    )

    statement: Mapped[str] = mapped_column(Text, nullable=False)
    explanation: Mapped[str | None] = mapped_column(Text, nullable=True)

    difficulty: Mapped[int] = mapped_column(Integer, nullable=False)
    education_level: Mapped[EducationLevel] = mapped_column(Integer, nullable=False)
    school_year: Mapped[int] = mapped_column(Integer, nullable=False)
    discipline: Mapped[Discipline] = mapped_column(Integer, nullable=False)
    content: Mapped[str] = mapped_column(String(150), nullable=False)

    is_public: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)

    statement_image_url: Mapped[str | None] = mapped_column(String(500), nullable=True)

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )

    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
        nullable=False,
    )

    author = relationship("User")
    alternatives = relationship(
        "Alternative",
        back_populates="question",
        cascade="all, delete-orphan",
    )


class Alternative(Base):
    __tablename__ = "alternatives"

    id: Mapped[UUID] = mapped_column(Uuid, primary_key=True, default=uuid4)

    question_id: Mapped[UUID] = mapped_column(
        ForeignKey("questions.id"),
        nullable=False,
        index=True,
    )

    text: Mapped[str] = mapped_column(Text, nullable=False)
    is_correct: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    position: Mapped[int] = mapped_column(Integer, nullable=False)

    image_url: Mapped[str | None] = mapped_column(String(500), nullable=True)

    question = relationship("Question", back_populates="alternatives")