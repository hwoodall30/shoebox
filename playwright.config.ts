import { defineConfig } from '@playwright/test';

export default defineConfig({
	use: { baseURL: 'http://127.0.0.1:4173', browserName: 'chromium' },
	webServer: {
		command: 'bun run build && bun run preview --host 127.0.0.1 --port 4173 --strictPort',
		url: 'http://127.0.0.1:4173',
		reuseExistingServer: false
	},
	testMatch: '**/*.e2e.{ts,js}'
});
