import { pool } from '../../../config/database.js';

import { ApiError } from '../../../utils/ApiError.js';
import { withTransaction } from '../../../utils/withTransaction.js';

import {
    gradeSelect,
    gradeAccess
} from '../academic.queries.js';

import type {
    CreateGradeData,
    UpdateGradeData
} from '../academic.schema.js';

type GradeMutation =
    | {
        action: 'create';
        data: CreateGradeData;
    }
    | {
        action: 'update';
        id: string;
        data: UpdateGradeData;
    }
    | {
        action: 'delete';
        id: string;
    };

interface ExistingGrade {
    id: string;
    attempt: number;
    value: number;
}

export async function getGrades(uid: string) {
    const result = await pool.query(
        `
        ${gradeSelect}
        WHERE ${gradeAccess}
        ORDER BY g.created_at DESC
        `,
        [uid]
    );

    return result.rows;
}

export async function getGrade(
    uid: string,
    id: string
) {
    const result = await pool.query(
        `
        ${gradeSelect}
        WHERE ${gradeAccess}
            AND g.id = $2
        `,
        [uid, id]
    );

    if (!result.rows[0]) {
        throw new ApiError(404, 'Grade not found');
    }

    return result.rows[0];
}

async function mutateGrade(
    uid: string,
    mutation: GradeMutation
) {
    return withTransaction(async client => {
        const enrollmentIdExpression =
            mutation.action === 'create'
                ? '$2'
                : '(SELECT enrollment_id FROM grades WHERE id = $2)';

        const targetId =
            mutation.action === 'create'
                ? mutation.data.enrollmentId
                : mutation.id;

        // Blokada zapisu na kurs zapobiega równoczesnej modyfikacji ocen i usunięciu przypisania studenta.
        const access = await client.query(
            `
            SELECT
                e.id,
                l.id AS lecturer_id
            FROM enrollments e
            JOIN course_lecturers cl
                ON cl.course_offering_id = e.course_offering_id
            JOIN lecturers l
                ON l.id = cl.lecturer_id
            WHERE l.user_id = $1
                AND e.id = ${enrollmentIdExpression}
            FOR UPDATE OF e
            `,
            [uid, targetId]
        );

        const enrollment = access.rows[0];

        if (!enrollment) {
            throw new ApiError(
                404,
                'Enrollment or grade not found'
            );
        }

        const existing = await client.query<ExistingGrade>(
            `
            SELECT
                id,
                attempt,
                value::float8 AS value
            FROM grades
            WHERE enrollment_id = $1
            `,
            [enrollment.id]
        );

        const first = existing.rows.find(
            grade => grade.attempt === 1
        );

        const second = existing.rows.find(
            grade => grade.attempt === 2
        );

        let gradeId: string;

        if (mutation.action === 'create') {
            const { data } = mutation;

            const alreadyExists = existing.rows.some(
                grade => grade.attempt === data.attempt
            );

            if (alreadyExists) {
                throw new ApiError(
                    409,
                    'Grade already exists'
                );
            }

            // Drugi termin jest dostępny wyłącznie po niezaliczeniu pierwszego terminu.
            if (data.attempt === 2 && first?.value !== 2) {
                throw new ApiError(
                    409,
                    'Retake requires a failed first attempt'
                );
            }

            const result = await client.query<{ id: string }>(
                `
                INSERT INTO grades (
                    enrollment_id,
                    lecturer_id,
                    value,
                    attempt,
                    comment
                )
                VALUES ($1, $2, $3, $4, $5)
                RETURNING id
                `,
                [
                    enrollment.id,
                    enrollment.lecturer_id,
                    data.value,
                    data.attempt,
                    data.comment ?? null
                ]
            );

            gradeId = result.rows[0].id;
        } else {
            const target = existing.rows.find(
                grade => grade.id === mutation.id
            );

            if (!target) {
                throw new ApiError(
                    404,
                    'Grade not found'
                );
            }

            if (mutation.action === 'delete') {
                if (target.attempt === 1 && second) {
                    throw new ApiError(
                        409,
                        'Delete the retake first'
                    );
                }

                await client.query(
                    `
                    DELETE FROM grades
                    WHERE id = $1
                    `,
                    [mutation.id]
                );

                return;
            }

            const { data } = mutation;

            if (
                target.attempt === 1 &&
                second &&
                data.value !== undefined &&
                data.value !== 2
            ) {
                throw new ApiError(
                    409,
                    'First attempt must remain failed while retake exists'
                );
            }

            const result = await client.query<{ id: string }>(
                `
                UPDATE grades
                SET
                    value = COALESCE($2, value),
                    comment = CASE
                        WHEN $3::boolean THEN $4
                        ELSE comment
                    END,
                    lecturer_id = $5,
                    updated_at = NOW()
                WHERE id = $1
                RETURNING id
                `,
                [
                    mutation.id,
                    data.value ?? null,
                    data.comment !== undefined,
                    data.comment ?? null,
                    enrollment.lecturer_id
                ]
            );

            gradeId = result.rows[0].id;
        }

        const result = await client.query(
            `
            ${gradeSelect}
            WHERE g.id = $1
            `,
            [gradeId]
        );

        return result.rows[0];
    });
}

export async function createGrade(
    uid: string,
    data: CreateGradeData
) {
    return mutateGrade(uid, {
        action: 'create',
        data
    });
}

export async function updateGrade(
    uid: string,
    id: string,
    data: UpdateGradeData
) {
    return mutateGrade(uid, {
        action: 'update',
        id,
        data
    });
}

export async function deleteGrade(
    uid: string,
    id: string
): Promise<void> {
    await mutateGrade(uid, {
        action: 'delete',
        id
    });
}