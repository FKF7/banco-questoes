import random
from uuid import uuid4
from pathlib import Path
from datetime import date

from app.auth.password import hash_password
from app.database import Base, SessionLocal, engine
from app.enums.discipline import Discipline
from app.enums.user_role import UserRole
from app.models.question import Alternative, Question
from app.models.user import StudentProfile, TeacherDiscipline, TeacherProfile, User
from app.enums.education_level import EducationLevel, SCHOOL_YEARS_BY_EDUCATION_LEVEL

PASSWORD = "123456"

EDUCATION_LEVELS = [
    EducationLevel.ELEMENTARY_1,
    EducationLevel.ELEMENTARY_2,
    EducationLevel.HIGH_SCHOOL,
]

CONTENT_BY_DISCIPLINE = {
    Discipline.MATH: ["Potenciação", "Equações", "Geometria", "Porcentagem", "Funções"],
    Discipline.PHYSICS: ["Cinemática", "Leis de Newton", "Energia", "Eletricidade"],
    Discipline.CHEMISTRY: ["Tabela periódica", "Ligações químicas", "Reações químicas"],
    Discipline.BIOLOGY: ["Anfíbios", "Fotossíntese", "Genética", "Ecologia"],
    Discipline.HISTORY: ["Independência do Brasil", "Revolução Francesa", "Primeira Guerra"],
    Discipline.GEOGRAPHY: ["Clima", "Relevo", "Urbanização", "Globalização"],
    Discipline.PORTUGUESE: ["Interpretação", "Classes gramaticais", "Pontuação"],
    Discipline.ENGLISH: ["Simple Present", "Past Tense", "Reading comprehension"],
    Discipline.OTHER: ["Conhecimentos gerais"],
}


def clear_database(db):
    db.query(Alternative).delete()
    db.query(Question).delete()
    db.query(TeacherDiscipline).delete()
    db.query(TeacherProfile).delete()
    db.query(StudentProfile).delete()
    db.query(User).delete()
    db.commit()


def create_students(db):
    students_data = [
        {
            "name": "Aluno Teste 1",
            "email": "aluno1@gmail.com",
            "birth_date": date(2007, 4, 10),
            "education_level": EducationLevel.HIGH_SCHOOL,
            "school_year": 2,
        },
        {
            "name": "Aluno Teste 2",
            "email": "aluno2@gmail.com",
            "birth_date": date(2009, 8, 22),
            "education_level": EducationLevel.ELEMENTARY_2,
            "school_year": 8,
        },
    ]

    students = []

    for data in students_data:
        user = User(
            id=uuid4(),
            name=data["name"],
            email=data["email"],
            password_hash=hash_password(PASSWORD),
            birth_date=data["birth_date"],
            role=UserRole.STUDENT,
        )

        db.add(user)
        db.flush()

        db.add(
            StudentProfile(
                id=uuid4(),
                user_id=user.id,
                education_level=data["education_level"],
                school_year=data["school_year"],
            )
        )

        students.append(user)

    return students


def create_teachers(db):
    teachers_data = [
        {
            "name": "Professor Sem Questões",
            "email": "prof.empty@gmail.com",
            "education_level": EducationLevel.HIGH_SCHOOL,
            "institution": "Escola Exemplo",
            "disciplines": [Discipline.MATH],
            "question_count": 0,
        },
        {
            "name": "Professor Física",
            "email": "prof.fisica@gmail.com",
            "education_level": EducationLevel.ELEMENTARY_2,
            "institution": "Colégio Newton",
            "disciplines": [Discipline.PHYSICS],
            "question_count": 5,
        },
        {
            "name": "Professora História",
            "email": "prof.historia@gmail.com",
            "education_level": EducationLevel.HIGH_SCHOOL,
            "institution": "Instituto Brasil",
            "disciplines": [Discipline.HISTORY],
            "question_count": 8,
        },
        {
            "name": "Professora Biologia",
            "email": "prof.biologia@gmail.com",
            "education_level": EducationLevel.HIGH_SCHOOL,
            "institution": "Escola Darwin",
            "disciplines": [Discipline.BIOLOGY],
            "question_count": 12,
        },
        {
            "name": "Professor Português",
            "email": "prof.portugues@gmail.com",
            "education_level": EducationLevel.ELEMENTARY_2,
            "institution": "Colégio Machado",
            "disciplines": [Discipline.PORTUGUESE],
            "question_count": 18,
        },
        {
            "name": "Professor Geral",
            "email": "prof.geral@gmail.com",
            "education_level": EducationLevel.ELEMENTARY_1,
            "institution": "Questorage Academy",
            "disciplines": [Discipline.MATH, Discipline.PHYSICS, Discipline.CHEMISTRY],
            "question_count": 20,
        },
    ]

    teachers = []

    for data in teachers_data:
        user = User(
            id=uuid4(),
            name=data["name"],
            email=data["email"],
            password_hash=hash_password(PASSWORD),
            birth_date=date(1985, 1, 1),
            role=UserRole.TEACHER,
        )

        db.add(user)
        db.flush()

        profile = TeacherProfile(
            id=uuid4(),
            user_id=user.id,
            education_level=data["education_level"],
            institution=data["institution"],
        )

        db.add(profile)
        db.flush()

        for discipline in data["disciplines"]:
            db.add(
                TeacherDiscipline(
                    id=uuid4(),
                    teacher_profile_id=profile.id,
                    discipline=discipline,
                )
            )

        teachers.append(
            {
                "user": user,
                "disciplines": data["disciplines"],
                "question_count": data["question_count"],
            }
        )

    return teachers


