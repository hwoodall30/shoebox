import { expect, test, type Page } from '@playwright/test';

/** How far the document scrolls sideways after `target` gets one long unbroken, truncated line. */
async function sidewaysOverflow(page: Page, target: string) {
	await page.goto('/');
	await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
	return page.evaluate((target) => {
		const line = document.createElement('p');
		line.textContent = 'A'.repeat(400);
		line.style.cssText = 'white-space: nowrap; overflow: hidden; text-overflow: ellipsis';
		document.querySelector(target)!.append(line);
		return document.scrollingElement!.scrollWidth - innerWidth;
	}, target);
}

for (const [name, viewport] of [
	['phone', { width: 390, height: 844 }],
	['desktop', { width: 1280, height: 800 }]
] as const) {
	for (const [where, target] of [
		['page', 'main > div > *'],
		['header', 'header']
	] as const) {
		test(`long ${where} content truncates instead of widening the page (${name})`, async ({
			page
		}) => {
			await page.setViewportSize(viewport);
			expect(await sidewaysOverflow(page, target)).toBe(0);
		});
	}
}

test('short pages fill the area below the header', async ({ page }) => {
	await page.setViewportSize({ width: 1280, height: 800 });
	await page.goto('/');
	await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
	const sizes = await page.evaluate(() => ({
		header: document.querySelector('header')!.getBoundingClientRect().height,
		content: document.querySelector('main > div')!.getBoundingClientRect().height,
		scrollable: document.scrollingElement!.scrollHeight - innerHeight
	}));
	expect(sizes.header + sizes.content).toBe(800);
	expect(sizes.scrollable).toBe(0);
});

test('header stays at the top while a tall page scrolls the document', async ({ page }) => {
	await page.goto('/');
	await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
	await page.evaluate(() => {
		document.querySelector<HTMLElement>('main > div > *')!.style.height = '3000px';
		window.scrollTo(0, document.documentElement.scrollHeight);
	});
	await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(2000);
	expect(await page.locator('header').evaluate((el) => el.getBoundingClientRect().top)).toBe(0);
});
