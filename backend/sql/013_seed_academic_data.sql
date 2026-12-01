/* Wprowadzanie przykładowych danych akademickich */

BEGIN;

/* 1. Semestry akademickie */

INSERT INTO semesters (
    academic_year,
    type,
    start_date,
    end_date
)
VALUES
    ('2026/2027', 'WINTER', '2026-10-01', '2027-02-28'),
    ('2026/2027', 'SUMMER', '2027-03-01', '2027-09-30')
ON CONFLICT (academic_year, type) DO NOTHING;


/* 2. Przedmioty */

INSERT INTO courses (code, name, description, ects)
VALUES
    (
        'INF101',
        'Programowanie',
        'Podstawy programowania',
        6
    ),
    (
        'DB101',
        'Bazy danych',
        'Relacyjne bazy danych i język SQL',
        5
    ),
    (
        'MAT101',
        'Matematyka',
        'Podstawy matematyki',
        5
    ),
    (
        'WEB101',
        'Technologie internetowe',
        'Tworzenie aplikacji internetowych',
        5
    ),
    (
        'OOP101',
        'Programowanie obiektowe',
        'Podstawy programowania obiektowego',
        6
    ),
    (
        'IM101',
        'Inżynieria materiałowa',
        'Podstawy inżynierii materiałowej',
        4
    )
ON CONFLICT (code) DO NOTHING;


/* 3. Realizacje przedmiotów w semestrze zimowym */

INSERT INTO course_offerings (
    course_id,
    semester_id
)
SELECT
    c.id,
    s.id
FROM courses c
CROSS JOIN semesters s
WHERE s.academic_year = '2026/2027'
  AND s.type = 'WINTER'
  AND c.code IN (
      'INF101',
      'DB101',
      'MAT101',
      'WEB101',
      'OOP101',
      'IM101'
  )
ON CONFLICT (course_id, semester_id) DO NOTHING;


/* 4. Przypisanie wykładowcy do kursów */

INSERT INTO course_lecturers (
    course_offering_id,
    lecturer_id
)
SELECT
    co.id,
    l.id
FROM course_offerings co
JOIN semesters s
    ON s.id = co.semester_id
JOIN courses c
    ON c.id = co.course_id
CROSS JOIN (
    SELECT id
    FROM lecturers
    ORDER BY id
    LIMIT 1
) l
WHERE s.academic_year = '2026/2027'
  AND s.type = 'WINTER'
  AND c.code IN (
      'INF101',
      'DB101',
      'MAT101',
      'WEB101',
      'OOP101',
      'IM101'
  )
ON CONFLICT (course_offering_id, lecturer_id)
DO NOTHING;


/* 5. Zapisy studentów na kursy */

INSERT INTO enrollments (
    course_offering_id,
    student_id
)
SELECT
    co.id,
    st.id
FROM course_offerings co
JOIN semesters s
    ON s.id = co.semester_id
JOIN courses c
    ON c.id = co.course_id
CROSS JOIN students st
WHERE s.academic_year = '2026/2027'
  AND s.type = 'WINTER'
  AND c.code IN (
      'INF101',
      'DB101',
      'MAT101',
      'WEB101',
      'OOP101',
      'IM101'
  )
ON CONFLICT (course_offering_id, student_id)
DO NOTHING;


/* 6. Przykładowe oceny z pierwszego terminu */

INSERT INTO grades (
    enrollment_id,
    lecturer_id,
    value,
    attempt
)
SELECT
    e.id,
    cl.lecturer_id,
    CASE c.code
        WHEN 'INF101' THEN 4.5
        WHEN 'DB101' THEN 5.0
        WHEN 'MAT101' THEN 2.0
        WHEN 'WEB101' THEN 4.0
    END,
    1
FROM enrollments e
JOIN course_offerings co
    ON co.id = e.course_offering_id
JOIN courses c
    ON c.id = co.course_id
JOIN semesters s
    ON s.id = co.semester_id
JOIN LATERAL (
    SELECT lecturer_id
    FROM course_lecturers
    WHERE course_offering_id = co.id
    ORDER BY lecturer_id
    LIMIT 1
) cl ON TRUE
WHERE s.academic_year = '2026/2027'
  AND s.type = 'WINTER'
  AND c.code IN (
      'INF101',
      'DB101',
      'MAT101',
      'WEB101'
  )
ON CONFLICT (enrollment_id, attempt)
DO NOTHING;


/* 7. Przykładowa ocena z drugiego terminu */

INSERT INTO grades (
    enrollment_id,
    lecturer_id,
    value,
    attempt
)
SELECT
    e.id,
    g.lecturer_id,
    3.5,
    2
FROM enrollments e
JOIN course_offerings co
    ON co.id = e.course_offering_id
JOIN courses c
    ON c.id = co.course_id
JOIN semesters s
    ON s.id = co.semester_id
JOIN grades g
    ON g.enrollment_id = e.id
   AND g.attempt = 1
   AND g.value = 2.0
WHERE c.code = 'MAT101'
  AND s.academic_year = '2026/2027'
  AND s.type = 'WINTER'
ON CONFLICT (enrollment_id, attempt)
DO NOTHING;


/* 8. Przykładowe terminy egzaminów i zaliczeń */

INSERT INTO exams (
    course_offering_id,
    type,
    attempt,
    starts_at,
    ends_at,
    location,
    description
)
SELECT
    co.id,
    data.type,
    data.attempt,
    data.starts_at,
    data.ends_at,
    data.location,
    data.description
FROM (
    VALUES
        (
            'OOP101',
            'EXAM',
            1,
            '2027-01-18 10:00:00+01'::TIMESTAMPTZ,
            '2027-01-18 11:30:00+01'::TIMESTAMPTZ,
            'B5, sala 201',
            'Egzamin pisemny'
        ),
        (
            'IM101',
            'CREDIT',
            1,
            '2027-01-22 12:00:00+01'::TIMESTAMPTZ,
            '2027-01-22 13:30:00+01'::TIMESTAMPTZ,
            'D10, sala 105',
            'Zaliczenie końcowe'
        ),
        (
            'OOP101',
            'EXAM',
            2,
            '2027-02-12 09:00:00+01'::TIMESTAMPTZ,
            '2027-02-12 10:30:00+01'::TIMESTAMPTZ,
            'A0, sala 12',
            'Egzamin poprawkowy'
        )
) AS data (
    course_code,
    type,
    attempt,
    starts_at,
    ends_at,
    location,
    description
)
JOIN courses c
    ON c.code = data.course_code
JOIN course_offerings co
    ON co.course_id = c.id
JOIN semesters s
    ON s.id = co.semester_id
WHERE s.academic_year = '2026/2027'
  AND s.type = 'WINTER'
ON CONFLICT (course_offering_id, attempt)
DO NOTHING;


COMMIT;