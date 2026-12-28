import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { changeScope, firstParagraph } from './aeo-answer-openings.mjs';
import { REGISTRY_PATH, REVIEWERS_PATH, validateRegistry } from './aeo-experiment-registry.mjs';
import { applyDocsAuthority, latestDocsApprovals, reviewOverrides } from './aeo-review-authorization.mjs';

const head = 'a'.repeat(40);
const base = 'b'.repeat(40);
const entry = {
	page: 'src/content/docs/example.mdx', requiredOpening: 'Literal experimental opening.',
	placement: { firstParagraphOfSection: '## Compare' }, experimentId: 'AR-TEST-1', reviewBy: '2026-12-27',
};
const failure = { kind: 'treatment', experimentId: entry.experimentId, message: 'missing opening' };
const approval = (extra = {}) => ({
	id: 1, state: 'APPROVED', commit_id: head,
	user: { login: 'rachaelrenk', type: 'User' },
	body: 'AEO experiment override: AR-TEST-1\nReason: Correct inaccurate wording.', ...extra,
});
test('an overdue registry entry cannot block an unrelated PR', (t) => {
	const expired = { ...entry, reviewBy: '2000-01-01' };
	const result = ciFixture(t, { entries: [expired], baseEntries: [expired], changed: ['README.md'], apiFailure: true });
	assert.equal(result.status, 0, result.stderr);
	assert.match(result.stdout, /not applicable/);
});

test('unrelated pages do not enter the guard scope', () => {
	assert.equal(changeScope([entry], [entry], ['README.md']).relevant, false);
});
test('registered-page deletion, rename, and retirement cannot evade scope', () => {
	assert.equal(changeScope([entry], [entry], [entry.page]).relevant, true);
	const moved = { ...entry, page: 'src/content/docs/moved.mdx' };
	assert.equal(changeScope([moved], [entry], [entry.page, moved.page, REGISTRY_PATH]).policyChanged, true);
	assert.ok(changeScope([], [entry], [REGISTRY_PATH]).experimentIds.has(entry.experimentId));
});
test('registry retirement and guard changes require current-head Docs approval', () => {
	assert.equal(changeScope([entry], [entry], ['scripts/check-aeo-answer-openings.mjs']).policyChanged, true);
	assert.equal(applyDocsAuthority([], { approvals: [], policyChanged: true }).remaining.length, 1);
	assert.deepEqual(applyDocsAuthority([], { approvals: [approval()], policyChanged: true }).remaining, []);
});
test('plain Markdown comments are parsed structurally, not counted as prose', () => {
	assert.equal(firstParagraph('## Compare\n\n<!-- hidden -->\n\nLiteral experimental opening.', '## Compare', 'md'), entry.requiredOpening);
});
test('malformed dates and entries fail, but a past date is valid configuration', () => {
	assert.equal(validateRegistry([{ ...entry, firstReviewOn: '2026-12-28' }]).length, 1);
	assert.equal(validateRegistry([{ ...entry, reviewBy: '2026-02-30' }]).length, 1);
	assert.equal(validateRegistry([{ ...entry, reviewBy: '2000-01-01' }]).length, 0);
	assert.equal(validateRegistry({}).length, 1);
	assert.equal(validateRegistry([null]).length, 1);
	assert.ok(validateRegistry([entry, entry]).some((error) => error.includes('duplicate')));
	assert.ok(validateRegistry([{ ...entry, requiredOpening: '' }]).length);
	assert.ok(validateRegistry([{ ...entry, page: 'src/content/docs/../../secret.md' }]).length);
});
for (const [name, review] of [
	['unauthorized person', approval({ user: { login: 'outsider', type: 'User' } })],
	['bot identity', approval({ user: { login: 'rachaelrenk', type: 'Bot' } })],
	['old-head approval', approval({ commit_id: base })],
	['comment instead of approval', approval({ state: 'COMMENTED' })],
	['dismissed approval', approval({ state: 'DISMISSED' })],
]) test(`rejects ${name}`, () => assert.deepEqual(latestDocsApprovals([review], head, ['rachaelrenk']), []));

test('a later request for changes revokes approval; a comment does not', () => {
	assert.deepEqual(latestDocsApprovals([approval(), approval({ id: 2, state: 'CHANGES_REQUESTED' })], head, ['rachaelrenk']), []);
	assert.equal(latestDocsApprovals([approval(), approval({ id: 2, state: 'COMMENTED' })], head, ['rachaelrenk']).length, 1);
});
test('explicit review waives only the named treatment, never parse/configuration errors', () => {
	const other = { ...failure, experimentId: 'AR-OTHER-1' };
	const configuration = { kind: 'configuration', message: 'invalid MDX' };
	const result = applyDocsAuthority([failure, other, configuration], {
		approvals: latestDocsApprovals([approval()], head, ['rachaelrenk']), policyChanged: false,
	});
	assert.deepEqual(result.overridden, [failure]);
	assert.deepEqual(result.remaining, [other, configuration]);
});
test('ordinary approvals, missing reasons, and labels do not waive treatment', () => {
	for (const body of ['', 'Approved', 'AEO experiment override: AR-TEST-1', 'aeo-override']) {
		assert.equal(applyDocsAuthority([failure], { approvals: [approval({ body })], policyChanged: false }).remaining.length, 1);
	}
});
test('override syntax supports exact comma-separated identifiers, not wildcards', () => {
	assert.deepEqual([...reviewOverrides(approval({ body: 'AEO experiment override: AR-TEST-1, AR-OTHER-1\nReason: Verified correction.' }))], ['AR-TEST-1', 'AR-OTHER-1']);
	assert.equal(reviewOverrides(approval({ body: 'AEO experiment override: *\nReason: Skip all.' })).size, 0);
});

