// Plik z komponentem React do wyboru semestru akademickiego, obsługującym listę dostępnych semestrów, aktualnie wybrany semestr oraz funkcję zmiany wybranego semestru.

import { useTranslation } from 'react-i18next';
import type { Semester } from '../../types/academic.types';
import styles from './AcademicComponents.module.css';

interface SemesterSelectProps {
    semesters: Semester[];
    value: string;
    onChange: (value: string) => void;
}

export const SemesterSelect = ({
    semesters,
    value,
    onChange
}: SemesterSelectProps) => {
    const { t } = useTranslation();

    return (
        <label className={styles.filter}>
            <span>{t('academic.semester')}</span>

            <select
                value={value}
                onChange={e => onChange(e.target.value)}
            >
                <option value="">
                    {t('academic.all')}
                </option>

                {semesters.map(semester => (
                    <option
                        key={semester.id}
                        value={semester.id}
                    >
                        {semester.academicYear} - {
                            t(`academic.${semester.type}`)
                        }
                    </option>
                ))}
            </select>
        </label>
    );
};