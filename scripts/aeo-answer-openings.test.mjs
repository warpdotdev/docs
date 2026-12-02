import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';

const registry = [{
	page: 'src/content/docs/example.mdx',
	requiredOpening: 'A terminal with built-in agents. Keep your editor.',
	experimentId: 'AR-TEST-1',
	reviewBy: '2099-12-27',
}];
const [entry] = registry;

function fixture(t, entries = registry) {
	const repo = mkdtempSync(join(tmpdir(), 'aeo-answer-openings-'));
	t.after(() => rmSync(repo, { recursive: true, force: true }));
	mkdirSync(join(repo, 'scripts'));
	copyFileSync(new URL('./validate-aeo-answer-openings.mjs', import.meta.url), join(repo, 'scripts/validate-aeo-answer-openings.mjs'));
	writeFileSync(join(repo, 'scripts/aeo-answer-openings.json'), JSON.stringify(entries));
	return {
		writePage(text) {
			const file = join(repo, entry.page);
			mkdirSync(dirname(file), { recursive: true });
			writeFileSync(file, text);
		},
		run() {
			return spawnSync(process.execPath, [join(repo, 'scripts/validate-aeo-answer-openings.mjs')], { encoding: 'utf8' });
		},
	};
}

test('preserves an opening through whitespace changes and surrounding copyedits', (t) => {
	const repo = fixture(t);
	repo.writePage(`New introduction.\n\n${entry.requiredOpening.replaceAll(' ', ' \n\t')}\n\nRevised remainder.`);
	const result = repo.run();
	assert.equal(result.status, 0, result.stderr);
	assert.match(result.stdout, /AEO answer opening validation passed \(1 entries\)/);
});

function assertFailure(result, reason, guarded = entry) {
	assert.equal(result.status, 1);
	for (const text of [
		'AEO answer opening check failed',
		guarded.page,
		guarded.experimentId,
		`review-by ${guarded.reviewBy}`,
		JSON.stringify(guarded.requiredOpening),
		reason,
		'part of a running measurement',
		'coordinate with the owning experiment or remove its registry entry deliberately',
		'scripts/aeo-answer-openings.json',
	]) assert.ok(result.stderr.includes(text), `Missing diagnostic: ${text}\n${result.stderr}`);
}

test('rejects removal of the treatment with actionable ownership and retirement details', (t) => {
	const repo = fixture(t);
	repo.writePage('An unrelated replacement opening.');
	assertFailure(repo.run(), 'missing required opening substring');
});

test('rejects registration of a page that does not exist', (t) => {
	const missing = { ...entry, page: 'src/content/docs/non-existent-page.mdx' };
	const repo = fixture(t, [missing]);
	repo.writePage(entry.requiredOpening);
	assertFailure(repo.run(), 'page does not exist', missing);
});

test('a past review-by date does not silently disable protection', (t) => {
	const expired = { ...entry, reviewBy: '2000-01-01' };
	const repo = fixture(t, [expired]);
	repo.writePage('An unrelated replacement opening.');
	assertFailure(repo.run(), 'missing required opening substring', expired);
});

test('retiring the registry entry removes the guard without requiring the page', (t) => {
	const result = fixture(t, []).run();
	assert.equal(result.status, 0, result.stderr);
	assert.match(result.stdout, /AEO answer opening validation passed \(0 entries\)/);
});
