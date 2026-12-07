// Współdzielone fragmenty zapytań SQL, zapewniające spójny format odpowiedzi API.

export const courseFields = `
    o.id AS "courseOfferingId",
    c.code,
    c.name,
    c.description,
    c.ects,
    s.id AS "semesterId",
    s.academic_year AS "academicYear",
    s.type AS "semesterType"
`;

export const courseJoins = `
    JOIN courses c
        ON c.id = o.course_id
    JOIN semesters s
        ON s.id = o.semester_id
`;

export const gradeFields = `
    g1.id AS "grade1Id",
    g1.value::float8 AS "grade1",
    g2.id AS "grade2Id",
    g2.value::float8 AS "grade2",
    COALESCE(g2.value, g1.value)::float8 AS "finalGrade",
    CASE
        WHEN g1.id IS NULL THEN 'IN_PROGRESS'
        WHEN COALESCE(g2.value, g1.value) >= 3 THEN 'PASSED'
        WHEN g2.id IS NULL THEN 'RETAKE'
        ELSE 'FAILED'
    END AS status
`;

export const gradeJoins = `
    LEFT JOIN grades g1
        ON g1.enrollment_id = e.id
        AND g1.attempt = 1
    LEFT JOIN grades g2
        ON g2.enrollment_id = e.id
        AND g2.attempt = 2
`;

export const gradeSelect = `
    SELECT
        g.id,
        g.enrollment_id AS "enrollmentId",
        g.lecturer_id AS "lecturerId",
        g.value::float8 AS value,
        g.attempt,
        g.comment,
        g.created_at AS "createdAt",
        g.updated_at AS "updatedAt"
    FROM grades g
    JOIN enrollments e
        ON e.id = g.enrollment_id
`;

export const gradeAccess = `
    EXISTS (
        SELECT 1
        FROM course_lecturers cl
        JOIN lecturers l
            ON l.id = cl.lecturer_id
        WHERE cl.course_offering_id = e.course_offering_id
            AND l.user_id = $1
    )
`;

export const studentCountField = `
    (
        SELECT COUNT(*)::int
        FROM enrollments e
        WHERE e.course_offering_id = o.id
    ) AS "studentCount"
`;