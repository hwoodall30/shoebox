# SvelteKit starter

A minimal home page with SvelteKit, Svelte, TypeScript, Tailwind CSS, neutral shadcn-svelte UI primitives, ESLint, Prettier, Vitest, and Playwright. Async components and remote functions are enabled; their usage conventions and examples live in `agent-docs/`. These settings remain in place during dependency refreshes and can be updated manually as the features evolve. Postgres is accessed through Drizzle, and better-auth provides Google sign-in. Hosting is not configured yet.

## Local setup

Requires Docker.

1. Run `bun install`, then copy `.env.example` to `.env` and fill it in. The file explains each value.
2. In Google Cloud Console, create a **Web application** OAuth client with the redirect URI `http://localhost:5173/api/auth/callback/google`, and put its ID and secret in `.env`.
3. Start and migrate the database, then run the app:

```sh
bun run db:up
bun run db:migrate
bun run dev
```

Open the app at `http://localhost:5173`; sign-in does not work from another hostname or port.

After editing `src/lib/server/db/schema.ts`, run `bun run db:generate`, review the SQL in `drizzle/`, and run `bun run db:migrate`. `bun run db:studio` opens a data browser.

## Create a project

Use stable Bun 1.3.14 or newer, Node 22.13 or newer, and Git. Prefer a currently supported Node LTS release. The creator checks the minimum runtime versions; future dependency upgrades may require newer runtimes.

From this directory:

```sh
bun run create-project ../my-app
```

The destination must be new, outside the starter, and use lowercase letters, numbers, and hyphens. The script copies source and tooling, excludes Git history, dependencies, build output, environment files, and task records, and names the package after the destination directory.

It then updates dependencies, downloads Chromium for the smoke test, runs validation, and initializes a local Git repository on `main`. It creates no commit or remote and never pushes. Network access is needed for dependency and browser downloads.

After successful setup:

```sh
cd ../my-app
bun run dev
```

The page deliberately remains a generic placeholder. Customize its title, description, and content when starting the app.

## Refresh dependencies

To refresh this starter or a generated project:

```sh
bun run refresh
```

This updates direct dependencies to their latest releases (including new majors), except TypeScript, records the Bun version used, rejects prerelease version ranges, installs the test browser, and validates. The registry's `latest` tag is the update target; it is not a guarantee of compatibility or stability. Review peer-dependency warnings and release migration notes. Transitive packages remain subject to their parents' dependency ranges.

An unsuccessful refresh exits with an error and leaves the files available for fixes. Resolve migration or runtime requirements and rerun `bun run validate`. After a successful refresh, review and commit `package.json` and `bun.lock` together. Keep the lockfile as the reproducible baseline; ordinary `bun install` is not the refresh workflow.

A package update does not update copied UI component source, project configuration, or agent skills. Review those separately when upstream conventions change. Refreshing the starter affects future copies; existing projects are independent.

## Validation

```sh
bun install --frozen-lockfile
bunx playwright install chromium
bun run validate
```

Validation needs the local database running (`bun run db:up`). Browser tests recreate a separate `shoebox_test` database and never touch development data.

Validation runs type checking, formatting/lint checks, unit tests, and a browser smoke test against a production build. There are no unit tests initially; the home-page smoke test verifies the response, title, heading, and browser errors. Update it when you customize the page.

`bun run build` builds separately. Choose a deployment adapter when you choose hosting; adapter-auto is retained as the starting point.

## Current compatibility constraint

TypeScript stays within `^6.0.3`: TypeScript 7.0.2 removes the `ts.sys` API used by the current SvelteKit configuration loader. The refresh script updates TypeScript within its declared range and excludes it from major upgrades. Once SvelteKit and the lint/check tooling support TypeScript 7, remove that exception in `scripts/refresh.mjs` and validate the upgrade. Other packages still target `latest`.
