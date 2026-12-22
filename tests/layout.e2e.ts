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
		['page', 'main > *'],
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
