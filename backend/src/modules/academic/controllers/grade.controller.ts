import type { RequestHandler } from 'express';

import { getUserId } from '../../../utils/getUserId.js';

import {
    uuidSchema,
    gradeCreateSchema,
    gradeUpdateSchema
} from '../academic.schema.js';

import * as gradeService from '../services/grade.service.js';

export const getGrades: RequestHandler = async (_req, res) => {
    const result = await gradeService.getGrades(
        getUserId(res.locals)
    );

    res.json(result);
};

export const getGrade: RequestHandler = async (req, res) => {
    const id = uuidSchema.parse(req.params.id);

    const result = await gradeService.getGrade(
        getUserId(res.locals),
        id
    );

    res.json(result);
};

export const createGrade: RequestHandler = async (req, res) => {
    const data = gradeCreateSchema.parse(req.body);

    const result = await gradeService.createGrade(
        getUserId(res.locals),
        data
    );

    res.status(201).json(result);
};

export const updateGrade: RequestHandler = async (req, res) => {
    const id = uuidSchema.parse(req.params.id);
    const data = gradeUpdateSchema.parse(req.body);

    const result = await gradeService.updateGrade(
        getUserId(res.locals),
        id,
        data
    );

    res.json(result);
};

export const deleteGrade: RequestHandler = async (req, res) => {
    const id = uuidSchema.parse(req.params.id);

    await gradeService.deleteGrade(
        getUserId(res.locals),
        id
    );

    res.status(204).end();
};