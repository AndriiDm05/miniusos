// Plik z komponentem React do wyświetlania stanu akademickiego, obsługującym różne stany (ładowanie, błąd, brak danych) oraz dzieci komponentu.

import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { LoaderCircle, AlertCircle, Inbox } from 'lucide-react';
import styles from './AcademicComponents.module.css';

interface AcademicStateProps {
    loading: boolean;
    error: string | null;
    empty?: boolean;
    onRetry?: () => void;
    children: ReactNode;
}

export const AcademicState = ({
    loading,
    error,
    empty = false,
    onRetry,
    children
}: AcademicStateProps) => {
    const { t } = useTranslation();

    if (loading) {
        return (
            <div className={styles.state} role="status">
                <LoaderCircle
                    size={32}
                    className={styles.spinner}
                />

                <p>{t('academic.loading')}</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className={styles.state} role="alert">
                <AlertCircle
                    size={32}
                    className={styles.errorIcon}
                />

                <p>{t('academic.error')}</p>

                <small>{error}</small>

                {onRetry && (
                    <button
                        type="button"
                        className={styles.button}
                        onClick={onRetry}
                    >
                        {t('academic.retry')}
                    </button>
                )}
            </div>
        );
    }

    if (empty) {
        return (
            <div className={styles.state}>
                <Inbox size={32} />

                <p>{t('academic.empty')}</p>
            </div>
        );
    }

    return <>{children}</>;
};