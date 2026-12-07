// Plik z komponentem React dla strony ocen studenta, obsługującym wyświetlanie listy ocen, filtrację według semestru i wyszukiwanie kursów oraz tłumaczenia dla nagłówków i przycisków.

import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import {
    getStudentGrades,
    getSemesters
} from '../../services/academic.service';

import { useAcademicData } from '../../hooks/useAcademicData';
import { SemesterSelect } from '../../components/academic/SemesterSelect';
import { AcademicState } from '../../components/academic/AcademicState';
import { GradesTable } from '../../components/academic/GradesTable';

import styles from './StudentPages.module.css';

const fetchGradesData = async () => {
    const [grades, semesters] = await Promise.all([
        getStudentGrades(),
        getSemesters()
    ]);

    return { grades, semesters };
};

export const StudentGradesPage = () => {
    const { t } = useTranslation();

    const [semesterId, setSemesterId] = useState('');
    const [search, setSearch] = useState('');

    const { data, loading, error, reload } =
        useAcademicData(fetchGradesData);

    const grades = (data?.grades ?? []).filter(
        grade =>
            (!semesterId ||
                grade.semesterId === semesterId) &&
            `${grade.name} ${grade.code}`
                .toLowerCase()
                .includes(search.trim().toLowerCase())
    );

    const earnedEcts = grades
        .filter(grade => grade.status === 'PASSED')
        .reduce(
            (sum, grade) => sum + Number(grade.ects),
            0
        );

    return (
        <section className={styles.page}>
            <header className={styles.pageHeader}>
                <div>
                    <h1>{t('navigation.grades')}</h1>

                    <p>
                        {t('academic.earnedEcts')}: {earnedEcts}
                    </p>
                </div>

                <SemesterSelect
                    semesters={data?.semesters ?? []}
                    value={semesterId}
                    onChange={setSemesterId}
                />
            </header>

            <div className={styles.filters}>
                <input
                    type="search"
                    className={styles.searchInput}
                    placeholder={t('academic.searchCourse')}
                    aria-label={t('academic.searchCourse')}
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                />
            </div>

            <AcademicState
                loading={loading}
                error={error}
                empty={!grades.length}
                onRetry={reload}
            >
                <GradesTable courses={grades} />
            </AcademicState>
        </section>
    );
};