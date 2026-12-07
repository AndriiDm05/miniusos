// Plik do obsługi żądań związanych z danymi akademickimi, takimi jak semestry, profile studentów i wykładowców, kursy, egzaminy i oceny.

import { apiFetch } from './api.service';

import type {
    Semester,
    StudentProfile,
    LecturerProfile,
    StudentCourse,
    LecturerCourse,
    LecturerStudent,
    Exam,
    Grade,
    CreateGradeData,
    UpdateGradeData,
    CreateCourseData,
    UpdateCourseData,
    AvailableStudent,
    CreateEnrollmentData,
    Enrollment
} from '../types/academic.types';

const BASE_URL = '/api/academic';

// Funkcja pomocnicza do wykonywania żądań akademickich z obsługą błędów i zwracaniem danych w formacie JSON
async function academicRequest<T>(
    endpoint: string,
    options?: RequestInit
): Promise<T> {
    const response = await apiFetch(
        `${BASE_URL}${endpoint}`,
        options
    );

    if (!response.ok) {
        const error = await response.json().catch(() => null);

        throw new Error(
            error?.message || `HTTP error: ${response.status}`
        );
    }

    return await response.json() as T;
}

// SEMESTERS
export const getSemesters = () =>
    academicRequest<Semester[]>('/semesters');

// STUDENT
export const getStudentProfile = () =>
    academicRequest<StudentProfile>('/student/profile');

export const getStudentCourses = () =>
    academicRequest<StudentCourse[]>('/student/courses');

export const getStudentGrades = () =>
    academicRequest<StudentCourse[]>('/student/grades');

export const getStudentExams = () =>
    academicRequest<Exam[]>('/student/exams');

// LECTURER
export const getLecturerProfile = () =>
    academicRequest<LecturerProfile>('/lecturer/profile');

export const getLecturerCourses = () =>
    academicRequest<LecturerCourse[]>('/lecturer/courses');

export const getLecturerStudents = () =>
    academicRequest<LecturerStudent[]>('/lecturer/students');

// GRADES CRUD
export const getGrades = () =>
    academicRequest<Grade[]>('/grades');

export const getGrade = (id: string) =>
    academicRequest<Grade>(`/grades/${id}`);

export const createGrade = (data: CreateGradeData) =>
    academicRequest<Grade>('/grades', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
    });

export const updateGrade = (
    id: string,
    data: UpdateGradeData
) =>
    academicRequest<Grade>(`/grades/${id}`, {
        method: 'PATCH',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
    });

export const deleteGrade = async (
    id: string
): Promise<void> => {
    const response = await apiFetch(
        `${BASE_URL}/grades/${id}`,
        {
            method: 'DELETE'
        }
    );

    if (!response.ok) {
        const error = await response.json().catch(() => null);

        throw new Error(
            error?.message || `HTTP error: ${response.status}`
        );
    }
};

// COURSES CRUD

export const createCourse = (data: CreateCourseData) =>
    academicRequest<LecturerCourse>(
        '/lecturer/courses',
        {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        }
    );

export const updateCourse = (
    courseOfferingId: string,
    data: UpdateCourseData
) =>
    academicRequest<LecturerCourse>(
        `/lecturer/courses/${courseOfferingId}`,
        {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        }
    );

export const getAvailableStudents = (
    courseOfferingId: string,
    search: string
) =>
    academicRequest<AvailableStudent[]>(
        `/lecturer/courses/${courseOfferingId}/available-students?search=${encodeURIComponent(search)}`
    );

export const createEnrollment = (
    courseOfferingId: string,
    data: CreateEnrollmentData
) =>
    academicRequest<Enrollment>(
        `/lecturer/courses/${courseOfferingId}/enrollments`,
        {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        }
    );

export const deleteEnrollment = async (
    courseOfferingId: string,
    enrollmentId: string
): Promise<void> => {
    const response = await apiFetch(
        `${BASE_URL}/lecturer/courses/${courseOfferingId}/enrollments/${enrollmentId}`,
        {
            method: 'DELETE'
        }
    );

    if (!response.ok) {
        const error = await response.json().catch(() => null);

        throw new Error(
            error?.message || `HTTP error: ${response.status}`
        );
    }
};

export const deleteCourse = async (
    courseOfferingId: string
): Promise<void> => {
    const response = await apiFetch(
        `${BASE_URL}/lecturer/courses/${courseOfferingId}`,
        {
            method: 'DELETE'
        }
    );

    if (!response.ok) {
        const error = await response.json().catch(() => null);

        throw new Error(
            error?.message || `HTTP error: ${response.status}`
        );
    }
};