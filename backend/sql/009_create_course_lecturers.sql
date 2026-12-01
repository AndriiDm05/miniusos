/* Tworzenie tabeli przypisań wykładowców do kursów */

CREATE TABLE IF NOT EXISTS course_lecturers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    course_offering_id UUID NOT NULL,
    lecturer_id UUID NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT course_lecturers_offering_fk
        FOREIGN KEY (course_offering_id)
        REFERENCES course_offerings(id)
        ON DELETE RESTRICT,

    CONSTRAINT course_lecturers_lecturer_fk
        FOREIGN KEY (lecturer_id)
        REFERENCES lecturers(id)
        ON DELETE RESTRICT,

    CONSTRAINT course_lecturers_unique
        UNIQUE (course_offering_id, lecturer_id)
);

/* Indeks na kolumnie lecturer_id w tabeli course_lecturers */

CREATE INDEX IF NOT EXISTS idx_course_lecturers_lecturer
    ON course_lecturers(lecturer_id);