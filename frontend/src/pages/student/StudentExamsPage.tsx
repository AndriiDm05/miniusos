// Plik z komponentem React dla strony egzaminów studenta, obsługującym wyświetlanie listy egzaminów, filtrację według semestru i typu egzaminu oraz tłumaczenia dla nagłówków i przycisków.

import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
    CalendarDays,
    Clock,
    MapPin
} from 'lucide-react';

import {
    getStudentExams,
    getStudentCourses,
    getSemesters
} from '../../services/academic.service';

import { useAcademicData } from '../../hooks/useAcademicData';
import { SemesterSelect } from '../../components/academic/SemesterSelect';
import { AcademicState } from '../../components/academic/AcademicState';

import styles from './StudentPages.module.css';

const fetchExamsData = async () => {
    const [exams, courses, semesters] =
        await Promise.all([
            getStudentExams(),
            getStudentCourses(),
            getSemesters()
        ]);

    return { exams, courses, semesters };
};

export const StudentExamsPage = () => {
    const { t, i18n } = useTranslation();

    const [semesterId, setSemesterId] = useState('');
    const [examType, setExamType] = useState('');

    const { data, loading, error, reload } =
        useAcademicData(fetchExamsData);

    const exams = (data?.exams ?? [])
        .filter(exam => {
            const matchesSemester =
                !semesterId ||
                data?.courses.some(
                    course =>
                        course.courseOfferingId ===
                            exam.courseOfferingId &&
                        course.semesterId === semesterId
                );

            const matchesType =
                !examType || exam.type === examType;

            return matchesSemester && matchesType;
        })
        .sort(
            (a, b) =>
                new Date(a.startsAt).getTime() -
                new Date(b.startsAt).getTime()
        );

    const formatDate = (value: string) =>
        new Date(value).toLocaleDateString(
            i18n.language,
            {
                day: 'numeric',
                month: 'long',
                year: 'numeric'
            }
        );

    const formatTime = (value: string) =>
        new Date(value).toLocaleTimeString(
            i18n.language,
            {
                hour: '2-digit',
                minute: '2-digit'
            }
        );

    return (
        <section className={styles.page}>
            <header className={styles.pageHeader}>
                <h1>{t('navigation.exams')}</h1>

                <SemesterSelect
                    semesters={data?.semesters ?? []}
                    value={semesterId}
                    onChange={setSemesterId}
                />
            </header>

            <div className={styles.filters}>
                {['', 'EXAM', 'CREDIT'].map(type => (
                    <button
                        key={type}
                        type="button"
                        className={`${styles.filterButton} ${
                            examType === type
                                ? styles.activeFilter
                                : ''
                        }`}
                        onClick={() => setExamType(type)}
                    >
                        {t(`academic.${type || 'all'}`)}
                    </button>
                ))}
            </div>

            <AcademicState
                loading={loading}
                error={error}
                empty={!exams.length}
                onRetry={reload}
            >
                <div className={styles.coursesGrid}>
                    {exams.map(exam => (
                        <article
                            key={exam.id}
                            className={styles.examCard}
                        >
                            <div className={styles.cardHeader}>
                                <CalendarDays size={24} />

                                <span className={styles.examBadge}>
                                    {t(`academic.${exam.type}`)}
                                </span>
                            </div>

                            <h2>{exam.name}</h2>

                            <small>
                                {t('academic.attempt')} {exam.attempt}
                            </small>

                            <div className={styles.examDetail}>
                                <CalendarDays size={18} />
                                {formatDate(exam.startsAt)}
                            </div>

                            <div className={styles.examDetail}>
                                <Clock size={18} />

                                {formatTime(exam.startsAt)}
                                {' – '}
                                {formatTime(exam.endsAt)}
                            </div>

                            <div className={styles.examDetail}>
                                <MapPin size={18} />
                                {exam.location}
                            </div>
                        </article>
                    ))}
                </div>
            </AcademicState>
        </section>
    );
};