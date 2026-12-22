import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkRuntime, run } from './runtime.mjs';

export function refresh(root) {
	const version = checkRuntime();
	const current = JSON.parse(readFileSync(resolve(root, 'package.json'), 'utf8'));
	const packages = Object.keys({ ...current.dependencies, ...current.devDependencies }).filter(
		(name) => name !== 'typescript'
	);
	// SvelteKit's config loader currently needs the TypeScript 6 compiler API.
	run('bun', ['update', '--latest', ...packages], root);
	run('bun', ['update', 'typescript'], root);
	const manifestPath = resolve(root, 'package.json');
	const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
	for (const [name, range] of Object.entries({
		...manifest.dependencies,
		...manifest.devDependencies
	})) {
		if (/\d+\.\d+\.\d+-/.test(range)) {
			throw new Error(
				`${name} resolved to a prerelease (${range}); choose a stable release before continuing.`
			);
		}
	}
	manifest.packageManager = `bun@${version}`;
	writeFileSync(manifestPath, `${JSON.stringify(manifest, null, '\t')}\n`);
	run('bun', ['x', '--no-install', 'prettier', '--write', 'package.json'], root);
	run('bun', ['x', '--no-install', 'playwright', 'install', 'chromium'], root);
	run('bun', ['run', 'validate'], root);
	console.log(
		'Validation passed. Review update output for peer-dependency warnings before committing the manifest and lockfile.'
	);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
	try {
		refresh(resolve(dirname(fileURLToPath(import.meta.url)), '..'));
	} catch (error) {
		console.error(
			`Refresh incomplete: ${error.message}\nFiles remain available for migration fixes. Rerun bun run validate after fixing them.`
		);
		process.exitCode = 1;
	}
}
