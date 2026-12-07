import type { RequestHandler } from 'express';

import { getUserId } from '../../../utils/getUserId.js';
import { uuidSchema } from '../academic.schema.js';

import * as lecturerService from '../services/lecturer.service.js';

export const getProfile: RequestHandler = async (_req, res) => {
    const result = await lecturerService.getProfile(
        getUserId(res.locals)
    );

    res.json(result);
};

export const getStudents: RequestHandler = async (req, res) => {
    const offeringId =
        req.query.courseOfferingId === undefined
            ? null
            : uuidSchema.parse(req.query.courseOfferingId);

    const result = await lecturerService.getStudents(
        getUserId(res.locals),
        offeringId
    );

    res.json(result);
};