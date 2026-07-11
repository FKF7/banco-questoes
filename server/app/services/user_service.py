from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.auth.password import hash_password
from app.models.user import User, UserRole, StudentProfile, TeacherProfile, TeacherDiscipline
from app.schemas.user import UserCreate


def create_user(db: Session, data: UserCreate) -> User:
    existing_user = db.query(User).filter(User.email == data.email).first()

    if existing_user:
        raise HTTPException(status_code=409, detail="Email already registered")

    user = User(
        name=data.name,
        email=data.email,
        password_hash=hash_password(data.password),
        birth_date=data.birth_date,
        role=data.role,
    )

    db.add(user)
    db.flush()

    if data.role == UserRole.STUDENT:
        profile_data = data.student_profile

        profile = StudentProfile(
            user_id=user.id,
            education_level=profile_data.education_level,
            school_year=profile_data.school_year,
        )

        db.add(profile)

    elif data.role == UserRole.TEACHER:
        profile_data = data.teacher_profile

        profile = TeacherProfile(
            user_id=user.id,
            education_level=profile_data.education_level,
            institution=profile_data.institution,
        )

        db.add(profile)
        db.flush()

        for discipline in profile_data.disciplines:
            db.add(
                TeacherDiscipline(
                    teacher_profile_id=profile.id,
                    discipline=discipline,
                )
            )

    db.commit()
    db.refresh(user)

    return user