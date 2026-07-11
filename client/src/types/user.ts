type UserRole = 0 | 1;

export interface StudentProfile {
    educationLevel: string;
    schoolYear: number;

}

export interface TeacherProfile {
    id: string;
    userId: string;
    subjectSpecialization: string;
}

export interface UserForm {
    name: string;
    email: string;
    password: string;
    passwordConfirm: string;
    birthDate: Date;
    role: UserRole;
    studentProfile?: StudentProfile;
    teacherProfile?: TeacherProfile;
}
