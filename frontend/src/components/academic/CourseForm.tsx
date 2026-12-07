// Plik z komponentem React do wyświetlania formularza tworzenia lub edycji kursu akademickiego, obsługującym różne pola formularza, walidację i akcje zapisu oraz anulowania.

import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import type {
    Semester,
    LecturerCourse,
    CreateCourseData
} from '../../types/academic.types';

import styles from './CourseForm.module.css';

interface CourseFormProps {
    semesters: Semester[];
    course?: LecturerCourse;
    saving: boolean;
    onSave: (data: CreateCourseData) => Promise<void>;
    onCancel: () => void;
}

export const CourseForm = ({
    semesters,
    course,
    saving,
    onSave,
    onCancel
}: CourseFormProps) => {
    const { t } = useTranslation();

    const [code, setCode] = useState(course?.code ?? '');
    const [name, setName] = useState(course?.name ?? '');
    const [description, setDescription] = useState(
        course?.description ?? ''
    );

    const [ects, setEcts] = useState(course?.ects ?? 5);

    const [semesterId, setSemesterId] = useState(
        course?.semesterId ?? semesters[0]?.id ?? ''
    );

    return (
        <form
            className={styles.form}
            onSubmit={e => {
                e.preventDefault();

                void onSave({
                    code: code.trim().toUpperCase(),
                    name: name.trim(),
                    description: description.trim(),
                    ects,
                    semesterId
                });
            }}
        >
            <h2>
                {t(
                    course
                        ? 'academic.editCourse'
                        : 'academic.createCourse'
                )}
            </h2>

            <div className={styles.grid}>
                <label className={styles.field}>
                    {t('academic.courseCode')}

                    <input
                        value={code}
                        onChange={e => setCode(e.target.value)}
                        minLength={2}
                        maxLength={20}
                        required
                        disabled={saving}
                    />
                </label>

                <label className={styles.field}>
                    ECTS

                    <input
                        type="number"
                        min={0}
                        max={30}
                        step={1}
                        value={ects}
                        onChange={e =>
                            setEcts(Number(e.target.value))
                        }
                        required
                        disabled={saving}
                    />
                </label>
            </div>

            <label className={styles.field}>
                {t('academic.courseName')}

                <input
                    value={name}
                    onChange={e => setName(e.target.value)}
                    minLength={3}
                    maxLength={150}
                    required
                    disabled={saving}
                />
            </label>

            <label className={styles.field}>
                {t('academic.description')}

                <textarea
                    value={description}
                    onChange={e =>
                        setDescription(e.target.value)
                    }
                    maxLength={2000}
                    rows={4}
                    disabled={saving}
                />
            </label>

            <label className={styles.field}>
                {t('academic.semester')}

                <select
                    value={semesterId}
                    onChange={e =>
                        setSemesterId(e.target.value)
                    }
                    required
                    disabled={saving || !!course}
                >
                    <option value="" disabled>
                        {t('academic.selectSemester')}
                    </option>

                    {semesters.map(semester => (
                        <option
                            key={semester.id}
                            value={semester.id}
                        >
                            {semester.academicYear}
                            {' — '}
                            {t(`academic.${semester.type}`)}
                        </option>
                    ))}
                </select>
            </label>

            <div className={styles.actions}>
                <button
                    type="submit"
                    className={styles.saveButton}
                    disabled={saving}
                >
                    {t('academic.save')}
                </button>

                <button
                    type="button"
                    className={styles.cancelButton}
                    onClick={onCancel}
                    disabled={saving}
                >
                    {t('academic.cancel')}
                </button>
            </div>
        </form>
    );
};