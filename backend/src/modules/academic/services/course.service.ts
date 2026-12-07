import type { Pool, PoolClient } from 'pg';

import { pool } from '../../../config/database.js';
import { ApiError } from '../../../utils/ApiError.js';
import { withTransaction } from '../../../utils/withTransaction.js';

import {
    courseFields,
    courseJoins,
    studentCountField
} from '../academic.queries.js';

import type {
    CreateCourseData,
    UpdateCourseData,
    CreateEnrollmentData
} from '../academic.schema.js';

type DatabaseClient = Pool | PoolClient;

interface CourseUsage {
    offerings: number;
    lecturers: number;
}

interface CourseDependencies {
    students: number;
    exams: number;
}

// Sprawdza, czy wykładowca jest przypisany do wskazanej realizacji kursu.
async function assertLecturerCourseAccess(
    db: DatabaseClient,
    uid: string,
    offeringId: string,
    lock = false
): Promise<void> {
    const result = await db.query(
        `
        SELECT cl.id
        FROM course_lecturers cl
        JOIN lecturers l
            ON l.id = cl.lecturer_id
        JOIN course_offerings o
            ON o.id = cl.course_offering_id
        WHERE cl.course_offering_id = $1
            AND l.user_id = $2
        ${lock ? 'FOR KEY SHARE OF o' : ''}
        `,
        [offeringId, uid]
    );

    if (!result.rows[0]) {
        throw new ApiError(404, 'Course not found');
    }
}

// Edycja i usuwanie są dostępne wyłącznie dla kursów posiadających jedną realizację i jednego przypisanego wykładowcę.
async function getExclusiveCourseId(
    client: PoolClient,
    uid: string,
    offeringId: string,
    action: 'edit' | 'delete'
): Promise<string> {
    const access = await client.query<{ courseId: string }>(
        `
        SELECT c.id AS "courseId"
        FROM course_offerings o
        JOIN courses c
            ON c.id = o.course_id
        JOIN course_lecturers cl
            ON cl.course_offering_id = o.id
        JOIN lecturers l
            ON l.id = cl.lecturer_id
        WHERE o.id = $1
            AND l.user_id = $2
        FOR UPDATE OF c, o
        `,
        [offeringId, uid]
    );

    const courseId = access.rows[0]?.courseId;

    if (!courseId) {
        throw new ApiError(404, 'Course not found');
    }

    const usage = await client.query<CourseUsage>(
        `
        SELECT
            (
                SELECT COUNT(*)::int
                FROM course_offerings
                WHERE course_id = $1
            ) AS offerings,
            (
                SELECT COUNT(*)::int
                FROM course_lecturers
                WHERE course_offering_id = $2
            ) AS lecturers
        `,
        [courseId, offeringId]
    );

    const { offerings, lecturers } = usage.rows[0];

    if (offerings !== 1 || lecturers !== 1) {
        throw new ApiError(
            409,
            action === 'edit'
                ? 'Shared course cannot be edited'
                : 'Shared course cannot be deleted'
        );
    }

    return courseId;
}

async function getCourseByOfferingId(
    db: DatabaseClient,
    offeringId: string
) {
    const result = await db.query(
        `
        SELECT
            ${courseFields},
            ${studentCountField}
        FROM course_offerings o
        ${courseJoins}
        WHERE o.id = $1
        `,
        [offeringId]
    );

    if (!result.rows[0]) {
        throw new ApiError(404, 'Course not found');
    }

    return result.rows[0];
}

// Semesters

export async function getSemesters() {
    const result = await pool.query(
        `
        SELECT
            id,
            academic_year AS "academicYear",
            type,
            start_date::text AS "startDate",
            end_date::text AS "endDate"
        FROM semesters
        ORDER BY start_date DESC
        `
    );

    return result.rows;
}

// Courses

export async function getCourses(uid: string) {
    const result = await pool.query(
        `
        SELECT
            ${courseFields},
            ${studentCountField}
        FROM course_lecturers cl
        JOIN lecturers l
            ON l.id = cl.lecturer_id
        JOIN course_offerings o
            ON o.id = cl.course_offering_id
        ${courseJoins}
        WHERE l.user_id = $1
        ORDER BY s.start_date DESC, c.name
        `,
        [uid]
    );

    return result.rows;
}

export async function createCourse(
    uid: string,
    data: CreateCourseData
) {
    return withTransaction(async client => {
        const lecturerResult = await client.query<{ id: string }>(
            `
            SELECT id
            FROM lecturers
            WHERE user_id = $1
            `,
            [uid]
        );

        const lecturerId = lecturerResult.rows[0]?.id;

        if (!lecturerId) {
            throw new ApiError(
                404,
                'Lecturer profile not found'
            );
        }

        const semesterResult = await client.query(
            `
            SELECT id
            FROM semesters
            WHERE id = $1
            `,
            [data.semesterId]
        );

        if (!semesterResult.rows[0]) {
            throw new ApiError(
                404,
                'Semester not found'
            );
        }

        // Kurs, jego realizacja i przypisanie wykładowcy muszą zostać utworzone w jednej transakcji.
        const courseResult = await client.query<{ id: string }>(
            `
            INSERT INTO courses (
                code,
                name,
                description,
                ects
            )
            VALUES ($1, $2, $3, $4)
            RETURNING id
            `,
            [
                data.code.toUpperCase(),
                data.name,
                data.description ?? null,
                data.ects
            ]
        );

        const courseId = courseResult.rows[0].id;

        const offeringResult = await client.query<{ id: string }>(
            `
            INSERT INTO course_offerings (
                course_id,
                semester_id
            )
            VALUES ($1, $2)
            RETURNING id
            `,
            [courseId, data.semesterId]
        );

        const offeringId = offeringResult.rows[0].id;

        await client.query(
            `
            INSERT INTO course_lecturers (
                course_offering_id,
                lecturer_id
            )
            VALUES ($1, $2)
            `,
            [offeringId, lecturerId]
        );

        return getCourseByOfferingId(client, offeringId);
    });
}

