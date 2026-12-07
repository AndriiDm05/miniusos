import { Router } from 'express';

import {
    authenticate,
    authorizeRole
} from '../../middleware/auth.middleware.js';

import { asyncHandler } from '../../middleware/asyncHandler.js';

import * as studentController from './controllers/student.controller.js';
import * as lecturerController from './controllers/lecturer.controller.js';
import * as courseController from './controllers/course.controller.js';
import * as gradeController from './controllers/grade.controller.js';

export const academicRouter = Router();

academicRouter.use(authenticate);

const student = authorizeRole('STUDENT');
const lecturer = authorizeRole('LECTURER');

// Semesters

academicRouter.get(
    '/semesters',
    asyncHandler(courseController.getSemesters)
);

// Student

academicRouter.get(
    '/student/profile',
    student,
    asyncHandler(studentController.getProfile)
);

academicRouter.get(
    '/student/courses',
    student,
    asyncHandler(studentController.getCourses)
);

academicRouter.get(
    '/student/grades',
    student,
    asyncHandler(studentController.getCourses)
);

academicRouter.get(
    '/student/exams',
    student,
    asyncHandler(studentController.getExams)
);

// Lecturer

academicRouter.get(
    '/lecturer/profile',
    lecturer,
    asyncHandler(lecturerController.getProfile)
);

academicRouter.get(
    '/lecturer/students',
    lecturer,
    asyncHandler(lecturerController.getStudents)
);

// Courses

academicRouter.get(
    '/lecturer/courses',
    lecturer,
    asyncHandler(courseController.getCourses)
);

academicRouter.post(
    '/lecturer/courses',
    lecturer,
    asyncHandler(courseController.createCourse)
);

academicRouter.patch(
    '/lecturer/courses/:id',
    lecturer,
    asyncHandler(courseController.updateCourse)
);

academicRouter.delete(
    '/lecturer/courses/:id',
    lecturer,
    asyncHandler(courseController.deleteCourse)
);

// Enrollments

academicRouter.get(
    '/lecturer/courses/:id/available-students',
    lecturer,
    asyncHandler(courseController.getAvailableStudents)
);

academicRouter.post(
    '/lecturer/courses/:id/enrollments',
    lecturer,
    asyncHandler(courseController.createEnrollment)
);

academicRouter.delete(
    '/lecturer/courses/:id/enrollments/:enrollmentId',
    lecturer,
    asyncHandler(courseController.deleteEnrollment)
);

// Grades

academicRouter.get(
    '/grades',
    lecturer,
    asyncHandler(gradeController.getGrades)
);

academicRouter.get(
    '/grades/:id',
    lecturer,
    asyncHandler(gradeController.getGrade)
);

academicRouter.post(
    '/grades',
    lecturer,
    asyncHandler(gradeController.createGrade)
);

academicRouter.patch(
    '/grades/:id',
    lecturer,
    asyncHandler(gradeController.updateGrade)
);

academicRouter.delete(
    '/grades/:id',
    lecturer,
    asyncHandler(gradeController.deleteGrade)
);