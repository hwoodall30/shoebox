import { expect, test } from '@playwright/test';

test('desktop sidebar toggles its grid column and scrolls its content independently', async ({
	page
}) => {
	await page.setViewportSize({ width: 1100, height: 700 });
	await page.goto('/');
	const sidebar = page.locator('aside[data-slot="sidebar"]');
	const trigger = page.getByRole('button', { name: 'Toggle sidebar' }).first();
	await expect(sidebar).toHaveAttribute('data-state', 'expanded');
	await expect(trigger).toHaveAttribute('aria-expanded', 'true');
	const initialLeft = await page.locator('main').evaluate((el) => el.getBoundingClientRect().left);
	expect(initialLeft).toBeGreaterThan(200);
	await sidebar.locator('nav').evaluate((el) => {
		el.scrollTop = 200;
	});
	expect(await sidebar.locator('nav').evaluate((el) => el.scrollTop)).toBeGreaterThan(0);
	expect(await page.evaluate(() => window.scrollY)).toBe(0);
	await trigger.click();
	await expect(trigger).toHaveAttribute('aria-expanded', 'false');
	await expect(sidebar.locator('nav')).toBeHidden();
	await expect
		.poll(() => page.locator('main').evaluate((el) => el.getBoundingClientRect().left))
		.toBe(0);
	await page.keyboard.press('Control+b');
	await expect(sidebar).toBeVisible();
	await expect.poll(() => sidebar.evaluate((el) => el.getBoundingClientRect().width)).toBe(256);
	await page.locator('[data-slot="sidebar-rail"]').click();
	await expect(sidebar.locator('nav')).toBeHidden();
	await expect(page.locator('[data-slot="sidebar-rail"]')).toBeVisible();
	await page.locator('[data-slot="sidebar-rail"]').click();
	await expect(sidebar.locator('nav')).toBeVisible();
	await expect.poll(() => sidebar.evaluate((el) => el.getBoundingClientRect().width)).toBe(256);
});

test('mobile sheet closes with Escape, restores focus, and keeps desktop state separate', async ({
	page
}) => {
	await page.setViewportSize({ width: 390, height: 700 });
	await page.goto('/');
	const trigger = page.getByRole('button', { name: 'Toggle sidebar' });
	await expect(trigger).toHaveAttribute('aria-expanded', 'false');
	await trigger.click();
	const dialog = page.getByRole('dialog', { name: 'Navigation' });
	await expect(dialog).toBeVisible();
	await expect(dialog).toHaveCSS('width', '288px');
	await expect(dialog).toHaveCSS('height', '700px');
	const navigation = dialog.locator('nav');
	await expect(navigation).toBeInViewport();
	await expect(dialog.getByText('Sidebar Footer')).toBeInViewport();
	await navigation.evaluate((element) => {
		element.scrollTop = 200;
	});
	expect(await navigation.evaluate((element) => element.scrollTop)).toBeGreaterThan(0);
	await dialog.getByRole('button', { name: 'Close', exact: true }).click();
	await expect(dialog).toBeHidden();
	await expect(trigger).toBeFocused();
	await trigger.click();
	await expect(dialog).toBeVisible();
	await page.keyboard.press('Escape');
	await expect(dialog).toBeHidden();
	await expect(trigger).toBeFocused();
	await trigger.click();
	await expect(dialog).toBeVisible();
	await page.setViewportSize({ width: 1100, height: 700 });
	await expect(dialog).toBeHidden();
	await expect(page.locator('aside')).toHaveAttribute('data-state', 'expanded');
	await page.setViewportSize({ width: 390, height: 700 });
	await expect(trigger).toHaveAttribute('aria-expanded', 'false');
});

test('sidebar animation respects reduced motion', async ({ page }) => {
	await page.setViewportSize({ width: 1100, height: 700 });
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.goto('/');
	await expect(page.locator('[data-slot="sidebar-provider"]')).toHaveCSS(
		'transition-duration',
		'0s'
	);
	await page.getByRole('button', { name: 'Toggle sidebar' }).first().click();
	await expect(page.locator('aside nav')).toBeHidden();
	await page.emulateMedia({ reducedMotion: 'no-preference' });
	await expect(page.locator('[data-slot="sidebar-provider"]')).toHaveCSS(
		'transition-property',
		'grid-template-columns'
	);
	await expect(page.locator('[data-slot="sidebar-provider"]')).toHaveCSS(
		'transition-duration',
		'0.2s'
	);
});

test('rail hover strip stays aligned beside the header and reopens from the screen edge', async ({
	page
}) => {
	await page.setViewportSize({ width: 1100, height: 700 });
	await page.goto('/');
	const rail = page.locator('[data-slot="sidebar-rail"]');
	await rail.hover();
	const bounds = await rail.boundingBox();
	if (!bounds) throw new Error('Rail is missing.');
	expect(bounds.width).toBe(8);
	for (const y of [40, 200]) {
		expect(
			await page.evaluate(
				({ x, y }) => document.elementFromPoint(x, y)?.getAttribute('data-slot'),
				{ x: bounds.x + 4, y }
			)
		).toBe('sidebar-rail');
	}
	await expect(rail).toHaveCSS(
		'background-color',
		await page.locator('aside').evaluate((el) => getComputedStyle(el).borderRightColor)
	);
	await rail.click();
	await expect(page.locator('aside nav')).toBeHidden();
	await expect.poll(() => rail.evaluate((el) => el.getBoundingClientRect().left)).toBe(0);
	for (const y of [40, 200]) {
		expect(
			await page.evaluate((y) => document.elementFromPoint(4, y)?.getAttribute('data-slot'), y)
		).toBe('sidebar-rail');
	}
	await rail.hover({ position: { x: 4, y: 40 } });
	await expect(rail).toHaveCSS(
		'background-color',
		await page.locator('aside').evaluate((el) => getComputedStyle(el).borderRightColor)
	);
	await rail.click({ position: { x: 4, y: 40 } });
	await expect(page.locator('aside nav')).toBeVisible();
});
