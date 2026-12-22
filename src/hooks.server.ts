import { building } from '$app/env';
import { error, redirect } from '@sveltejs/kit';
import type { Handle } from '@sveltejs/kit/hooks';
import { svelteKitHandler } from 'better-auth/svelte-kit';
import { auth } from '#lib/server/auth.js';
import { getSession } from '#lib/server/session.js';

export const handle: Handle = async ({ event, resolve }) => {
	event.locals.session = null;

	// Unmatched paths, including better-auth's own /api/auth endpoints, need no session.
	if (!building && (event.route.id !== null || event.isRemoteRequest)) {
		const result = await getSession();
		if (result.error !== null) error(503, 'Unable to verify session. Please try again.');
		event.locals.session = result.data;
	}

	// Remote functions enforce access themselves; see $lib/server/remote-guards.
	if (!event.isRemoteRequest) {
		const signedIn = event.locals.session !== null;
		if (event.route.id === '/login' && signedIn) redirect(303, '/');
		if (event.route.id?.startsWith('/(authenticated)') && !signedIn) redirect(303, '/login');
	}

	return svelteKitHandler({ auth, event, resolve, building });
};