function ciFixture(t, options = {}) {
	const root = mkdtempSync(join(tmpdir(), 'aeo-ci-policy-'));
	t.after(() => rmSync(root, { recursive: true, force: true }));
	for (const dir of ['scripts', 'bin', 'src/content/docs', '.agents/skills/doc_quality_policy']) mkdirSync(join(root, dir), { recursive: true });
	for (const file of ['check-aeo-answer-openings.mjs', 'aeo-answer-openings.mjs', 'aeo-experiment-registry.mjs', 'aeo-review-authorization.mjs']) {
		copyFileSync(new URL(file, import.meta.url), join(root, 'scripts', file));
	}
	symlinkSync(new URL('../node_modules', import.meta.url), join(root, 'node_modules'), 'dir');
	writeFileSync(join(root, REGISTRY_PATH), JSON.stringify(options.entries ?? [entry]));
	writeFileSync(join(root, REVIEWERS_PATH), JSON.stringify({ authorized_docs_reviewers: ['outsider'] }));
	writeFileSync(join(root, entry.page), options.source ?? '## Compare\n\nReplacement wording.');
	writeFileSync(join(root, 'fixture.json'), JSON.stringify({
		baseEntries: options.baseEntries ?? [entry], changed: options.changed ?? [entry.page],
		reviews: options.reviews ?? [approval()], liveHead: options.liveHead ?? head, apiFailure: options.apiFailure ?? false,
	}));
	writeFileSync(join(root, 'event.json'), JSON.stringify({
		pull_request: { number: 123, base: { sha: base, repo: { full_name: 'example/docs' } }, head: { sha: head } },
	}));
	const common = `const fs=require('node:fs'),path=require('node:path');const root=process.env.FIXTURE_ROOT;const state=JSON.parse(fs.readFileSync(path.join(root,'fixture.json')));const args=process.argv.slice(2);fs.appendFileSync(path.join(root,'calls.log'),JSON.stringify({tool:path.basename(process.argv[1]),args})+'\\n');`;
	writeFileSync(join(root, 'bin/git'), `#!${process.execPath}\n${common}
const command=args[2];
if(command==='diff') console.log(state.changed.join('\\n'));
else if(command==='ls-tree') console.log('${REGISTRY_PATH}');
else if(command==='show') {
 if(args[3]==='${base}:${REGISTRY_PATH}') console.log(JSON.stringify(state.baseEntries));
 else if(args[3]==='${base}:${REVIEWERS_PATH}') console.log(JSON.stringify({authorized_docs_reviewers:['rachaelrenk']}));
 else process.exit(2);
} else process.exit(3);`, { mode: 0o755 });
	writeFileSync(join(root, 'bin/gh'), `#!${process.execPath}\n${common}
if(state.apiFailure) process.exit(1);
if(args[1].includes('/reviews?')) console.log(JSON.stringify([state.reviews]));
else console.log(JSON.stringify({head:{sha:state.liveHead}}));`, { mode: 0o755 });
	const result = spawnSync(process.execPath, [join(root, 'scripts/check-aeo-answer-openings.mjs')], {
		encoding: 'utf8',
		env: {
			...process.env, PATH: `${root}/bin:${process.env.PATH}`, FIXTURE_ROOT: root,
			GITHUB_EVENT_NAME: options.eventName ?? 'pull_request', GITHUB_EVENT_PATH: join(root, 'event.json'),
			GITHUB_REPOSITORY: 'example/docs',
		},
	});
	return { ...result, calls: existsSync(join(root, 'calls.log')) ? readFileSync(join(root, 'calls.log'), 'utf8') : '' };
}
test('CLI trusts the base reviewer list, not a PR-modified allowlist', (t) => {
	const result = ciFixture(t, { reviews: [approval({ user: { login: 'outsider', type: 'User' } })] });
	assert.equal(result.status, 1);
	assert.ok(result.calls.includes(`${base}:${REVIEWERS_PATH}`));
	assert.match(result.stderr, /missing required opening/);
});
test('CLI accepts an authenticated current-head exception', (t) => {
	const result = ciFixture(t);
	assert.equal(result.status, 0, result.stderr);
	assert.match(result.stdout, /Docs-authorized current-head override/);
});
test('unrelated PRs make no review API call and cannot be blocked by old content', (t) => {
	const result = ciFixture(t, { changed: ['README.md'], apiFailure: true });
	assert.equal(result.status, 0, result.stderr);
	assert.match(result.stdout, /not applicable/);
	assert.ok(!result.calls.includes('"tool":"gh"'));
});
test('a stale PR event and a review API failure both fail closed', (t) => {
	const stale = ciFixture(t, { liveHead: base });
	assert.equal(stale.status, 1);
	assert.match(stale.stderr, /head changed/);
	assert.equal(ciFixture(t, { apiFailure: true }).status, 1);
});
test('retirement requires a Docs approval, without requiring a retired page', (t) => {
	const denied = ciFixture(t, { entries: [], changed: [REGISTRY_PATH], reviews: [] });
	assert.equal(denied.status, 1);
	assert.match(denied.stderr, /authorized Docs human/);
	assert.equal(ciFixture(t, { entries: [], changed: [REGISTRY_PATH] }).status, 0);
});
test('main push skips PR enforcement after an approved squash exception', (t) => {
	const result = ciFixture(t, { eventName: 'push', apiFailure: true });
	assert.equal(result.status, 0);
	assert.equal(result.calls, '');
});
