import { drizzleAdapter } from '@better-auth/drizzle-adapter';
import { betterAuth } from 'better-auth';
import { sveltekitCookies } from 'better-auth/svelte-kit';
import {
	BETTER_AUTH_SECRET,
	BETTER_AUTH_URL,
	GOOGLE_CLIENT_ID,
	GOOGLE_CLIENT_SECRET
} from '$app/env/private';
import { getRequestEvent } from '$app/server';
import { db } from './db/index.js';
import * as schema from './db/schema.js';

export const auth = betterAuth({
	appName: 'Shoebox',
	baseURL: BETTER_AUTH_URL,
	secret: BETTER_AUTH_SECRET,
	database: drizzleAdapter(db, { provider: 'pg', schema }),
	socialProviders: {
		google: {
			clientId: GOOGLE_CLIENT_ID,
			clientSecret: GOOGLE_CLIENT_SECRET,
			prompt: 'select_account'
		}
	},
	session: {
		// A session revoked elsewhere can stay valid in a browser for up to maxAge.
		cookieCache: {
			enabled: true,
			maxAge: 1 * 60 // seconds
		}
	},
	// Must be the last plugin so it sees every cookie the others set.
	plugins: [sveltekitCookies(getRequestEvent)]
});

export type Session = typeof auth.$Infer.Session;
export type User = Session['user'];
