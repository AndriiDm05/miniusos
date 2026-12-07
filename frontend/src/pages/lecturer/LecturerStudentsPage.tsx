// Plik z komponentem React dla strony studentów wykładowcy, obsługującym wyświetlanie listy studentów, filtrację według semestru i kursu, edycję ocen oraz tłumaczenia dla nagłówków i przycisków.

import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useSearchParams } from 'react-router';
import { Plus, Pencil, Trash2, UserPlus, UserMinus } from 'lucide-react';

import {
    getLecturerStudents,
    getLecturerCourses,
    getSemesters,
    createGrade,
    updateGrade,
    deleteGrade,
    deleteEnrollment
} from '../../services/academic.service';

import type {
    LecturerStudent,
    GradeAttempt,
    GradeValue
} from '../../types/academic.types';

import { useAcademicData } from '../../hooks/useAcademicData';
import { SemesterSelect } from '../../components/academic/SemesterSelect';
import { AcademicState } from '../../components/academic/AcademicState';
import { GradeStatus } from '../../components/academic/GradeStatus';
import { StudentAssignment } from '../../components/academic/StudentAssignment';

import styles from './LecturerPages.module.css';

interface GradeEditor {
    student: LecturerStudent;
    attempt: GradeAttempt;
    gradeId: string | null;
    value: GradeValue;
}

const gradeValues: GradeValue[] = [
    2, 3, 3.5, 4, 4.5, 5
];

const fetchStudentsData = async () => {
    const [students, courses, semesters] =
        await Promise.all([
            getLecturerStudents(),
            getLecturerCourses(),
            getSemesters()
        ]);

    return { students, courses, semesters };
};

