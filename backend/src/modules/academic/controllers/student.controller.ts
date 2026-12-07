import type { RequestHandler } from 'express';

import { getUserId } from '../../../utils/getUserId.js';
import * as studentService from '../services/student.service.js';

export const getProfile: RequestHandler = async (_req, res) => {
    const result = await studentService.getProfile(
        getUserId(res.locals)
    );

    res.json(result);
};

export const getCourses: RequestHandler = async (_req, res) => {
    const result = await studentService.getCourses(
        getUserId(res.locals)
    );

    res.json(result);
};

export const getExams: RequestHandler = async (_req, res) => {
    const result = await studentService.getExams(
        getUserId(res.locals)
    );

    res.json(result);
};