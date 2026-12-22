import { cpSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, dirname, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkRuntime, run } from './runtime.mjs';
import { refresh } from './refresh.mjs';

const source = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const excluded = new Set([
	'.git',
	'node_modules',
	'.svelte-kit',
	'build',
	'.output',
	'.vercel',
	'.netlify',
	'.wrangler',
	'.scratch',
	'test-results',
	'playwright-report',
	'.DS_Store'
]);

try {
	if (process.argv.length !== 3) throw new Error('Usage: bun run create-project ../my-app');
	const destination = resolve(process.argv[2]);
	const name = basename(destination);
	if (!/^[a-z0-9][a-z0-9-]*$/.test(name))
		throw new Error('Use a lowercase directory name containing letters, numbers, and hyphens.');
	if (existsSync(destination))
		throw new Error('Destination already exists; choose a new directory.');
	if (destination.startsWith(source + sep))
		throw new Error('Create the project outside the starter directory.');
	checkRuntime();
	cpSync(source, destination, {
		recursive: true,
		filter: (path) =>
			relative(source, path)
				.split(sep)
				.every((part) => !excluded.has(part) && !part.startsWith('.env'))
	});
	const manifestPath = resolve(destination, 'package.json');
	const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
	manifest.name = name;
	writeFileSync(manifestPath, `${JSON.stringify(manifest, null, '\t')}\n`);
	console.log(`Created ${destination}. Refreshing dependencies and validating...`);
	refresh(destination);
	run('git', ['init', '-b', 'main'], destination);
	console.log(
		`Ready: ${destination}\nRun bun run dev in that directory. No remote or commits were created.`
	);
} catch (error) {
	console.error(
		`Setup incomplete: ${error.message}\nAny created files are retained for inspection and fixes.`
	);
	process.exitCode = 1;
}
