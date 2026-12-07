import type { RequestHandler } from 'express';
import { z } from 'zod';

import { ApiError } from '../utils/ApiError.js';

// Wspólna obsługa błędów zwracanych przez kontrolery.
export const asyncHandler = (
    handler: RequestHandler
): RequestHandler => {
    return async (req, res, next) => {
        try {
            await handler(req, res, next);
        } catch (error) {
            if (res.headersSent) {
                next(error);
                return;
            }

            if (error instanceof ApiError) {
                res.status(error.status).json({
                    message: error.message
                });

                return;
            }

            if (error instanceof z.ZodError) {
                res.status(400).json({
                    message: 'Invalid input',
                    issues: error.issues
                });

                return;
            }

            const databaseError = error as {
                code?: string;
            };

            if (databaseError?.code === '23505') {
                res.status(409).json({
                    message: 'Record already exists'
                });

                return;
            }

            if (databaseError?.code === '23503') {
                res.status(409).json({
                    message: 'Operation conflicts with related records'
                });

                return;
            }

            console.error('Academic API error:', error);

            res.status(500).json({
                message: 'Internal server error'
            });
        }
    };
};