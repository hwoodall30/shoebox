import { requireUser } from '#lib/server/remote-guards.js';
import type { LayoutServerLoad } from './$types';

// Only the fields the interface displays; the session itself stays on the server.
export const load: LayoutServerLoad = () => {
	const { name, email } = requireUser();
	return { user: { name, email } };
};
