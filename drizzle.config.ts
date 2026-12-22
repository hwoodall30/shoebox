import { defineConfig } from 'drizzle-kit';

// `bun run` loads DATABASE_URL from .env. Generating migrations does not need it.
export default defineConfig({
	dialect: 'postgresql',
	schema: './src/lib/server/db/schema.ts',
	out: './drizzle',
	dbCredentials: { url: process.env.DATABASE_URL ?? '' },
	strict: true
});
