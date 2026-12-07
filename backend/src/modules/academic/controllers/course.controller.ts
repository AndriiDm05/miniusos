import type { RequestHandler } from 'express';

import { getUserId } from '../../../utils/getUserId.js';

import {
    uuidSchema,
    courseCreateSchema,
    courseUpdateSchema,
    enrollmentCreateSchema,
    studentSearchSchema
} from '../academic.schema.js';

import * as courseService from '../services/course.service.js';

export const getSemesters: RequestHandler = async (_req, res) => {
    const result = await courseService.getSemesters();

    res.json(result);
};

export const getCourses: RequestHandler = async (_req, res) => {
    const result = await courseService.getCourses(
        getUserId(res.locals)
    );

    res.json(result);
};

export const createCourse: RequestHandler = async (req, res) => {
    const data = courseCreateSchema.parse(req.body);

    const result = await courseService.createCourse(
        getUserId(res.locals),
        data
    );

    res.status(201).json(result);
};

export const updateCourse: RequestHandler = async (req, res) => {
    const offeringId = uuidSchema.parse(req.params.id);
    const data = courseUpdateSchema.parse(req.body);

    const result = await courseService.updateCourse(
        getUserId(res.locals),
        offeringId,
        data
    );

    res.json(result);
};

export const deleteCourse: RequestHandler = async (req, res) => {
    const offeringId = uuidSchema.parse(req.params.id);

    await courseService.deleteCourse(
        getUserId(res.locals),
        offeringId
    );

    res.status(204).end();
};

export const getAvailableStudents: RequestHandler = async (req, res) => {
    const offeringId = uuidSchema.parse(req.params.id);
    const search = studentSearchSchema.parse(req.query.search);

    const result = await courseService.getAvailableStudents(
        getUserId(res.locals),
        offeringId,
        search
    );

    res.json(result);
};

export const createEnrollment: RequestHandler = async (req, res) => {
    const offeringId = uuidSchema.parse(req.params.id);
    const data = enrollmentCreateSchema.parse(req.body);

    const result = await courseService.createEnrollment(
        getUserId(res.locals),
        offeringId,
        data
    );

    res.status(201).json(result);
};

export const deleteEnrollment: RequestHandler = async (req, res) => {
    const offeringId = uuidSchema.parse(req.params.id);

    const enrollmentId = uuidSchema.parse(
        req.params.enrollmentId
    );

    await courseService.deleteEnrollment(
        getUserId(res.locals),
        offeringId,
        enrollmentId
    );

    res.status(204).end();
};