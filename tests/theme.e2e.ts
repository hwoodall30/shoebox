import { expect, test } from '@playwright/test';

test('header theme toggle follows the system and persists a selection', async ({ page }) => {
	await page.emulateMedia({ colorScheme: 'dark' });
	await page.goto('/');
	const root = page.locator('html');
	const toggle = page.getByRole('banner').getByRole('button', { name: 'Toggle theme' });

	await expect(root).toHaveClass(/dark/);
	await toggle.click();
	await expect(root).not.toHaveClass(/dark/);
	await page.reload();
	await expect(root).not.toHaveClass(/dark/);

	await toggle.click();
	await expect(root).toHaveClass(/dark/);
	await page.reload();
	await expect(root).toHaveClass(/dark/);
});
