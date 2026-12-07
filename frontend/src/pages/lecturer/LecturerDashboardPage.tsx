// Plik z komponentem React dla strony głównej panelu wykładowcy, obsługującym wyświetlanie danych akademickich, takich jak liczba kursów, studentów, brakujących ocen i egzaminów poprawkowych oraz tłumaczenia dla nagłówków i przycisków.

import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import {
    BookOpen,
    Users,
    ClipboardList,
    GraduationCap
} from 'lucide-react';

import {
    getLecturerProfile,
    getLecturerCourses,
    getLecturerStudents,
    getSemesters
} from '../../services/academic.service';

import { useAcademicData } from '../../hooks/useAcademicData';
import { SemesterSelect } from '../../components/academic/SemesterSelect';
import { AcademicState } from '../../components/academic/AcademicState';

import styles from './LecturerPages.module.css';

const fetchDashboardData = async () => {
    const [profile, courses, students, semesters] =
        await Promise.all([
            getLecturerProfile(),
            getLecturerCourses(),
            getLecturerStudents(),
            getSemesters()
        ]);

    return { profile, courses, students, semesters };
};

const LecturerDashboardPage = () => {
    const { t } = useTranslation();
    const [semesterId, setSemesterId] = useState('');

    const { data, loading, error, reload } =
        useAcademicData(fetchDashboardData);

    const courses = (data?.courses ?? []).filter(
        course =>
            !semesterId ||
            course.semesterId === semesterId
    );

    const students = (data?.students ?? []).filter(
        student =>
            !semesterId ||
            student.semesterId === semesterId
    );

    const studentCount = new Set(
        students.map(student => student.studentId)
    ).size;

    const missingGrades = students.filter(
        student => student.grade1 == null
    ).length;

    const retakes = students.filter(
        student =>
            Number(student.grade1) === 2 &&
            student.grade2 == null
    ).length;

    return (
        <section className={styles.page}>
            <AcademicState
                loading={loading}
                error={error}
                onRetry={reload}
            >
                <header className={styles.pageHeader}>
                    <div>
                        <h1>
                            {t('academic.welcome')},{' '}
                            {data?.profile.firstName}!
                        </h1>

                        <p>
                            {t('academic.lecturerDashboardDescription')}
                        </p>
                    </div>

                    <SemesterSelect
                        semesters={data?.semesters ?? []}
                        value={semesterId}
                        onChange={setSemesterId}
                    />
                </header>

                <div className={styles.statsGrid}>
                    <article className={styles.statCard}>
                        <BookOpen size={24} />

                        <span>{t('navigation.courses')}</span>

                        <strong>{courses.length}</strong>
                    </article>

                    <article className={styles.statCard}>
                        <Users size={24} />

                        <span>{t('navigation.students')}</span>

                        <strong>{studentCount}</strong>
                    </article>

                    <article className={styles.statCard}>
                        <ClipboardList size={24} />

                        <span>{t('academic.missing')}</span>

                        <strong>{missingGrades}</strong>
                    </article>

                    <article className={styles.statCard}>
                        <GraduationCap size={24} />

                        <span>{t('academic.retakes')}</span>

                        <strong>{retakes}</strong>
                    </article>
                </div>

                <div className={styles.panel}>
                    <h2>{t('navigation.courses')}</h2>

                    {courses.map(course => (
                        <article
                            key={course.courseOfferingId}
                            className={styles.courseRow}
                        >
                            <BookOpen size={22} />

                            <div>
                                <h3>{course.name}</h3>
                                <small>{course.code}</small>
                            </div>

                            <span>
                                {t('navigation.students')}:{' '}
                                {course.studentCount}
                            </span>

                            <Link
                                className={styles.primaryButton}
                                to={`/lecturer/students?course=${course.courseOfferingId}`}
                            >
                                {t('academic.manage')}
                            </Link>
                        </article>
                    ))}

                    {!courses.length && (
                        <p>{t('academic.empty')}</p>
                    )}
                </div>
            </AcademicState>
        </section>
    );
};

export default LecturerDashboardPage;