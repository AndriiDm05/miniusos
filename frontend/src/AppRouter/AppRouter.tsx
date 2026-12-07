// Plik odpowiedzialny za konfigurację routingu w aplikacji React
import { Navigate, Route, Routes } from 'react-router';

import RegisterPage from '../pages/auth/RegisterPage';
import SuccessPage from '../pages/auth/SuccessPage';
import LoginPage from '../pages/auth/LoginPage';

import { AppLayout } from '../components/layout/AppLayout/AppLayout';
import { ProtectedRoute } from '../components/ProtectedRoute';

// Strony studenta
import StudentDashboardPage from '../pages/student/StudentDashboardPage';
import { StudentCoursesPage } from '../pages/student/StudentCoursesPage';
import { StudentGradesPage } from '../pages/student/StudentGradesPage';
import { StudentExamsPage } from '../pages/student/StudentExamsPage';

// Strony wykładowcy
import LecturerDashboardPage from '../pages/lecturer/LecturerDashboardPage';
import { LecturerCoursesPage } from '../pages/lecturer/LecturerCoursesPage';
import { LecturerStudentsPage } from '../pages/lecturer/LecturerStudentsPage';

export const AppRouter = () => {
    return (
        <Routes>
            {/* Strony publiczne */}

            <Route
                path="/"
                element={<Navigate to="/login" replace />}
            />

            <Route
                path="/login"
                element={<LoginPage />}
            />

            <Route
                path="/register"
                element={<RegisterPage />}
            />

            <Route
                path="/register/success"
                element={<SuccessPage />}
            />

            {/* Strony studenta */}

            <Route
                element={
                    <ProtectedRoute allowedRoles={['STUDENT']} />
                }
            >
                <Route element={<AppLayout userRole="student" />}>
                    <Route
                        path="/student/dashboard"
                        element={<StudentDashboardPage />}
                    />

                    <Route
                        path="/student/courses"
                        element={<StudentCoursesPage />}
                    />

                    <Route
                        path="/student/grades"
                        element={<StudentGradesPage />}
                    />

                    <Route
                        path="/student/exams"
                        element={<StudentExamsPage />}
                    />
                </Route>
            </Route>

            {/* Strony wykładowcy */}

            <Route
                element={
                    <ProtectedRoute allowedRoles={['LECTURER']} />
                }
            >
                <Route element={<AppLayout userRole="lecturer" />}>
                    <Route
                        path="/lecturer/dashboard"
                        element={<LecturerDashboardPage />}
                    />

                    <Route
                        path="/lecturer/courses"
                        element={<LecturerCoursesPage />}
                    />

                    <Route
                        path="/lecturer/students"
                        element={<LecturerStudentsPage />}
                    />
                </Route>
            </Route>

            {/* Nieznane trasy */}

            <Route
                path="*"
                element={<Navigate to="/login" replace />}
            />
        </Routes>
    );
};
