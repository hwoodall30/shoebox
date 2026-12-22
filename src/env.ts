import { defineEnvVars } from '@sveltejs/kit/env';

function required(value: string | undefined) {
	if (!value) throw new Error('must be set; see .env.example');
	return value;
}

// All of these are server-only and read when the app starts.
export const variables = defineEnvVars({
	DATABASE_URL: { schema: required, description: 'Postgres connection string' },
	BETTER_AUTH_SECRET: { schema: required, description: 'Signs session cookies' },
	BETTER_AUTH_URL: { schema: required, description: 'Public origin of this app' },
	GOOGLE_CLIENT_ID: { schema: required },
	GOOGLE_CLIENT_SECRET: { schema: required }
});
