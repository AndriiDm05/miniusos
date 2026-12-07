import { z } from 'zod'; 

export const uuidSchema = z.string().uuid();

export const gradeValueSchema = z.number().refine(
    value => [2, 3, 3.5, 4, 4.5, 5].includes(value)
);

export const gradeCreateSchema = z.object({
    enrollmentId: uuidSchema,
    attempt: z.union([
        z.literal(1),
        z.literal(2)
    ]),
    value: gradeValueSchema,
    comment: z.string().max(2000).nullable().optional()
}).strict();

export const gradeUpdateSchema = z.object({
    value: gradeValueSchema.optional(),
    comment: z.string().max(2000).nullable().optional()
})
    .strict()
    .refine(data => Object.keys(data).length > 0);

export const courseCreateSchema = z.object({
    code: z.string().trim().min(2).max(20),
    name: z.string().trim().min(3).max(150),
    description: z.string().trim().max(2000).optional(),
    ects: z.number().int().min(0).max(30),
    semesterId: uuidSchema
}).strict();

export const courseUpdateSchema = courseCreateSchema
    .omit({ semesterId: true })
    .partial()
    .refine(data => Object.keys(data).length > 0);

export const enrollmentCreateSchema = z.object({
    studentId: uuidSchema
}).strict();

export const studentSearchSchema = z.string()
    .trim()
    .min(2)
    .max(100);

// Typy danych wejściowych wynikające ze schematów Zod.
export type CreateGradeData = z.infer<typeof gradeCreateSchema>;
export type UpdateGradeData = z.infer<typeof gradeUpdateSchema>;

export type CreateCourseData = z.infer<typeof courseCreateSchema>;
export type UpdateCourseData = z.infer<typeof courseUpdateSchema>;

export type CreateEnrollmentData = z.infer<typeof enrollmentCreateSchema>;