export async function updateCourse(
    uid: string,
    offeringId: string,
    data: UpdateCourseData
) {
    return withTransaction(async client => {
        const courseId = await getExclusiveCourseId(
            client,
            uid,
            offeringId,
            'edit'
        );

        await client.query(
            `
            UPDATE courses
            SET
                code = COALESCE($2, code),
                name = COALESCE($3, name),
                description = COALESCE($4, description),
                ects = COALESCE($5, ects),
                updated_at = NOW()
            WHERE id = $1
            `,
            [
                courseId,
                data.code?.toUpperCase() ?? null,
                data.name ?? null,
                data.description ?? null,
                data.ects ?? null
            ]
        );

        return getCourseByOfferingId(client, offeringId);
    });
}

export async function deleteCourse(
    uid: string,
    offeringId: string
): Promise<void> {
    await withTransaction(async client => {
        const courseId = await getExclusiveCourseId(
            client,
            uid,
            offeringId,
            'delete'
        );

        const dependencies = await client.query<CourseDependencies>(
            `
            SELECT
                (
                    SELECT COUNT(*)::int
                    FROM enrollments
                    WHERE course_offering_id = $1
                ) AS students,
                (
                    SELECT COUNT(*)::int
                    FROM exams
                    WHERE course_offering_id = $1
                ) AS exams
            `,
            [offeringId]
        );

        const { students, exams } = dependencies.rows[0];

        // Nie usuwamy automatycznie danych akademickich
        // powiązanych z kursem.
        if (students > 0) {
            throw new ApiError(
                409,
                'Cannot delete course with enrolled students'
            );
        }

        if (exams > 0) {
            throw new ApiError(
                409,
                'Cannot delete course with scheduled exams'
            );
        }

        await client.query(
            `
            DELETE FROM course_lecturers
            WHERE course_offering_id = $1
            `,
            [offeringId]
        );

        await client.query(
            `
            DELETE FROM course_offerings
            WHERE id = $1
            `,
            [offeringId]
        );

        await client.query(
            `
            DELETE FROM courses
            WHERE id = $1
            `,
            [courseId]
        );
    });
}

// Enrollments

export async function getAvailableStudents(
    uid: string,
    offeringId: string,
    search: string
) {
    await assertLecturerCourseAccess(
        pool,
        uid,
        offeringId
    );

    const result = await pool.query(
        `
        SELECT
            st.id,
            st.first_name AS "firstName",
            st.last_name AS "lastName",
            st.student_number AS "studentNumber"
        FROM students st
        WHERE NOT EXISTS (
            SELECT 1
            FROM enrollments e
            WHERE e.student_id = st.id
                AND e.course_offering_id = $1
        )
        AND POSITION(
            LOWER($2) IN LOWER(
                CONCAT_WS(
                    ' ',
                    st.first_name,
                    st.last_name,
                    st.student_number
                )
            )
        ) > 0
        ORDER BY st.last_name, st.first_name
        LIMIT 50
        `,
        [offeringId, search]
    );

    return result.rows;
}

export async function createEnrollment(
    uid: string,
    offeringId: string,
    data: CreateEnrollmentData
) {
    return withTransaction(async client => {
        // Blokada realizacji kursu zapobiega jej usunięciu podczas przypisywania studenta.
        await assertLecturerCourseAccess(
            client,
            uid,
            offeringId,
            true
        );

        const studentResult = await client.query(
            `
            SELECT id
            FROM students
            WHERE id = $1
            `,
            [data.studentId]
        );

        if (!studentResult.rows[0]) {
            throw new ApiError(
                404,
                'Student not found'
            );
        }

        const result = await client.query(
            `
            INSERT INTO enrollments (
                course_offering_id,
                student_id
            )
            VALUES ($1, $2)
            RETURNING
                id AS "enrollmentId",
                course_offering_id AS "courseOfferingId",
                student_id AS "studentId"
            `,
            [offeringId, data.studentId]
        );

        return result.rows[0];
    });
}

export async function deleteEnrollment(
    uid: string,
    offeringId: string,
    enrollmentId: string
): Promise<void> {
    await withTransaction(async client => {
        const access = await client.query(
            `
            SELECT e.id
            FROM enrollments e
            JOIN course_lecturers cl
                ON cl.course_offering_id = e.course_offering_id
            JOIN lecturers l
                ON l.id = cl.lecturer_id
            WHERE e.id = $1
                AND e.course_offering_id = $2
                AND l.user_id = $3
            FOR UPDATE OF e
            `,
            [enrollmentId, offeringId, uid]
        );

        if (!access.rows[0]) {
            throw new ApiError(
                404,
                'Enrollment not found'
            );
        }

        const grades = await client.query(
            `
            SELECT id
            FROM grades
            WHERE enrollment_id = $1
            LIMIT 1
            `,
            [enrollmentId]
        );

        if (grades.rows.length > 0) {
            throw new ApiError(
                409,
                'Cannot remove student with existing grades'
            );
        }

        await client.query(
            `
            DELETE FROM enrollments
            WHERE id = $1
            `,
            [enrollmentId]
        );
    });
}