// Plik z komponentem React dla strony głównej panelu studenta, obsługującym wyświetlanie danych akademickich, takich jak średnia ocen, ECTS, ukończone kursy i nadchodzące egzaminy.

import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
    GraduationCap,
    BookOpen,
    Award,
    CalendarDays
} from 'lucide-react';

import {
    getStudentProfile,
    getStudentCourses,
    getStudentExams,
    getSemesters
} from '../../services/academic.service';

import { useAcademicData } from '../../hooks/useAcademicData';
import { SemesterSelect } from '../../components/academic/SemesterSelect';
import { AcademicState } from '../../components/academic/AcademicState';
import { GradesTable } from '../../components/academic/GradesTable';

import styles from './StudentPages.module.css';

const fetchDashboardData = async () => {
    const [profile, courses, exams, semesters] =
        await Promise.all([
            getStudentProfile(),
            getStudentCourses(),
            getStudentExams(),
            getSemesters()
        ]);

    return { profile, courses, exams, semesters };
};

const StudentDashboardPage = () => {
    const { t, i18n } = useTranslation();
    const [semesterId, setSemesterId] = useState('');

    const { data, loading, error, reload } =
        useAcademicData(fetchDashboardData);

    const courses = (data?.courses ?? []).filter(
        course =>
            !semesterId ||
            course.semesterId === semesterId
    );

    const passedCourses = courses.filter(
        course => course.status === 'PASSED'
    );

    const gradedCourses = courses.filter(
        course => course.finalGrade != null
    );

    const average = gradedCourses.length
        ? (
            gradedCourses.reduce(
                (sum, course) =>
                    sum + Number(course.finalGrade),
                0
            ) / gradedCourses.length
        ).toFixed(2)
        : '—';

    const earnedEcts = passedCourses.reduce(
        (sum, course) => sum + Number(course.ects),
        0
    );

    const totalEcts = courses.reduce(
        (sum, course) => sum + Number(course.ects),
        0
    );

    const upcomingExams = (data?.exams ?? [])
        .filter(exam =>
            new Date(exam.startsAt).getTime() >= Date.now() &&
            courses.some(
                course =>
                    course.courseOfferingId ===
                    exam.courseOfferingId
            )
        )
        .sort(
            (a, b) =>
                new Date(a.startsAt).getTime() -
                new Date(b.startsAt).getTime()
        );

    const nextExam = upcomingExams[0];

    const formatDate = (date: string) =>
        new Date(date).toLocaleDateString(i18n.language);

    const progress = totalEcts
        ? Math.round(earnedEcts / totalEcts * 100)
        : 0;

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
                            {t('academic.dashboardDescription')}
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
                        <GraduationCap size={24} />

                        <span>{t('academic.average')}</span>

                        <strong>{average}</strong>
                    </article>

                    <article className={styles.statCard}>
                        <Award size={24} />

                        <span>{t('academic.earnedEcts')}</span>

                        <strong>
                            {earnedEcts}/{totalEcts}
                        </strong>
                    </article>

                    <article className={styles.statCard}>
                        <BookOpen size={24} />

                        <span>{t('academic.completed')}</span>

                        <strong>
                            {passedCourses.length}/{courses.length}
                        </strong>
                    </article>

                    <article className={styles.statCard}>
                        <CalendarDays size={24} />

                        <span>{t('academic.nextExam')}</span>

                        <strong>
                            {nextExam
                                ? formatDate(nextExam.startsAt)
                                : '—'}
                        </strong>

                        <small>{nextExam?.name}</small>
                    </article>
                </div>

                <div className={styles.panel}>
                    <h2>{t('academic.progress')}</h2>

                    <div className={styles.progressTrack}>
                        <div
                            className={styles.progressBar}
                            style={{ width: `${progress}%` }}
                        />
                    </div>

                    <p>{progress}% ECTS</p>
                </div>

                <div className={styles.panel}>
                    <h2>{t('navigation.grades')}</h2>

                    <GradesTable courses={courses} />

                    {!courses.length && (
                        <p>{t('academic.empty')}</p>
                    )}
                </div>

                <div className={styles.panel}>
                    <h2>{t('academic.upcomingExams')}</h2>

                    {upcomingExams.slice(0, 3).map(exam => (
                        <article
                            key={exam.id}
                            className={styles.examRow}
                        >
                            <CalendarDays size={22} />

                            <div>
                                <h3>{exam.name}</h3>
                                <p>{exam.location}</p>
                            </div>

                            <span>
                                {formatDate(exam.startsAt)}
                            </span>
                        </article>
                    ))}

                    {!upcomingExams.length && (
                        <p>{t('academic.empty')}</p>
                    )}
                </div>
            </AcademicState>
        </section>
    );
};

export default StudentDashboardPage;