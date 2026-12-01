/* Ten plik tworzy tabelę semestrów i zapobiega duplikatom. */

CREATE TABLE IF NOT EXISTS semesters (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    academic_year VARCHAR(9) NOT NULL,
    type VARCHAR(10) NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT semesters_type_check
        CHECK (type IN ('WINTER', 'SUMMER')),

    CONSTRAINT semesters_dates_check
        CHECK (end_date > start_date),

    CONSTRAINT semesters_year_type_unique
        UNIQUE (academic_year, type)
);