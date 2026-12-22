import { expect, test, type Page } from '@playwright/test';

const desktop = { width: 1100, height: 700 };
const phone = { width: 390, height: 700 };

const sidebar = (page: Page) => page.locator('[data-slot="sidebar"]');
const trigger = (page: Page) => page.locator('[data-slot="sidebar-trigger"]');
const mainLeft = (page: Page) =>
	page.locator('main').evaluate((el) => el.getBoundingClientRect().left);
const panelRight = (page: Page) =>
	page.locator('[data-slot="sidebar-inner"]').evaluate((el) => el.getBoundingClientRect().right);

test('floating sidebar hides fully and reopens from the trigger, shortcut, and rail', async ({
	page
}) => {
	await page.setViewportSize(desktop);
	await page.goto('/');
	await expect(sidebar(page)).toHaveAttribute('data-variant', 'floating');
	await expect(sidebar(page)).toHaveAttribute('data-state', 'expanded');
	expect(await mainLeft(page)).toBe(256);

	await trigger(page).click();
	await expect(sidebar(page)).toHaveAttribute('data-state', 'collapsed');
	await expect.poll(() => mainLeft(page)).toBe(0);
	await expect.poll(() => panelRight(page)).toBeLessThanOrEqual(0);

	await page.keyboard.press('Control+b');
	await expect.poll(() => mainLeft(page)).toBe(256);

	const rail = page.locator('[data-slot="sidebar-rail"]');
	await rail.click();
	await expect.poll(() => mainLeft(page)).toBe(0);
	await rail.click();
	await expect.poll(() => mainLeft(page)).toBe(256);
});

test('submenus expand and collapse, and the current page is marked', async ({ page }) => {
	await page.setViewportSize(desktop);
	await page.goto('/');
	const nav = page.getByRole('navigation', { name: 'Main' });
	await expect(nav.getByRole('link', { name: 'Home' })).toHaveAttribute('aria-current', 'page');

	const library = nav.getByRole('button', { name: 'Library' });
	const child = nav.getByRole('link', { name: 'Archived' });
	await expect(library).toHaveAttribute('aria-expanded', 'false');
	await expect(child).toBeHidden();
	await library.click();
	await expect(library).toHaveAttribute('aria-expanded', 'true');
	await expect(child).toBeVisible();
	await expect(library.locator('svg').last()).toHaveCSS('rotate', '90deg');
	await library.click();
	await expect(child).toBeHidden();
});

test('sidebar navigation scrolls independently of the document', async ({ page }) => {
	await page.setViewportSize({ width: 1100, height: 200 });
	await page.goto('/');
	await page.getByRole('button', { name: 'Library' }).click();
	const content = page.locator('[data-slot="sidebar-content"]');
	await expect(page.getByRole('link', { name: 'Archived' })).toBeVisible();
	await content.evaluate((el) => {
		el.scrollTop = 50;
	});
	expect(await content.evaluate((el) => el.scrollTop)).toBeGreaterThan(0);
	expect(await page.evaluate(() => window.scrollY)).toBe(0);
});

test('links in the hidden desktop sidebar are not focusable', async ({ page }) => {
	await page.setViewportSize(desktop);
	await page.goto('/');
	const home = page.locator('[data-slot="sidebar"] a', { hasText: 'Home' });
	await home.focus();
	await expect(home).toBeFocused();
	await trigger(page).click();
	await expect(sidebar(page)).toHaveAttribute('data-state', 'collapsed');
	await home.evaluate((el) => el.focus());
	await expect(home).not.toBeFocused();
});

test('mobile sheet closes on Escape and navigation, restores focus, and leaves desktop open', async ({
	page
}) => {
	await page.setViewportSize(phone);
	await page.goto('/');
	const dialog = page.getByRole('dialog', { name: 'Sidebar' });
	await expect(dialog).toBeHidden();

	await trigger(page).click();
	await expect(dialog).toBeVisible();
	await page.keyboard.press('Escape');
	await expect(dialog).toBeHidden();
	await expect(trigger(page)).toBeFocused();

	await trigger(page).click();
	await dialog.getByRole('link', { name: 'Home' }).click();
	await expect(dialog).toBeHidden();

	await page.setViewportSize(desktop);
	await expect(sidebar(page)).toHaveAttribute('data-state', 'expanded');
});

test('sidebar animation respects reduced motion', async ({ page }) => {
	await page.setViewportSize(desktop);
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.goto('/');
	for (const slot of ['sidebar-gap', 'sidebar-container']) {
		const part = page.locator(`[data-slot="${slot}"]`);
		await page.emulateMedia({ reducedMotion: 'reduce' });
		await expect(part).toHaveCSS('transition-property', 'none');
		await page.emulateMedia({ reducedMotion: 'no-preference' });
		await expect(part).toHaveCSS('transition-duration', '0.2s');
	}
});
