import { spawnSync } from 'node:child_process';
import path from 'node:path';

// Degrade rather than invent dates: a shallow checkout, missing git metadata,
// failed command, or untracked page cannot establish its full-history date.
// This is deliberately separate from Starlight's lastUpdated (sidebar UI).
export function getGitModifiedDate(file) {
	if (!file) return undefined;
	const cwd = path.dirname(path.resolve(file));
	const shallow = spawnSync('git', ['rev-parse', '--is-shallow-repository'], { cwd, encoding: 'utf8' });
	if (shallow.status !== 0 || shallow.stdout.trim() !== 'false') return undefined;
	const result = spawnSync('git', ['log', '-1', '--format=%cI', '--', path.basename(file)], { cwd, encoding: 'utf8' });
	if (result.status !== 0) return undefined;
	const value = result.stdout.trim();
	if (!/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:Z|[+-]\d\d:\d\d)$/.test(value)) return undefined;
	const date = new Date(value);
	return Number.isFinite(date.getTime()) ? date : undefined;
}
