// Plik z komponentem React do wyświetlania formularza przypisywania studentów do kursu akademickiego, umożliwiającego wyszukiwanie dostępnych studentów i przypisywanie ich do kursu.

import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Search, UserPlus } from 'lucide-react';

import {
    getAvailableStudents,
    createEnrollment
} from '../../services/academic.service';

import type {
    AvailableStudent
} from '../../types/academic.types';

import styles from './StudentAssignment.module.css';

interface StudentAssignmentProps {
    courseOfferingId: string;
    courseName: string;
    onAssigned: () => void;
    onClose: () => void;
}

export const StudentAssignment = ({
    courseOfferingId,
    courseName,
    onAssigned,
    onClose
}: StudentAssignmentProps) => {
    const { t } = useTranslation();

    const [search, setSearch] = useState('');
    const [students, setStudents] =
        useState<AvailableStudent[]>([]);

    const [loading, setLoading] = useState(false);
    const [assigning, setAssigning] =
        useState<string | null>(null);

    const [searched, setSearched] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);

    const busy = loading || assigning !== null;

    const handleSearch = async () => {
        if (search.trim().length < 2 || busy) return;

        setLoading(true);
        setError(null);
        setSuccess(null);
        setSearched(false);
        setStudents([]);

        try {
            const result = await getAvailableStudents(
                courseOfferingId,
                search.trim()
            );

            setStudents(result);
            setSearched(true);
        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : t('academic.error')
            );
        } finally {
            setLoading(false);
        }
    };

    const handleAssign = async (studentId: string) => {
        if (busy) return;

        setAssigning(studentId);
        setError(null);
        setSuccess(null);

        try {
            await createEnrollment(courseOfferingId, {
                studentId
            });

            setStudents(previous =>
                previous.filter(
                    student => student.id !== studentId
                )
            );

            setSuccess(t('academic.studentAssigned'));
            onAssigned();
        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : t('academic.error')
            );
        } finally {
            setAssigning(null);
        }
    };

    return (
        <section className={styles.container}>
            <header className={styles.header}>
                <div>
                    <h2>{t('academic.assignStudents')}</h2>
                    <p>{courseName}</p>
                </div>

                <button
                    type="button"
                    className={styles.secondaryButton}
                    onClick={onClose}
                    disabled={busy}
                >
                    {t('academic.close')}
                </button>
            </header>

            <form
                className={styles.searchForm}
                onSubmit={e => {
                    e.preventDefault();
                    void handleSearch();
                }}
            >
                <input
                    type="search"
                    value={search}
                    placeholder={t('academic.searchStudent')}
                    aria-label={t('academic.searchStudent')}
                    minLength={2}
                    maxLength={100}
                    required
                    disabled={busy}
                    onChange={e => {
                        setSearch(e.target.value);
                        setStudents([]);
                        setSearched(false);
                        setSuccess(null);
                        setError(null);
                    }}
                />

                <button
                    type="submit"
                    className={styles.primaryButton}
                    disabled={
                        busy || search.trim().length < 2
                    }
                >
                    <Search size={18} />
                    {t('academic.search')}
                </button>
            </form>

            {error && (
                <div className={styles.error} role="alert">
                    {error}
                </div>
            )}

            {success && (
                <div className={styles.success} role="status">
                    {success}
                </div>
            )}

            {loading && (
                <p role="status">
                    {t('academic.loading')}
                </p>
            )}

            {!loading && searched && !students.length && (
                <p className={styles.empty}>
                    {t('academic.noAvailableStudents')}
                </p>
            )}

            <div className={styles.results}>
                {students.map(student => (
                    <article
                        key={student.id}
                        className={styles.studentRow}
                    >
                        <div>
                            <strong>
                                {student.firstName}{' '}
                                {student.lastName}
                            </strong>

                            <small>
                                {t('academic.studentNumber')}:{' '}
                                {student.studentNumber}
                            </small>
                        </div>

                        <button
                            type="button"
                            className={styles.primaryButton}
                            disabled={busy}
                            onClick={() =>
                                void handleAssign(student.id)
                            }
                        >
                            <UserPlus size={18} />

                            {assigning === student.id
                                ? t('academic.loading')
                                : t('academic.assign')}
                        </button>
                    </article>
                ))}
            </div>
        </section>
    );
};