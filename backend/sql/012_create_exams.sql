/* Tworzenie tabeli egzaminów i zaliczeń */

CREATE TABLE IF NOT EXISTS exams (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    course_offering_id UUID NOT NULL,
    type VARCHAR(20) NOT NULL,
    attempt SMALLINT NOT NULL,
    starts_at TIMESTAMPTZ NOT NULL,
    ends_at TIMESTAMPTZ NOT NULL,
    location VARCHAR(150) NOT NULL,
    description TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT exams_offering_fk
        FOREIGN KEY (course_offering_id)
        REFERENCES course_offerings(id)
        ON DELETE RESTRICT,

    CONSTRAINT exams_type_check
        CHECK (type IN ('EXAM', 'CREDIT')),

    CONSTRAINT exams_attempt_check
        CHECK (attempt IN (1, 2)),

    CONSTRAINT exams_dates_check
        CHECK (ends_at > starts_at),

    CONSTRAINT exams_offering_attempt_unique
        UNIQUE (course_offering_id, attempt)
);

/* Indeks na kolumnie starts_at w tabeli exams */

CREATE INDEX IF NOT EXISTS idx_exams_starts_at
    ON exams(starts_at);