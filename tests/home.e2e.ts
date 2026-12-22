import { expect, test } from '@playwright/test';

test('home page loads without browser errors', async ({ page }) => {
	const errors: string[] = [];
	page.on('pageerror', (error) => errors.push(error.message));
	const response = await page.goto('/');
	expect(response?.status()).toBe(200);
	await expect(page).toHaveTitle('New project');
	await expect(page.getByRole('heading', { name: 'New project', level: 1 })).toBeVisible();
	expect(errors).toEqual([]);
});
