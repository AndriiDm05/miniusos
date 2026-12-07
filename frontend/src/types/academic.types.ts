export type SemesterType = 'WINTER' | 'SUMMER';

export type GradeValue = 2 | 3 | 3.5 | 4 | 4.5 | 5;

export type GradeAttempt = 1 | 2;

export interface Semester {
    id: string;
    academicYear: string;
    type: SemesterType;
    startDate: string;
    endDate: string;
}

export interface StudentProfile {
    id: string;
    firstName: string;
    lastName: string;
    studentNumber: string;
}

export interface LecturerProfile {
    id: string;
    firstName: string;
    lastName: string;
    employeeNumber: string;
}

export interface Course {
    courseOfferingId: string;
    code: string;
    name: string;
    description: string | null;
    ects: number;
    semesterId: string;
    academicYear: string;
    semesterType: SemesterType;
}

export interface CourseGrades {
    enrollmentId: string;
    grade1Id: string | null;
    grade2Id: string | null;
    grade1: number | null;
    grade2: number | null;
    finalGrade: number | null;
    status: string;
}

export interface StudentCourse extends Course, CourseGrades {}

export interface LecturerCourse extends Course {
    studentCount: number;
}

export interface LecturerStudent extends Course, CourseGrades {
    studentId: string;
    firstName: string;
    lastName: string;
    studentNumber: string;
}

export interface Exam {
    id: string;
    courseOfferingId: string;
    name: string;
    type: 'EXAM' | 'CREDIT';
    attempt: GradeAttempt;
    startsAt: string;
    endsAt: string;
    location: string;
}

export interface Grade {
    id: string;
    enrollmentId: string;
    lecturerId: string;
    value: number;
    attempt: GradeAttempt;
    comment: string | null;
}

export interface CreateGradeData {
    enrollmentId: string;
    value: GradeValue;
    attempt: GradeAttempt;
    comment?: string;
}

export interface UpdateGradeData {
    value: GradeValue;
    comment?: string;
}

export interface CreateCourseData {
    code: string;
    name: string;
    description?: string;
    ects: number;
    semesterId: string;
}

export type UpdateCourseData = Partial<Omit<CreateCourseData, 'semesterId'>>;

export interface AvailableStudent {
    id: string;
    firstName: string;
    lastName: string;
    studentNumber: string;
}

export interface CreateEnrollmentData {
    studentId: string;
}

export interface Enrollment {
    enrollmentId: string;
    courseOfferingId: string;
    studentId: string;
}