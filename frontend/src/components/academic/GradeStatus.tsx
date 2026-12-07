// Plik z komponentem React do wyświetlania statusu oceny, obsługującym różne statusy ocen i tłumaczenia dla każdego z nich.

import { useTranslation } from 'react-i18next';
import styles from './AcademicComponents.module.css';

interface GradeStatusProps {
    status: string;
}

export const GradeStatus = ({
    status
}: GradeStatusProps) => {
    const { t } = useTranslation();

    const statusClasses: Record<string, string> = {
        PASSED: styles.passed,
        IN_PROGRESS: styles.inProgress,
        RETAKE: styles.retake,
        FAILED: styles.failed
    };

    return (
        <span
            className={`${styles.status} ${
                statusClasses[status] ?? ''
            }`}
        >
            {t(`academic.${status}`)}
        </span>
    );
};