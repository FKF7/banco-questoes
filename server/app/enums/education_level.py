import enum

class EducationLevel(enum.IntEnum):
    ELEMENTARY_1 = 0
    ELEMENTARY_2 = 1
    HIGH_SCHOOL = 2

SCHOOL_YEARS_BY_EDUCATION_LEVEL = {
    EducationLevel.ELEMENTARY_1: { 1, 2, 3, 4, 5 },
    EducationLevel.ELEMENTARY_2: { 6, 7, 8, 9 },
    EducationLevel.HIGH_SCHOOL: { 1, 2, 3 }
}

def is_valid_school_year_for_level(
    education_level: EducationLevel,
    school_year: int,
) -> bool:
    return school_year in SCHOOL_YEARS_BY_EDUCATION_LEVEL[education_level]