import { error } from '@sveltejs/kit';
import { getRequestEvent } from '$app/server';
import type { User } from './auth.js';

/** Returns the signed-in user or raises a 401. Use for account and billing operations. */
export function requireUser(): User {
	const { session } = getRequestEvent().locals;
	if (session === null) error(401, 'Please sign in to continue.');
	return session.user;
}

/**
 * Returns a user allowed to use the product. Use for every product feature.
 * Being signed in is enough today; the paid-subscription check belongs here.
 */
export function requireAccess(): User {
	return requireUser();
}

/**
 * Wraps a remote query handler so it only runs for a user who passes `requireAccess`.
 * `input` is optional in the returned type so it also fits queries that take no argument.
 */
export function guardQuery<Input, Output>(
	handler: (input: Input, user: User) => Output
): (input?: Input) => Output {
	return (input) => handler(input as Input, requireAccess());
}
