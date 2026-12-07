import type { PoolClient } from 'pg';
import { pool } from '../config/database.js';

// Zapewnia atomowość operacji wykonywanych w ramach jednej transakcji.
export async function withTransaction<T>(
    callback: (client: PoolClient) => Promise<T>
): Promise<T> {
    const client = await pool.connect();

    let discardClient = false;

    try {
        await client.query('BEGIN');

        const result = await callback(client);

        await client.query('COMMIT');

        return result;
    } catch (error) {
        try {
            await client.query('ROLLBACK');
        } catch (rollbackError) {
            discardClient = true;

            console.error(
                'Transaction rollback failed:',
                rollbackError
            );
        }

        throw error;
    } finally {
        client.release(discardClient);
    }
}