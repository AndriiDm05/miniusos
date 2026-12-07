// Plik z komponentem React do wyświetlania tabeli ocen, obsługującym listę kursów studenta, formatowanie ocen oraz tłumaczenia dla nagłówków tabeli.

import { useTranslation } from 'react-i18next';
import type { StudentCourse } from '../../types/academic.types';
import { GradeStatus } from './GradeStatus';
import styles from './AcademicComponents.module.css';

interface GradesTableProps {
    courses: StudentCourse[];
}

export const GradesTable = ({
    courses
}: GradesTableProps) => {
    const { t } = useTranslation();

    const formatGrade = (grade: number | null) => {
        return grade === null
            ? '—'
            : Number(grade).toFixed(1);
    };

    return (
        <div className={styles.tableWrapper}>
            <table className={styles.table}>
                <thead>
                    <tr>
                        <th>{t('academic.course')}</th>
                        <th>ECTS</th>
                        <th>{t('academic.first')}</th>
                        <th>{t('academic.second')}</th>
                        <th>{t('academic.status')}</th>
                    </tr>
                </thead>

                <tbody>
                    {courses.map(course => (
                        <tr key={course.enrollmentId}>
                            <td>
                                <div className={styles.courseName}>
                                    {course.name}
                                </div>

                                <small className={styles.courseCode}>
                                    {course.code}
                                </small>
                            </td>

                            <td>{course.ects}</td>

                            <td>
                                {formatGrade(course.grade1)}
                            </td>

                            <td>
                                {formatGrade(course.grade2)}
                            </td>

                            <td>
                                <GradeStatus
                                    status={course.status}
                                />
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};