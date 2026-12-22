import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import { DATABASE_URL } from '$app/env/private';
import * as schema from './schema.js';

// Connects on the first query. Idle connections close, so dev reloads do not accumulate them.
const client = postgres(DATABASE_URL, { idle_timeout: 20 });

export const db = drizzle({ client, schema });
