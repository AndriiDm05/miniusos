import { pool } from '../../../config/database.js';
import { ApiError } from '../../../utils/ApiError.js';

import {
    courseFields,
    courseJoins,
    gradeFields,
    gradeJoins
} from '../academic.queries.js';

export async function getProfile(uid: string) {
    const result = await pool.query(
        `
        SELECT
            id,
            first_name AS "firstName",
            last_name AS "lastName",
            student_number AS "studentNumber"
        FROM students
        WHERE user_id = $1
        `,
        [uid]
    );

    if (!result.rows[0]) {
        throw new ApiError(404, 'Profile not found');
    }

    return result.rows[0];
}

export async function getCourses(uid: string) {
    const result = await pool.query(
        `
        SELECT
            ${courseFields},
            e.id AS "enrollmentId",
            ${gradeFields}
        FROM enrollments e
        JOIN students st
            ON st.id = e.student_id
        JOIN course_offerings o
            ON o.id = e.course_offering_id
        ${courseJoins}
        ${gradeJoins}
        WHERE st.user_id = $1
        ORDER BY s.start_date DESC, c.name
        `,
        [uid]
    );

    return result.rows;
}

export async function getExams(uid: string) {
    const result = await pool.query(
        `
        SELECT
            x.id,
            ${courseFields},
            x.type,
            x.attempt,
            x.starts_at AS "startsAt",
            x.ends_at AS "endsAt",
            x.location,
            x.description AS "examDescription"
        FROM exams x
        JOIN course_offerings o
            ON o.id = x.course_offering_id
        ${courseJoins}
        JOIN enrollments e
            ON e.course_offering_id = o.id
        JOIN students st
            ON st.id = e.student_id
        WHERE st.user_id = $1
        ORDER BY x.starts_at
        `,
        [uid]
    );

    return result.rows;
}