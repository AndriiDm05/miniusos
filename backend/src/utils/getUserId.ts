import type { AuthenticatedUser } from '../types/types.js';
import { ApiError } from './ApiError.js';

export function getUserId(
    locals: Record<string, unknown>
): string {
    const user = locals.user as AuthenticatedUser | undefined;

    if (!user?.id) {
        throw new ApiError(401, 'Unauthorized');
    }

    return user.id;
}