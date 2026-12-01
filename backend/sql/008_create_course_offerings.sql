/* Ten plik tworzy tabelę ofert kursów. Łączymy przedmiot z konkretnym semestrem akademickim. */

CREATE TABLE IF NOT EXISTS course_offerings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    course_id UUID NOT NULL,
    semester_id UUID NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT course_offerings_course_fk
        FOREIGN KEY (course_id)
        REFERENCES courses(id)
        ON DELETE RESTRICT,

    CONSTRAINT course_offerings_semester_fk
        FOREIGN KEY (semester_id)
        REFERENCES semesters(id)
        ON DELETE RESTRICT,

    CONSTRAINT course_offerings_unique
        UNIQUE (course_id, semester_id)
);

/* Indeks na kolumnie semester_id w tabeli course_offerings. */

CREATE INDEX IF NOT EXISTS idx_course_offerings_semester
    ON course_offerings(semester_id);