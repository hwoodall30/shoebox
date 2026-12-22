import { defineConfig } from '@playwright/test';
import { testEnv } from './tests/test-env.js';

export default defineConfig({
	globalSetup: './tests/global-setup.ts',
	use: { baseURL: testEnv.BETTER_AUTH_URL, browserName: 'chromium' },
	webServer: {
		command: 'bun run build && bun run preview --host 127.0.0.1 --port 4173 --strictPort',
		url: `${testEnv.BETTER_AUTH_URL}/login`,
		env: testEnv,
		reuseExistingServer: false
	},
	testMatch: '**/*.e2e.{ts,js}'
});
