export const EducationLevel = {
  ELEMENTARY_1: 0,
  ELEMENTARY_2: 1,
  HIGH_SCHOOL: 2,
} as const;

export type EducationLevel =
  (typeof EducationLevel)[keyof typeof EducationLevel];

export const EDUCATION_LEVEL_OPTIONS = [
  { value: EducationLevel.ELEMENTARY_1, label: "Ensino Fundamental I" },
  { value: EducationLevel.ELEMENTARY_2, label: "Ensino Fundamental II" },
  { value: EducationLevel.HIGH_SCHOOL, label: "Ensino Médio" },
] as const;

export const SCHOOL_YEARS_BY_EDUCATION_LEVEL: Record<
  EducationLevel,
  { value: number; label: string }[]
> = {
  [EducationLevel.ELEMENTARY_1]: [
    { value: 1, label: "1º ano" },
    { value: 2, label: "2º ano" },
    { value: 3, label: "3º ano" },
    { value: 4, label: "4º ano" },
    { value: 5, label: "5º ano" },
  ],
  [EducationLevel.ELEMENTARY_2]: [
    { value: 6, label: "6º ano" },
    { value: 7, label: "7º ano" },
    { value: 8, label: "8º ano" },
    { value: 9, label: "9º ano" },
  ],
  [EducationLevel.HIGH_SCHOOL]: [
    { value: 1, label: "1º ano" },
    { value: 2, label: "2º ano" },
    { value: 3, label: "3º ano" },
  ],
};

export function getEducationLevelLabel(value: EducationLevel) {
  return (
    EDUCATION_LEVEL_OPTIONS.find((option) => option.value === value)?.label ??
    "Nível de ensino"
  );
}

export function getSchoolYearLabel(
  educationLevel: EducationLevel,
  schoolYear: number,
) {
  return (
    SCHOOL_YEARS_BY_EDUCATION_LEVEL[educationLevel].find(
      (option) => option.value === schoolYear,
    )?.label ?? `${schoolYear}º ano`
  );
}

export function getDefaultSchoolYear(educationLevel: EducationLevel) {
  return SCHOOL_YEARS_BY_EDUCATION_LEVEL[educationLevel][0].value;
}