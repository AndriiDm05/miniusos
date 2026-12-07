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
            employee_number AS "employeeNumber"
        FROM lecturers
        WHERE user_id = $1
        `,
        [uid]
    );

    if (!result.rows[0]) {
        throw new ApiError(404, 'Profile not found');
    }

    return result.rows[0];
}

export async function getStudents(
    uid: string,
    offeringId: string | null
) {
    const result = await pool.query(
        `
        SELECT
            ${courseFields},
            e.id AS "enrollmentId",
            st.id AS "studentId",
            st.first_name AS "firstName",
            st.last_name AS "lastName",
            st.student_number AS "studentNumber",
            ${gradeFields}
        FROM enrollments e
        JOIN students st
            ON st.id = e.student_id
        JOIN course_offerings o
            ON o.id = e.course_offering_id
        ${courseJoins}
        ${gradeJoins}
        JOIN course_lecturers cl
            ON cl.course_offering_id = o.id
        JOIN lecturers l
            ON l.id = cl.lecturer_id
        WHERE l.user_id = $1
            AND ($2::uuid IS NULL OR o.id = $2)
        ORDER BY st.last_name, st.first_name, c.name
        `,
        [uid, offeringId]
    );

    return result.rows;
}