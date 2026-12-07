// Plik z komponentem React dla paska bocznego aplikacji, obsługującym nawigację w zależności od roli użytkownika (student lub wykładowca) oraz wylogowywanie się z aplikacji.

import { NavLink } from 'react-router';
import { useTranslation } from 'react-i18next';

import {
    LayoutDashboard,
    BookOpen,
    GraduationCap,
    CalendarDays,
    Users
} from 'lucide-react';

import type { UserRole } from '../../../types/user.types';
import { Button } from '../../ui/Button/Button';

import styles from './Sidebar.module.css';

interface SidebarProps {
    userRole: UserRole;
    onNavigate?: () => void;
    onLogout: () => Promise<void>;
}

export const Sidebar = ({
    userRole,
    onNavigate,
    onLogout
}: SidebarProps) => {
    const { t } = useTranslation();

    const studentLinks = [
        {
            path: '/student/dashboard',
            label: t('navigation.dashboard'),
            icon: LayoutDashboard
        },
        {
            path: '/student/courses',
            label: t('navigation.courses'),
            icon: BookOpen
        },
        {
            path: '/student/grades',
            label: t('navigation.grades'),
            icon: GraduationCap
        },
        {
            path: '/student/exams',
            label: t('navigation.exams'),
            icon: CalendarDays
        }
    ];

    const lecturerLinks = [
        {
            path: '/lecturer/dashboard',
            label: t('navigation.dashboard'),
            icon: LayoutDashboard
        },
        {
            path: '/lecturer/courses',
            label: t('navigation.courses'),
            icon: BookOpen
        },
        {
            path: '/lecturer/students',
            label: t('navigation.students'),
            icon: Users
        }
    ];

    const links = userRole === 'student'
        ? studentLinks
        : lecturerLinks;

    return (
        <aside className={styles.sidebar}>
            <div className={styles.brand}>
                MiniUSOS
            </div>

            <nav aria-label={t('navigation.main')}>
                {links.map(link => {
                    const Icon = link.icon;

                    return (
                        <NavLink
                            key={link.path}
                            to={link.path}
                            end
                            onClick={onNavigate}
                            className={({ isActive }) =>
                                `${styles.link} ${
                                    isActive ? styles.active : ''
                                }`
                            }
                        >
                            <Icon
                                size={20}
                                aria-hidden="true"
                            />

                            <span>{link.label}</span>
                        </NavLink>
                    );
                })}
            </nav>

            <Button
                type="button"
                className={styles.logoutButton}
                onClick={onLogout}
            >
                {t('navigation.logout')}
            </Button>
        </aside>
    );
};