def create_questions(db, teachers):
    total = 0

    for teacher in teachers:
        user = teacher["user"]
        disciplines = teacher["disciplines"]

        for index in range(teacher["question_count"]):
            discipline = random.choice(disciplines)
            content = random.choice(CONTENT_BY_DISCIPLINE[discipline])
            difficulty = random.randint(1, 5)
            education_level = random.choice(EDUCATION_LEVELS)
            school_year = random.choice(
                list(SCHOOL_YEARS_BY_EDUCATION_LEVEL[education_level])
            )
            alternatives_count = random.randint(2, 5)
            correct_position = random.randint(0, alternatives_count - 1)

            question = Question(
                id=uuid4(),
                author_id=user.id,
                statement=(
                    f"Questão {index + 1} de {user.name} sobre {content}. "
                    f"Assinale a alternativa correta."
                ),
                explanation=f"Esta questão aborda o conteúdo de {content}.",
                difficulty=difficulty,
                school_year=school_year,
                education_level=education_level,
                discipline=discipline,
                content=content,
                is_public=random.random() < 0.7,
                statement_image_url=None,
            )

            db.add(question)
            db.flush()

            for position in range(alternatives_count):
                db.add(
                    Alternative(
                        id=uuid4(),
                        question_id=question.id,
                        text=f"{chr(97 + position)})",
                        is_correct=position == correct_position,
                        position=position,
                        image_url=None,
                    )
                )

            total += 1

    return total

def write_seed_report(students, teachers, question_count):
    report_path = Path(__file__).parent / "seed_report.txt"

    lines = [
        "Questorage Seed Report",
        "=======================",
        "",
        f"Senha padrão de todos os usuários: {PASSWORD}",
        "",
        "Alunos",
        "------",
    ]

    for student in students:
        lines.append(f"{student.name} | {student.email} | senha: {PASSWORD}")

    lines.extend([
        "",
        "Professores",
        "-----------",
    ])

    for teacher in teachers:
        user = teacher["user"]
        disciplines = ", ".join(str(discipline.value) for discipline in teacher["disciplines"])

        lines.append(
            f"{user.name} | {user.email} | senha: {PASSWORD} | "
            f"questões: {teacher['question_count']} | disciplinas: {disciplines}"
        )

    lines.extend([
        "",
        f"Total de questões criadas: {question_count}",
        "",
    ])

    report_path.write_text("\n".join(lines), encoding="utf-8")

    return report_path


def main():
    Base.metadata.create_all(bind=engine)

    db = SessionLocal()

    try:
        clear_database(db)

        students = create_students(db)
        teachers = create_teachers(db)
        question_count = create_questions(db, teachers)
        report_path = write_seed_report(students, teachers, question_count)

        db.commit()

        print("\n==============================")
        print("Questorage seed concluído")
        print("==============================")
        print(f"Alunos: {len(students)}")
        print(f"Professores: {len(teachers)}")
        print(f"Questões: {question_count}")
        print("\nSenha de todos os usuários:")
        print(PASSWORD)
        print("\nLogins úteis:")
        print("prof.empty@gmail.com")
        print("prof.fisica@gmail.com")
        print("prof.geral@gmail.com")
        print("aluno1@gmail.com")
        print("==============================\n")
        print(f"Relatório: {report_path}")

    finally:
        db.close()


if __name__ == "__main__":
    main()