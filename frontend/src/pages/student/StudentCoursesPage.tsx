// Plik z komponentem React dla strony kursów studenta, obsługującym wyświetlanie listy kursów, filtrację według semestru i statusu oraz tłumaczenia dla nagłówków i przycisków.

import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { BookOpen } from 'lucide-react';

import {
    getStudentCourses,
    getSemesters
} from '../../services/academic.service';

import { useAcademicData } from '../../hooks/useAcademicData';
import { SemesterSelect } from '../../components/academic/SemesterSelect';
import { GradeStatus } from '../../components/academic/GradeStatus';
import { AcademicState } from '../../components/academic/AcademicState';

import styles from './StudentPages.module.css';

const fetchCoursesData = async () => {
    const [courses, semesters] = await Promise.all([
        getStudentCourses(),
        getSemesters()
    ]);

    return { courses, semesters };
};

export const StudentCoursesPage = () => {
    const { t } = useTranslation();

    const [semesterId, setSemesterId] = useState('');
    const [status, setStatus] = useState('');

    const { data, loading, error, reload } =
        useAcademicData(fetchCoursesData);

    const courses = (data?.courses ?? []).filter(
        course =>
            (!semesterId ||
                course.semesterId === semesterId) &&
            (!status || course.status === status)
    );

    return (
        <section className={styles.page}>
            <header className={styles.pageHeader}>
                <h1>{t('navigation.courses')}</h1>

                <SemesterSelect
                    semesters={data?.semesters ?? []}
                    value={semesterId}
                    onChange={setSemesterId}
                />
            </header>

            <div className={styles.filters}>
                {[
                    '',
                    'PASSED',
                    'IN_PROGRESS',
                    'RETAKE',
                    'FAILED'
                ].map(value => (
                    <button
                        key={value}
                        type="button"
                        className={`${styles.filterButton} ${
                            status === value
                                ? styles.activeFilter
                                : ''
                        }`}
                        onClick={() => setStatus(value)}
                    >
                        {t(`academic.${value || 'all'}`)}
                    </button>
                ))}
            </div>

            <AcademicState
                loading={loading}
                error={error}
                empty={!courses.length}
                onRetry={reload}
            >
                <div className={styles.coursesGrid}>
                    {courses.map(course => (
                        <article
                            key={course.courseOfferingId}
                            className={styles.courseCard}
                        >
                            <div className={styles.cardHeader}>
                                <BookOpen size={24} />

                                <GradeStatus
                                    status={course.status}
                                />
                            </div>

                            <small>{course.code}</small>

                            <h2>{course.name}</h2>

                            <p>{course.description}</p>

                            <div className={styles.cardFooter}>
                                <span>
                                    {course.ects} ECTS
                                </span>

                                <span>
                                    {course.academicYear}
                                </span>
                            </div>
                        </article>
                    ))}
                </div>
            </AcademicState>
        </section>
    );
};