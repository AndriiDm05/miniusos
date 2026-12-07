// Plik z komponentem React do wyświetlania strony kursów wykładowcy, umożliwiającej przeglądanie, tworzenie i edycję kursów, filtrowanie według semestru oraz zarządzanie studentami przypisanymi do kursów.

import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';

import {
    BookOpen,
    Users,
    Plus,
    Pencil,
    UserPlus,
    Trash2
} from 'lucide-react';

import {
    getLecturerCourses,
    getSemesters,
    createCourse,
    updateCourse,
    deleteCourse
} from '../../services/academic.service';

import type {
    LecturerCourse,
    CreateCourseData
} from '../../types/academic.types';

import { useAcademicData } from '../../hooks/useAcademicData';
import { SemesterSelect } from '../../components/academic/SemesterSelect';
import { AcademicState } from '../../components/academic/AcademicState';
import { CourseForm } from '../../components/academic/CourseForm';

import styles from './LecturerPages.module.css';

const fetchCoursesData = async () => {
    const [courses, semesters] = await Promise.all([
        getLecturerCourses(),
        getSemesters()
    ]);

    return { courses, semesters };
};

export const LecturerCoursesPage = () => {
    const { t } = useTranslation();

    const [semesterId, setSemesterId] = useState('');
    const [formOpen, setFormOpen] = useState(false);

    const [editingCourse, setEditingCourse] =
        useState<LecturerCourse | undefined>(undefined);

    const [saving, setSaving] = useState(false);

    const [actionError, setActionError] =
        useState<string | null>(null);

    const [success, setSuccess] =
        useState<string | null>(null);

    const { data, loading, error, reload } =
        useAcademicData(fetchCoursesData);

    const courses = (data?.courses ?? []).filter(
        course =>
            !semesterId ||
            course.semesterId === semesterId
    );

    const openCreateForm = () => {
        setEditingCourse(undefined);
        setActionError(null);
        setSuccess(null);
        setFormOpen(true);
    };

    const openEditForm = (course: LecturerCourse) => {
        setEditingCourse(course);
        setActionError(null);
        setSuccess(null);
        setFormOpen(true);
    };

    const closeForm = () => {
        setFormOpen(false);
        setEditingCourse(undefined);
        setActionError(null);
    };

    const handleSave = async (formData: CreateCourseData) => {
        if (saving) return;

        setSaving(true);
        setActionError(null);
        setSuccess(null);

        try {
            if (editingCourse) {
                await updateCourse(
                    editingCourse.courseOfferingId,
                    {
                        code: formData.code,
                        name: formData.name,
                        description: formData.description,
                        ects: formData.ects
                    }
                );
            } else {
                await createCourse(formData);
            }

            setSuccess(t('academic.courseSaved'));

            setSemesterId(formData.semesterId);
            closeForm();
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

    const handleDeleteCourse = async (
        course: LecturerCourse
    ) => {
        if (saving || course.studentCount > 0) return;

        const confirmed = window.confirm(
            t('academic.confirmDeleteCourse', {
                name: course.name
            })
        );

        if (!confirmed) return;

        setSaving(true);
        setActionError(null);
        setSuccess(null);

        try {
            await deleteCourse(course.courseOfferingId);

            closeForm();
            setSuccess(t('academic.courseDeleted'));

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

    return (
        <section className={styles.page}>
            <header className={styles.pageHeader}>
                <h1>{t('navigation.courses')}</h1>

                <div className={styles.headerActions}>
                    <SemesterSelect
                        semesters={data?.semesters ?? []}
                        value={semesterId}
                        onChange={setSemesterId}
                    />

                    <button
                        type="button"
                        className={styles.primaryButton}
                        onClick={openCreateForm}
                        disabled={loading || saving || !!error}
                    >
                        <Plus size={18} />

                        {t('academic.createCourse')}
                    </button>
                </div>
            </header>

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

            {formOpen && (
                <CourseForm
                    key={
                        editingCourse?.courseOfferingId ??
                        'new-course'
                    }
                    semesters={data?.semesters ?? []}
                    course={editingCourse}
                    saving={saving}
                    onSave={handleSave}
                    onCancel={closeForm}
                />
            )}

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
                                <BookOpen size={28} />

                                <div className={styles.cardActions}>
                                    <button
                                        type="button"
                                        className={styles.iconButton}
                                        title={t('academic.editCourse')}
                                        aria-label={t('academic.editCourse')}
                                        disabled={saving}
                                        onClick={() => openEditForm(course)}
                                    >
                                        <Pencil size={18} />
                                    </button>

                                    <button
                                        type="button"
                                        className={`${styles.iconButton} ${styles.deleteButton}`}
                                        title={t(
                                            course.studentCount > 0
                                                ? 'academic.cannotDeleteCourse'
                                                : 'academic.deleteCourse'
                                        )}
                                        aria-label={t('academic.deleteCourse')}
                                        disabled={
                                            saving ||
                                            course.studentCount > 0
                                        }
                                        onClick={() =>
                                            void handleDeleteCourse(course)
                                        }
                                    >
                                        <Trash2 size={18} />
                                    </button>
                                </div>
                            </div>

                            <small>{course.code}</small>

                            <h2>{course.name}</h2>

                            <p>{course.description}</p>

                            <div className={styles.courseDetails}>
                                <span>{course.ects} ECTS</span>
                                <span>{course.academicYear}</span>
                            </div>

                            <div className={styles.studentCount}>
                                <Users size={18} />

                                {t('navigation.students')}:{' '}
                                {course.studentCount}
                            </div>

                            <Link
                                className={styles.secondaryButton}
                                to={`/lecturer/students?course=${course.courseOfferingId}&assign=true`}
                            >
                                <UserPlus size={18} />

                                {t('academic.assignStudents')}
                            </Link>

                            <Link
                                className={styles.primaryButton}
                                to={`/lecturer/students?course=${course.courseOfferingId}`}
                            >
                                {t('academic.manage')}
                            </Link>
                        </article>
                    ))}
                </div>
            </AcademicState>
        </section>
    );
};