export const LecturerStudentsPage = () => {
    const { t } = useTranslation();

    const [searchParams, setSearchParams] = useSearchParams();

    const courseId = searchParams.get('course') ?? '';

    const assignmentOpen = searchParams.get('assign') === 'true';

    const [semesterId, setSemesterId] = useState('');
    const [search, setSearch] = useState('');

    const [editor, setEditor] =
        useState<GradeEditor | null>(null);

    const [saving, setSaving] = useState(false);

    const [actionError, setActionError] =
        useState<string | null>(null);

    const [success, setSuccess] =
        useState<string | null>(null);

    const { data, loading, error, reload } =
        useAcademicData(fetchStudentsData);

    const courses = (data?.courses ?? []).filter(
        course =>
            !semesterId ||
            course.semesterId === semesterId
    );

    const selectedCourse = courses.find(
        course => course.courseOfferingId === courseId
    );

    const students = (data?.students ?? []).filter(
        student => {
            const matchesSemester =
                !semesterId ||
                student.semesterId === semesterId;

            const matchesCourse =
                !courseId ||
                student.courseOfferingId === courseId;

            const matchesSearch =
                `${student.firstName} ${student.lastName} ${student.studentNumber}`
                    .toLowerCase()
                    .includes(search.trim().toLowerCase());

            return (
                matchesSemester &&
                matchesCourse &&
                matchesSearch
            );
        }
    );

    const changeCourse = (value: string) => {
        setSearchParams(
            value ? { course: value } : {}
        );
    };

    const openAssignment = () => {
        if (!selectedCourse || saving) return;

        setEditor(null);
        setActionError(null);
        setSuccess(null);

        setSearchParams({
            course: courseId,
            assign: 'true'
        });
    };

    const closeAssignment = () => {
        setSearchParams(
            courseId ? { course: courseId } : {}
        );
    };

    const openEditor = (
        student: LecturerStudent,
        attempt: GradeAttempt
    ) => {
        const gradeId = attempt === 1
            ? student.grade1Id
            : student.grade2Id;

        const currentGrade = attempt === 1
            ? student.grade1
            : student.grade2;

        setActionError(null);
        setSuccess(null);

        setEditor({
            student,
            attempt,
            gradeId,
            value: Number(currentGrade ?? 3) as GradeValue
        });
    };

    const handleSave = async () => {
        if (!editor || saving) return;

        setSaving(true);
        setActionError(null);
        setSuccess(null);

        try {
            if (editor.gradeId) {
                await updateGrade(editor.gradeId, {
                    value: editor.value
                });
            } else {
                await createGrade({
                    enrollmentId: editor.student.enrollmentId,
                    attempt: editor.attempt,
                    value: editor.value
                });
            }

            setSuccess(t('academic.gradeSaved'));
            setEditor(null);
            reload();
        } catch (error) {
            setActionError(
                error instanceof Error
                    ? error.message
                    : t('academic.error')
            );
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (gradeId: string) => {
        if (saving) return;

        const confirmed = window.confirm(
            t('academic.confirmDelete')
        );

        if (!confirmed) return;

        setSaving(true);
        setActionError(null);
        setSuccess(null);

        try {
            await deleteGrade(gradeId);

            setSuccess(t('academic.gradeDeleted'));
            setEditor(null);
            reload();
        } catch (error) {
            setActionError(
                error instanceof Error
                    ? error.message
                    : t('academic.error')
            );
        } finally {
            setSaving(false);
        }
    };

    const handleRemoveStudent = async (
        student: LecturerStudent
    ) => {
        if (saving) return;

        if (
            student.grade1Id !== null ||
            student.grade2Id !== null
        ) {
            setActionError(
                t('academic.cannotRemoveGradedStudent')
            );

            return;
        }

        const confirmed = window.confirm(
            t('academic.confirmRemoveStudent')
        );

        if (!confirmed) return;

        setSaving(true);
        setActionError(null);
        setSuccess(null);

        try {
            await deleteEnrollment(
                student.courseOfferingId,
                student.enrollmentId
            );

            setEditor(null);
            setSuccess(t('academic.studentRemoved'));
            reload();
        } catch (error) {
            setActionError(
                error instanceof Error
                    ? error.message
                    : t('academic.error')
            );
        } finally {
            setSaving(false);
        }
    };

    const renderGrade = (
        student: LecturerStudent,
        attempt: GradeAttempt
    ) => {
        const grade = attempt === 1
            ? student.grade1
            : student.grade2;

        const gradeId = attempt === 1
            ? student.grade1Id
            : student.grade2Id;

        const canEdit =
            attempt === 1 ||
            Number(student.grade1) === 2;

        const canDelete =
            !!gradeId &&
            !(attempt === 1 && student.grade2Id);

        return (
            <div className={styles.gradeActions}>
                <strong>
                    {grade == null
                        ? '—'
                        : Number(grade).toFixed(1)}
                </strong>

                {canEdit && (
                    <button
                        type="button"
                        className={styles.iconButton}
                        title={t(
                            gradeId
                                ? 'academic.edit'
                                : 'academic.add'
                        )}
                        aria-label={t(
                            gradeId
                                ? 'academic.edit'
                                : 'academic.add'
                        )}
                        disabled={saving}
                        onClick={() =>
                            openEditor(student, attempt)
                        }
                    >
                        {gradeId
                            ? <Pencil size={16} />
                            : <Plus size={16} />}
                    </button>
                )}

                {canDelete && gradeId && (
                    <button
                        type="button"
                        className={`${styles.iconButton} ${styles.deleteButton}`}
                        title={t('academic.delete')}
                        aria-label={t('academic.delete')}
                        disabled={saving}
                        onClick={() =>
                            void handleDelete(gradeId)
                        }
                    >
                        <Trash2 size={16} />
                    </button>
                )}
            </div>
        );
    };

    const editorValues =
        editor?.attempt === 1 && editor.student.grade2Id
            ? gradeValues.filter(value => value === 2)
            : gradeValues;

    return (
        <section className={styles.page}>
            <header className={styles.pageHeader}>
                <h1>{t('navigation.students')}</h1>

                <SemesterSelect
                    semesters={data?.semesters ?? []}
                    value={semesterId}
                    onChange={value => {
                        setSemesterId(value);
                        changeCourse('');
                        setEditor(null);
                    }}
                />
            </header>

            <div className={styles.filters}>
                <label className={styles.filter}>
                    {t('academic.course')}

                    <select
                        value={courseId}
                        onChange={e => {
                            changeCourse(e.target.value);
                            setEditor(null);
                        }}
                    >
                        <option value="">
                            {t('academic.all')}
                        </option>

                        {courses.map(course => (
                            <option
                                key={course.courseOfferingId}
                                value={course.courseOfferingId}
                            >
                                {course.name} ({course.code})
                            </option>
                        ))}
                    </select>
                </label>

                <label className={styles.filter}>
                    {t('academic.search')}

                    <input
                        type="search"
                        value={search}
                        placeholder={t('academic.searchStudent')}
                        onChange={e =>
                            setSearch(e.target.value)
                        }
                    />

                    <button
                        type="button"
                        className={styles.primaryButton}
                        disabled={
                            !selectedCourse ||
                            saving ||
                            loading ||
                            !!error ||
                            assignmentOpen
                        }
                        onClick={openAssignment}
                    >
                        <UserPlus size={18} />

                        {t('academic.assignStudents')}
                    </button>
                </label>
            </div>

            {actionError && (
                <div
                    className={styles.errorMessage}
                    role="alert"
                >
                    {actionError}
                </div>
            )}

            {success && (
                <div
                    className={styles.successMessage}
                    role="status"
                >
                    {success}
                </div>
            )}

            {assignmentOpen && selectedCourse && (
                <StudentAssignment
                    key={selectedCourse.courseOfferingId}
                    courseOfferingId={selectedCourse.courseOfferingId}
                    courseName={selectedCourse.name}
                    onAssigned={reload}
                    onClose={closeAssignment}
                />
            )}

            <AcademicState
                loading={loading}
                error={error}
                empty={!students.length && !editor}
                onRetry={reload}
            >
                {editor && (
                    <form
                        className={styles.editor}
                        onSubmit={e => {
                            e.preventDefault();
                            void handleSave();
                        }}
                    >
                        <h2>
                            {t(
                                editor.gradeId
                                    ? 'academic.editGrade'
                                    : 'academic.addGrade'
                            )}
                        </h2>

                        <p>
                            {editor.student.firstName}{' '}
                            {editor.student.lastName}
                            {' · '}
                            {editor.student.studentNumber}
                        </p>

                        <p>{editor.student.name}</p>

                        <label className={styles.filter}>
                            {t('academic.attempt')}{' '}
                            {editor.attempt}
                        </label>

                        <label className={styles.filter}>
                            {t('academic.grade')}

                            <select
                                value={editor.value}
                                disabled={saving}
                                onChange={e =>
                                    setEditor({
                                        ...editor,
                                        value: Number(
                                            e.target.value
                                        ) as GradeValue
                                    })
                                }
                            >
                                {editorValues.map(value => (
                                    <option
                                        key={value}
                                        value={value}
                                    >
                                        {value.toFixed(1)}
                                    </option>
                                ))}
                            </select>
                        </label>

                        <div className={styles.editorActions}>
                            <button
                                type="submit"
                                className={styles.primaryButton}
                                disabled={saving}
                            >
                                {t('academic.save')}
                            </button>

                            <button
                                type="button"
                                className={styles.secondaryButton}
                                disabled={saving}
                                onClick={() => setEditor(null)}
                            >
                                {t('academic.cancel')}
                            </button>
                        </div>
                    </form>
                )}

                <div className={styles.tableWrapper}>
                    <table className={styles.table}>
                        <thead>
                            <tr>
                                <th>
                                    {t('academic.student')}
                                </th>

                                <th>
                                    {t('academic.studentNumber')}
                                </th>

                                <th>
                                    {t('academic.course')}
                                </th>

                                <th>
                                    {t('academic.first')}
                                </th>

                                <th>
                                    {t('academic.second')}
                                </th>

                                <th>
                                    {t('academic.status')}
                                </th>
                                <th>
                                    {t('academic.actions')}
                                </th>
                            </tr>
                        </thead>

                        <tbody>
                            {students.map(student => (
                                <tr key={student.enrollmentId}>
                                    <td>
                                        {student.firstName}{' '}
                                        {student.lastName}
                                    </td>

                                    <td>
                                        {student.studentNumber}
                                    </td>

                                    <td>
                                        {student.name}

                                        <small
                                            className={styles.courseCode}
                                        >
                                            {student.code}
                                        </small>
                                    </td>

                                    <td>
                                        {renderGrade(student, 1)}
                                    </td>

                                    <td>
                                        {renderGrade(student, 2)}
                                    </td>

                                    <td>
                                        <GradeStatus
                                            status={student.status}
                                        />
                                    </td>
                                    <td>
                                        <button
                                            type="button"
                                            className={`${styles.iconButton} ${styles.deleteButton}`}
                                            disabled={
                                                saving ||
                                                student.grade1Id !== null ||
                                                student.grade2Id !== null
                                            }
                                            title={t(
                                                student.grade1Id || student.grade2Id
                                                    ? 'academic.cannotRemoveGradedStudent'
                                                    : 'academic.removeStudent'
                                            )}
                                            aria-label={t('academic.removeStudent')}
                                            onClick={() =>
                                                void handleRemoveStudent(student)
                                            }
                                        >
                                            <UserMinus size={18} />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </AcademicState>
        </section>
    );
};