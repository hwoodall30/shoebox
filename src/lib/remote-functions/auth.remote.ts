import { redirect } from '@sveltejs/kit';
import { form, getRequestEvent } from '$app/server';
import { attempt } from '#lib/helpers/attempt.js';
import { auth } from '#lib/server/auth.js';

/** Public: starts the Google sign-in flow. The first sign-in creates the account. */
export const signInWithGoogle = form(async () => {
	const { request } = getRequestEvent();
	const result = await attempt<string, { url?: string }>(() =>
		auth.api.signInSocial({
			body: { provider: 'google', callbackURL: '/', errorCallbackURL: '/login' },
			headers: request.headers
		})
	);

	if (result.error !== null || !result.data.url) {
		return { error: 'Unable to start sign-in. Please try again.' } as const;
	}

	redirect(303, result.data.url, { external: ['https://accounts.google.com'] });
});

/** Ends the current session. Safe to call when already signed out. */
export const signOut = form(async () => {
	const { request } = getRequestEvent();
	const result = await attempt<string, unknown>(() =>
		auth.api.signOut({ headers: request.headers })
	);

	if (result.error !== null) {
		return { error: 'Unable to sign out. Please try again.' } as const;
	}

	redirect(303, '/login');
});
