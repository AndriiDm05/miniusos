/* Tworzenie tabeli ocen studentów */

CREATE TABLE IF NOT EXISTS grades (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    enrollment_id UUID NOT NULL,
    lecturer_id UUID NOT NULL,
    value NUMERIC(2,1) NOT NULL,
    attempt SMALLINT NOT NULL,
    comment TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT grades_enrollment_fk
        FOREIGN KEY (enrollment_id)
        REFERENCES enrollments(id)
        ON DELETE RESTRICT,

    CONSTRAINT grades_lecturer_fk
        FOREIGN KEY (lecturer_id)
        REFERENCES lecturers(id)
        ON DELETE RESTRICT,

    CONSTRAINT grades_value_check
        CHECK (value IN (2.0, 3.0, 3.5, 4.0, 4.5, 5.0)),

    CONSTRAINT grades_attempt_check
        CHECK (attempt IN (1, 2)),

    CONSTRAINT grades_enrollment_attempt_unique
        UNIQUE (enrollment_id, attempt)
);

/* Indeks na kolumnie lecturer_id w tabeli grades */

CREATE INDEX IF NOT EXISTS idx_grades_lecturer
    ON grades(lecturer_id);