import { drizzle } from 'drizzle-orm/postgres-js';
import { migrate } from 'drizzle-orm/postgres-js/migrator';
import postgres from 'postgres';
import { testEnv } from './test-env.js';

/** Recreates the test database from the committed migrations. */
export default async function globalSetup() {
	const url = new URL(testEnv.DATABASE_URL);
	const name = url.pathname.slice(1);
	if (!name.endsWith('_test')) {
		throw new Error(`Refusing to reset "${name}": the test database name must end in _test.`);
	}

	const adminUrl = new URL(url);
	adminUrl.pathname = '/postgres';
	const admin = postgres(adminUrl.href, { max: 1, onnotice: () => {} });
	try {
		await admin`drop database if exists ${admin(name)} with (force)`;
		await admin`create database ${admin(name)}`;
	} catch (cause) {
		throw new Error('Unable to reset the test database. Is it running? Try `bun run db:up`.', {
			cause
		});
	} finally {
		await admin.end();
	}

	const client = postgres(url.href, { max: 1, onnotice: () => {} });
	try {
		await migrate(drizzle({ client }), { migrationsFolder: 'drizzle' });
	} finally {
		await client.end();
	}
}
