import { expect, signedOutTest, test } from './fixtures.js';

const sessionCookie = 'better-auth.session_token';
const cacheCookie = 'better-auth.session_data';

signedOutTest('signed-out visitors are sent to sign in', async ({ page }) => {
	await page.goto('/');
	await expect(page).toHaveURL('/login');
	await expect(page.getByRole('heading', { name: 'Sign in to Shoebox' })).toBeVisible();
});

signedOutTest('protected page data is not served to signed-out requests', async ({ request }) => {
	const response = await request.get('/__data.json');
	expect(await response.json()).toMatchObject({ type: 'redirect', location: '/login' });
});

signedOutTest('a forged session cookie is rejected', async ({ page, context }) => {
	await context.addCookies([
		{ name: sessionCookie, value: 'forged.signature', domain: '127.0.0.1', path: '/' }
	]);
	await page.goto('/');
	await expect(page).toHaveURL('/login');
});

signedOutTest('sign-in goes to Google with this app as the callback', async ({ page }) => {
	await page.route('https://accounts.google.com/**', (route) =>
		route.fulfill({ contentType: 'text/html', body: 'Google' })
	);
	await page.goto('/login');
	await page.getByRole('button', { name: 'Continue with Google' }).click();
	await page.waitForURL('https://accounts.google.com/**');

	const params = new URL(page.url()).searchParams;
	expect(params.get('client_id')).toBe('test-client-id');
	expect(params.get('redirect_uri')).toBe('http://127.0.0.1:4173/api/auth/callback/google');
});

signedOutTest('a failed Google sign-in shows a safe message', async ({ page }) => {
	await page.goto('/login?error=access_denied');
	await expect(page.getByRole('alert')).toHaveText('Sign-in did not complete. Please try again.');
});

test('signed-in users see their account and skip the login page', async ({ page, user }) => {
	await page.goto('/login');
	await expect(page).toHaveURL('/');
	await expect(page.getByText(user.email)).toBeVisible();
});

test('the session is cached in a cookie for one minute', async ({ page, context }) => {
	await page.goto('/');
	const cookie = (await context.cookies()).find(({ name }) => name === cacheCookie);
	expect(cookie?.httpOnly).toBe(true);
	const secondsLeft = cookie!.expires - Date.now() / 1000;
	expect(secondsLeft).toBeGreaterThan(30);
	expect(secondsLeft).toBeLessThanOrEqual(61);
});

test('signing out ends the session on the server', async ({ page, context }) => {
	await page.goto('/');
	const before = (await context.cookies()).filter(({ name }) => name === sessionCookie);
	expect(before).toHaveLength(1);

	await page.getByRole('button', { name: 'Sign out' }).click();
	await expect(page).toHaveURL('/login');
	const names = (await context.cookies()).map(({ name }) => name);
	expect(names).not.toContain(sessionCookie);
	expect(names).not.toContain(cacheCookie);

	// Replaying the old cookie must not restore access.
	await context.addCookies(before);
	await page.goto('/');
	await expect(page).toHaveURL('/login');
});
