import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import YAML from 'yaml';
import { checkpoints, completedCheckpoint, experimentRecords, sendReminders } from './aeo-experiment-followup.mjs';

const entry = {
	page: 'src/content/docs/example.mdx', requiredOpening: 'Literal opening.',
	placement: { firstParagraphOfSection: '## Compare' }, experimentId: 'AR-TEST-1',
	firstReviewOn: '2026-12-12', reviewBy: '2026-12-27',
	owner: 'rachaelrenk', trackingIssue: 'https://github.com/example/docs/issues/123',
};
const bot = { login: 'github-actions[bot]', type: 'Bot' };
function service({ closed = false, fail = false, comments = [] } = {}) {
	const state = { comments: [...comments], posted: [] };
	return {
		state,
		async getIssue() { return { state: closed ? 'closed' : 'open' }; },
		async listComments() { return [...state.comments]; },
		async postComment(number, body) {
			if (fail) throw new Error('Posting unavailable');
			state.posted.push({ number, body });
			state.comments.push({ user: bot, body });
		},
	};
}
const options = (client, today) => ({ client, today, repository: 'example/docs', reviewers: ['rachaelrenk'], runUrl: 'https://github.com/example/docs/actions/runs/1' });

test('both agreed review dates remain independent checkpoints', () => {
	const result = checkpoints(entry, '2026-12-12');
	assert.deepEqual(result.map((item) => [item.name, item.date]), [['first-review', '2026-12-12'], ['follow-up', '2026-12-27']]);
	assert.equal(result[0].phase, 'due');
	assert.equal(result[1].phase, null);
});
test('upcoming, due and weekly overdue buckets are deterministic in UTC', () => {
	for (const [date, phase] of [
		['2026-12-04', null], ['2026-12-05', 'upcoming'], ['2026-12-11', 'upcoming'],
		['2026-12-12', 'due'], ['2026-12-13', 'overdue-0'], ['2026-12-19', 'overdue-0'], ['2026-12-20', 'overdue-1'],
	]) assert.equal(checkpoints(entry, date)[0].phase, phase, date);
});
test('no early or duplicate upcoming reminder is posted', async () => {
	const client = service();
	await sendReminders([entry], options(client, '2026-12-04'));
	assert.equal(client.state.posted.length, 0);
	for (const today of ['2026-12-05', '2026-12-06']) await sendReminders([entry], options(client, today));
	assert.equal(client.state.posted.length, 1);
});
test('due and overdue retries deduplicate, then remind weekly', async () => {
	const client = service();
	for (const today of ['2026-12-12', '2026-12-12', '2026-12-13', '2026-12-19', '2026-12-20']) {
		await sendReminders([entry], options(client, today));
	}
	assert.equal(client.state.posted.length, 3);
	assert.ok(client.state.posted[0].body.includes('@rachaelrenk'));
	assert.ok(client.state.posted[0].body.includes('not a CI expiry'));
});
test('closure stops reminders without reopening or changing the registry', async () => {
	const client = service({ closed: true });
	const original = JSON.stringify(entry);
	const results = await sendReminders([entry], options(client, '2027-01-01'));
	assert.equal(client.state.posted.length, 0);
	assert.match(results[0].status, /closed/);
	assert.equal(JSON.stringify(entry), original);
});
test('only a Docs human can acknowledge a named checkpoint with a reason', async () => {
	const checkpoint = checkpoints(entry, '2026-12-13')[0];
	const comment = {
		user: { login: 'rachaelrenk', type: 'User' },
		body: `AEO checkpoint completed: ${entry.experimentId}/${checkpoint.name}/${checkpoint.date}\nReason: Reviewed; continue to follow-up.`,
	};
	assert.equal(completedCheckpoint([comment], entry, checkpoint, ['rachaelrenk']), true);
	for (const user of [bot, { login: 'outsider', type: 'User' }]) {
		assert.equal(completedCheckpoint([{ ...comment, user }], entry, checkpoint, ['rachaelrenk']), false);
	}
	assert.equal(completedCheckpoint([{ ...comment, body: comment.body.split('\n')[0] }], entry, checkpoint, ['rachaelrenk']), false);
	const client = service({ comments: [comment] });
	await sendReminders([entry], options(client, '2026-12-27'));
	assert.equal(client.state.posted.length, 1);
	assert.match(client.state.posted[0].body, /follow-up due/);
});
test('untrusted marker copies cannot suppress reminders', async () => {
	const marker = checkpoints(entry, '2026-12-12')[0].marker;
	const client = service({ comments: [{ user: { login: 'outsider', type: 'User' }, body: marker }] });
	await sendReminders([entry], options(client, '2026-12-12'));
	assert.equal(client.state.posted.length, 1);
});
test('several pages of one experiment share one reminder stream', async () => {
	const client = service();
	await sendReminders([entry, { ...entry, page: 'src/content/docs/other.mdx' }], options(client, '2026-12-12'));
	assert.equal(client.state.posted.length, 1);
});
test('overlapping checkpoints produce one comment retaining both markers', async () => {
	const client = service();
	const results = await sendReminders([entry], options(client, '2026-12-27'));
	assert.equal(client.state.posted.length, 1);
	assert.equal(results.length, 2);
	const body = client.state.posted[0].body;
	for (const checkpoint of checkpoints(entry, '2026-12-27')) assert.ok(body.includes(checkpoint.marker));
	assert.match(body, /first-review overdue/);
	assert.match(body, /follow-up due/);
	assert.equal(body.match(/@rachaelrenk/g).length, 1);
	await sendReminders([entry], options(client, '2026-12-27'));
	assert.equal(client.state.posted.length, 1);
});
test('different experiments sharing an issue produce one batch', async () => {
	const client = service();
	const other = { ...entry, experimentId: 'AR-TEST-2', page: 'src/content/docs/other.mdx' };
	await sendReminders([entry, other], options(client, '2026-12-12'));
	assert.equal(client.state.posted.length, 1);
	assert.ok(client.state.posted[0].body.includes('AR-TEST-1: first-review due'));
	assert.ok(client.state.posted[0].body.includes('AR-TEST-2: first-review due'));
	await sendReminders([entry, other], options(client, '2026-12-12'));
	assert.equal(client.state.posted.length, 1);
});
test('an old marker does not suppress a newly due checkpoint', async () => {
	const [first, followup] = checkpoints(entry, '2026-12-27');
	const client = service({ comments: [{ user: bot, body: first.marker }] });
	await sendReminders([entry], options(client, '2026-12-27'));
	assert.equal(client.state.posted.length, 1);
	assert.ok(!client.state.posted[0].body.includes(first.marker));
	assert.ok(client.state.posted[0].body.includes(followup.marker));
});
test('a lost response after a successful batch write cannot duplicate reminders', async () => {
	const client = service();
	const post = client.postComment;
	let first = true;
	client.postComment = async (number, body) => {
		await post(number, body);
		if (first) {
			first = false;
			throw new Error('Response lost after write');
		}
	};
	const result = await sendReminders([entry], options(client, '2026-12-27'));
	assert.ok(result.every((item) => item.status === 'error'));
	await sendReminders([entry], options(client, '2026-12-27'));
	assert.equal(client.state.posted.length, 1);
});
test('separate tracking issues each receive at most one batch', async () => {
	const client = service();
	const other = {
		...entry, experimentId: 'AR-TEST-2', page: 'src/content/docs/other.mdx',
		trackingIssue: 'https://github.com/example/docs/issues/124',
	};
	await sendReminders([entry, other], options(client, '2026-12-27'));
	assert.deepEqual(client.state.posted.map((comment) => comment.number), [123, 124]);
});
test('bad dates, cross-repo targets, and inconsistent records fail before writes', async () => {
	for (const entries of [
		[{ ...entry, firstReviewOn: '2026-02-30' }],
		[{ ...entry, trackingIssue: 'https://github.com/other/repo/issues/1' }],
		[entry, { ...entry, page: 'src/content/docs/other.mdx', owner: 'other' }],
	]) {
		const client = service();
		await assert.rejects(sendReminders(entries, options(client, '2026-12-12')));
		assert.equal(client.state.posted.length, 0);
	}
	assert.throws(() => checkpoints(entry, 'invalid'));
});
test('read and post failures are reported rather than treated as decisions', async () => {
	const client = service({ fail: true });
	const result = await sendReminders([entry], options(client, '2026-12-12'));
	assert.equal(result[0].status, 'error');
	assert.match(result[0].error, /Posting unavailable/);
	const inaccessible = { ...client, getIssue: async () => { throw new Error('Read unavailable'); } };
	assert.equal((await sendReminders([entry], options(inaccessible, '2026-12-12')))[0].status, 'error');
});
test('daily workflow is dependency-free, trusted-main only, and not a PR trigger', () => {
	const workflow = YAML.parse(readFileSync(new URL('../.github/workflows/aeo-experiment-followup.yml', import.meta.url), 'utf8'));
	assert.deepEqual(workflow.on.schedule, [{ cron: '0 9 * * *' }]);
	assert.ok(!workflow.on.pull_request && !workflow.on.pull_request_target);
	assert.equal(workflow.jobs.remind.steps[0].with.ref, 'main');
	assert.equal(workflow.concurrency['cancel-in-progress'], false);
	assert.deepEqual(workflow.permissions, { contents: 'read', issues: 'write' });
	assert.ok(!workflow.jobs.remind.steps.some((step) => /npm (ci|install)/.test(step.run ?? '')));
	assert.equal(experimentRecords([entry], 'example/docs').length, 1);
});
