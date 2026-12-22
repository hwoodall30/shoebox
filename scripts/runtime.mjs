import { spawnSync } from 'node:child_process';

export function run(command, args, cwd) {
	const result = spawnSync(command, args, { cwd, stdio: 'inherit' });
	if (result.error) throw result.error;
	if (result.status !== 0) throw new Error(`${command} ${args.join(' ')} failed.`);
}

export function checkRuntime() {
	const [major, minor] = process.versions.node.split('.').map(Number);
	if (major < 22 || (major === 22 && minor < 13)) {
		throw new Error('Use Node 22.13 or newer.');
	}
	const result = spawnSync('bun', ['--version'], { encoding: 'utf8' });
	const version = result.stdout?.trim();
	const parts = version?.split('.').map(Number);
	if (
		result.status !== 0 ||
		!/^\d+\.\d+\.\d+$/.test(version ?? '') ||
		!(parts[0] > 1 || (parts[0] === 1 && (parts[1] > 3 || (parts[1] === 3 && parts[2] >= 14))))
	) {
		throw new Error(
			'Use stable Bun 1.3.14 or newer. Upgrade Bun before creating or refreshing a project.'
		);
	}
	return version;
}
