import { isHttpError } from '@sveltejs/kit';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { guardQuery, requireAccess, requireUser } from './remote-guards.js';

const locals = vi.hoisted(() => ({ session: null as { user: { id: string } } | null }));
vi.mock('$app/server', () => ({ getRequestEvent: () => ({ locals }) }));

function thrownBy(run: () => unknown) {
	try {
		run();
	} catch (error) {
		return error;
	}
}

describe('remote guards', () => {
	beforeEach(() => {
		locals.session = null;
	});

	it.each([
		['requireUser', requireUser],
		['requireAccess', requireAccess]
	])('%s raises a 401 when signed out and returns the user when signed in', (_, guard) => {
		expect(isHttpError(thrownBy(guard), 401)).toBe(true);
		locals.session = { user: { id: 'a' } };
		expect(guard().id).toBe('a');
	});

	it('guardQuery never runs the handler when signed out', () => {
		const handler = vi.fn();
		expect(
			isHttpError(
				thrownBy(() => guardQuery(handler)('input')),
				401
			)
		).toBe(true);
		expect(handler).not.toHaveBeenCalled();
	});

	it('guardQuery resolves the user on every call', () => {
		const query = guardQuery((input: string, user) => `${input}:${user.id}`);
		locals.session = { user: { id: 'a' } };
		expect(query('x')).toBe('x:a');
		locals.session = { user: { id: 'b' } };
		expect(query('x')).toBe('x:b');
	});
});
