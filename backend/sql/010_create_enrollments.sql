/* Tworzenie tabeli zapisów studentów na kursy */

CREATE TABLE IF NOT EXISTS enrollments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    course_offering_id UUID NOT NULL,
    student_id UUID NOT NULL,
    enrolled_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT enrollments_offering_fk
        FOREIGN KEY (course_offering_id)
        REFERENCES course_offerings(id)
        ON DELETE RESTRICT,

    CONSTRAINT enrollments_student_fk
        FOREIGN KEY (student_id)
        REFERENCES students(id)
        ON DELETE RESTRICT,

    CONSTRAINT enrollments_unique
        UNIQUE (course_offering_id, student_id)
);

/* Indeks na kolumnie student_id w tabeli enrollments */

CREATE INDEX IF NOT EXISTS idx_enrollments_student
    ON enrollments(student_id);