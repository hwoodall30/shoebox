import { APIError } from 'better-auth/api';
import { getRequestEvent } from '$app/server';
import { attempt } from '#lib/helpers/attempt.js';
import { auth, type Session } from './auth.js';

/**
 * Verifies the current request's session cookie. Missing, invalid, and expired sessions succeed
 * with `null`; an error means the session could not be checked. better-auth logs the cause and
 * clears stale cookies.
 */
export function getSession() {
	const { request } = getRequestEvent();

	return attempt<string, Session | null>(async () => {
		try {
			return await auth.api.getSession({ headers: request.headers });
		} catch (error) {
			// Thrown when the session is deleted while it is being refreshed.
			if (error instanceof APIError && error.status === 'UNAUTHORIZED') return null;
			throw error;
		}
	});
}
