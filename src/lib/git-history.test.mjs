import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { getGitModifiedDate } from './git-history.js';

const historyScript = new URL('../../scripts/ensure-git-history.mjs', import.meta.url).pathname;

function fixture() {
	const dir = mkdtempSync(path.join(tmpdir(), 'docs-history-'));
	const origin = path.join(dir, 'origin');
	const git = (cwd, ...args) => {
		const result = spawnSync('git', args, { cwd, encoding: 'utf8' });
		assert.equal(result.status, 0, result.stderr);
		return result.stdout.trim();
	};
	git(dir, 'init', '-q', origin);
	git(origin, 'config', 'uploadpack.allowFilter', 'true');
	let parent;
	// A later commit can have an older clock. Use git's latest change, not the
	// maximum timestamp seen anywhere in the file's history.
	for (const [i, date] of ['2026-02-01T00:00:00Z', '2026-01-01T00:00:00Z', '2026-03-01T00:00:00Z'].entries()) {
		writeFileSync(path.join(origin, i < 2 ? 'old.md' : 'new.md'), `# Revision ${i}\n`);
		git(origin, 'add', '.');
		// Synthetic objects keep this fixture independent of the developer's
		// or CI runner's identity, without setting any Git identity config.
		const tree = git(origin, 'write-tree');
		const ident = `Fixture <fixture@example.invalid> ${Date.parse(date) / 1000} +0000`;
		const object = `tree ${tree}\n${parent ? `parent ${parent}\n` : ''}author ${ident}\ncommitter ${ident}\n\npage ${i}\n`;
		const commit = spawnSync('git', ['hash-object', '-t', 'commit', '-w', '--stdin'], {
			cwd: origin, encoding: 'utf8', input: object,
		});
		assert.equal(commit.status, 0, commit.stderr);
		parent = commit.stdout.trim();
		git(origin, 'update-ref', 'HEAD', parent);
	}
	return { dir, origin, git };
}

test('full-history dates equal git log, not the newest clock or filesystem time', () => {
	const { origin, git } = fixture();
	assert.equal(getGitModifiedDate(path.join(origin, 'old.md'))?.toISOString(),
		new Date(git(origin, 'log', '-1', '--format=%cI', '--', 'old.md')).toISOString());
	assert.equal(getGitModifiedDate(path.join(origin, 'old.md'))?.toISOString(), '2026-01-01T00:00:00.000Z');
	assert.equal(getGitModifiedDate(path.join(origin, 'missing.md')), undefined);
	assert.equal(getGitModifiedDate(path.join(tmpdir(), 'not-a-repo.md')), undefined);
});

test('unavailable history degrades without emitting shallow fallback dates', () => {
	const { dir, origin, git } = fixture();
	const clone = path.join(dir, 'clone');
	git(dir, 'clone', '-q', '--depth', '1', `file://${origin}`, clone);
	git(clone, 'remote', 'set-url', 'origin', path.join(dir, 'unavailable'));
	const result = spawnSync('node', [historyScript], { cwd: clone, encoding: 'utf8' });
	assert.equal(result.status, 0, result.stderr);
	assert.match(result.stderr, /dates will be omitted/);
	assert.equal(git(clone, 'rev-parse', '--is-shallow-repository'), 'true');
	assert.equal(getGitModifiedDate(path.join(clone, 'old.md')), undefined);
	assert.equal(getGitModifiedDate(path.join(clone, 'new.md')), undefined);
	const verification = spawnSync('node', [new URL('../../scripts/validate-sitemap-lastmod.mjs', import.meta.url).pathname], {
		cwd: clone, encoding: 'utf8',
	});
	assert.notEqual(verification.status, 0);
	assert.match(verification.stderr, /Verification requires full git history/);
});

test('a shallow clone with a reachable origin gets its full history back', () => {
	const { dir, origin, git } = fixture();
	const clone = path.join(dir, 'clone');
	git(dir, 'clone', '-q', '--depth', '1', `file://${origin}`, clone);
	const result = spawnSync('node', [historyScript], { cwd: clone, encoding: 'utf8' });
	assert.equal(result.status, 0, result.stderr);
	assert.match(result.stdout, /Fetched (blob-less|full) git history/);
	assert.equal(git(clone, 'rev-parse', '--is-shallow-repository'), 'false');
	assert.equal(getGitModifiedDate(path.join(clone, 'old.md'))?.toISOString(), '2026-01-01T00:00:00.000Z');
});
