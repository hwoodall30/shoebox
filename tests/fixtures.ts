import { randomUUID } from 'node:crypto';
import { drizzleAdapter } from '@better-auth/drizzle-adapter';
import { test as base } from '@playwright/test';
import { betterAuth } from 'better-auth';
import { testUtils } from 'better-auth/plugins';
import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from '../src/lib/server/db/schema.js';
import { testEnv } from './test-env.js';

export { expect, type Page } from '@playwright/test';

type TestUser = { id: string; name: string; email: string };
type CreateSession = () => Promise<{
	user: TestUser;
	cookies: { name: string; value: string; domain: string; path: string }[];
}>;

/** Signed-out browser, plus `createSession` to store a new user and session in the database. */
export const signedOutTest = base.extend<object, { createSession: CreateSession }>({
	createSession: [
		// eslint-disable-next-line no-empty-pattern -- Playwright requires a destructured argument.
		async ({}, use) => {
			const client = postgres(testEnv.DATABASE_URL, { max: 1 });
			// Test-only instance: it shares the app's database and secret, so its sessions are valid.
			const auth = betterAuth({
				baseURL: testEnv.BETTER_AUTH_URL,
				secret: testEnv.BETTER_AUTH_SECRET,
				database: drizzleAdapter(drizzle({ client, schema }), { provider: 'pg', schema }),
				plugins: [testUtils()]
			});
			const { test: helpers } = await auth.$context;

			await use(async () => {
				const user = await helpers.saveUser(
					helpers.createUser({ name: 'Test User', email: `${randomUUID()}@example.com` })
				);
				const cookies = await helpers.getCookies({ userId: user.id });
				return { user, cookies };
			});
			await client.end();
		},
		{ scope: 'worker' }
	]
});

/** Browser signed in as a new user. */
export const test = signedOutTest.extend<{ user: TestUser }>({
	user: [
		async ({ context, createSession }, use) => {
			const { user, cookies } = await createSession();
			await context.addCookies(cookies);
			await use(user);
		},
		{ auto: true }
	]
});
