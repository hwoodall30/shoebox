/** Environment for the app under test. Uses its own database, never the development one. */
export const testEnv = {
	DATABASE_URL:
		process.env.TEST_DATABASE_URL ?? 'postgres://postgres:postgres@localhost:5432/shoebox_test',
	BETTER_AUTH_SECRET: 'test-only-secret-that-is-long-enough-to-use',
	BETTER_AUTH_URL: 'http://127.0.0.1:4173',
	GOOGLE_CLIENT_ID: 'test-client-id',
	GOOGLE_CLIENT_SECRET: 'test-client-secret'
};
