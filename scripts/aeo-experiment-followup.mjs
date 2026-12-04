#!/usr/bin/env node
// Deterministic reminders only. Never edit experiments, dates, source, or state.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { calendarDate, REGISTRY_PATH, REVIEWERS_PATH, validateRegistry } from './aeo-experiment-registry.mjs';

const DAY = 86400000;
const repositoryPattern = /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/;

export function checkpoints(entry, today) {
	if (!calendarDate(today)) throw new Error('today must be a real YYYY-MM-DD date');
	return [['first-review', entry.firstReviewOn], ['follow-up', entry.reviewBy]].map(([name, date]) => {
		const late = Math.floor((Date.parse(`${today}T00:00:00Z`) - Date.parse(`${date}T00:00:00Z`)) / DAY);
		const phase = late < -7 ? null : late < 0 ? 'upcoming' : late === 0 ? 'due' : `overdue-${Math.floor((late - 1) / 7)}`;
		return {
			name, date, phase,
			key: `${entry.experimentId}:${name}:${date}`,
			marker: `<!-- aeo-reminder:${entry.experimentId}:${name}:${date}:${phase} -->`,
		};
	});
}

export function completedCheckpoint(comments, entry, checkpoint, reviewers) {
	const allowed = new Set(reviewers.map((login) => login.toLowerCase()));
	const expected = `AEO checkpoint completed: ${entry.experimentId}/${checkpoint.name}/${checkpoint.date}`;
	return comments.some((comment) => comment.user?.type === 'User'
		&& allowed.has(comment.user.login.toLowerCase())
		&& comment.body?.split(/\r?\n/).some((line) => line.trim() === expected)
		&& /^Reason:[ \t]*\S[^\r\n]*$/m.test(comment.body));
}

export function experimentRecords(entries, repository) {
	if (!repositoryPattern.test(repository)) throw new Error('Invalid GitHub repository');
	const errors = validateRegistry(entries);
	if (errors.length) throw new Error(errors.join('\n'));
	const experiments = new Map();
	for (const entry of entries) {
		const issue = entry.trackingIssue?.match(/^https:\/\/github\.com\/([^/]+\/[^/]+)\/issues\/([1-9]\d*)$/);
		if (!calendarDate(entry.firstReviewOn) || !/^[A-Za-z0-9][A-Za-z0-9-]*$/.test(entry.owner ?? '')
			|| !issue || issue[1] !== repository) throw new Error(`Missing or invalid follow-up metadata for ${entry.experimentId}`);
		const record = { ...entry, issueNumber: Number(issue[2]) };
		const prior = experiments.get(entry.experimentId);
		if (prior && ['firstReviewOn', 'reviewBy', 'owner', 'trackingIssue'].some((key) => prior[key] !== record[key])) {
			throw new Error(`Conflicting follow-up metadata for ${entry.experimentId}`);
		}
		experiments.set(entry.experimentId, record);
	}
	return [...experiments.values()];
}

export async function sendReminders(entries, { repository, today, reviewers, client, runUrl }) {
	const records = experimentRecords(entries, repository);
	const issues = new Map();
	for (const entry of records) {
		if (!issues.has(entry.issueNumber)) issues.set(entry.issueNumber, []);
		issues.get(entry.issueNumber).push(entry);
	}
	const results = [];
	for (const [issueNumber, experiments] of issues) {
		try {
			const issue = await client.getIssue(issueNumber);
			if (issue.state === 'closed') {
				for (const entry of experiments) results.push({ experimentId: entry.experimentId, status: 'closed; reminders stopped, registry unchanged' });
				continue;
			}
			const comments = await client.listComments(issueNumber);
			const pending = [];
			for (const entry of experiments) {
				for (const checkpoint of checkpoints(entry, today)) {
					if (!checkpoint.phase || completedCheckpoint(comments, entry, checkpoint, reviewers)) continue;
					const alreadyPosted = comments.some((comment) => comment.user?.login === 'github-actions[bot]'
						&& comment.user.type === 'Bot' && comment.body?.includes(checkpoint.marker));
					if (!alreadyPosted) pending.push({
						entry, checkpoint,
						label: checkpoint.phase.startsWith('overdue') ? 'overdue' : checkpoint.phase,
					});
				}
			}
			if (pending.length === 0) continue;
			const owners = [...new Set(pending.map(({ entry }) => entry.owner))].map((owner) => `@${owner}`).join(', ');
			const sections = pending.map(({ entry, checkpoint, label }) => [
				`### ${entry.experimentId}: ${checkpoint.name} ${label}`,
				`Checkpoint: **${checkpoint.date} UTC**.`,
				`To acknowledge this checkpoint, an authorized Docs human can comment:\n\nAEO checkpoint completed: ${entry.experimentId}/${checkpoint.name}/${checkpoint.date}\nReason: YOUR_DECISION_AND_EVIDENCE`,
			].join('\n\n'));
			// Preserve all markers even if the write succeeds but its response is lost.
			const body = [
				pending.map(({ checkpoint }) => checkpoint.marker).join('\n'),
				`## AEO review reminders (${today} UTC)`,
				`${owners}: review the checkpoints below using production content and comparable Peec counts. Record retain/retire, revise/revert, or extend observation with a reason.`,
				'This is a reminder, not a CI expiry or an automatic experiment decision. No dates, registry entries, or issue state were changed.',
				...sections,
				'Closing this tracking issue stops all reminders but does not automatically retire the source guard.',
				...(runUrl ? [`[Daily check run](${runUrl})`] : []),
			].join('\n\n');
			await client.postComment(issueNumber, body);
			for (const { entry, checkpoint, label } of pending) results.push({ experimentId: entry.experimentId, checkpoint: checkpoint.name, status: label });
		} catch (error) {
			for (const entry of experiments) results.push({ experimentId: entry.experimentId, status: 'error', error: error.message });
		}
	}
	return results;
}

export function githubClient(repository) {
	const api = (path, payload) => JSON.parse(execFileSync('gh', [
		'api', path, ...(payload ? ['--method', 'POST', '--input', '-'] : []),
	], { input: payload ? JSON.stringify(payload) : undefined, encoding: 'utf8', stdio: ['pipe', 'pipe', 'pipe'] }));
	return {
		getIssue: (number) => api(`repos/${repository}/issues/${number}`),
		listComments: (number) => {
			const pages = JSON.parse(execFileSync('gh', [
				'api', `repos/${repository}/issues/${number}/comments?per_page=100`, '--paginate', '--slurp',
			], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }));
			return pages.flat();
		},
		postComment: (number, body) => api(`repos/${repository}/issues/${number}/comments`, { body }),
	};
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
	try {
		const repo = resolve(dirname(fileURLToPath(import.meta.url)), '..');
		const entries = JSON.parse(readFileSync(resolve(repo, REGISTRY_PATH), 'utf8'));
		const repository = process.env.GITHUB_REPOSITORY ?? 'warpdotdev/docs';
		const today = new Date().toISOString().slice(0, 10);
		const reviewers = JSON.parse(readFileSync(resolve(repo, REVIEWERS_PATH), 'utf8')).authorized_docs_reviewers;
		if (!Array.isArray(reviewers) || reviewers.length === 0) throw new Error('Docs reviewer list unavailable');
		if (!process.argv.includes('--apply')) {
			console.log(JSON.stringify(experimentRecords(entries, repository).map((entry) => ({
				experimentId: entry.experimentId, issue: entry.trackingIssue, checkpoints: checkpoints(entry, today),
			})), null, 2));
		} else {
			if (!['schedule', 'workflow_dispatch'].includes(process.env.GITHUB_EVENT_NAME)) throw new Error('Reminder writes are restricted to the scheduled/manual workflow, not PR jobs.');
			const runUrl = process.env.GITHUB_RUN_ID ? `https://github.com/${repository}/actions/runs/${process.env.GITHUB_RUN_ID}` : undefined;
			const results = await sendReminders(entries, { repository, today, reviewers, client: githubClient(repository), runUrl });
			console.log(JSON.stringify(results, null, 2));
			if (results.some((result) => result.status === 'error')) process.exitCode = 1;
		}
	} catch (error) {
		console.error(`AEO experiment follow-up failed: ${error.message}`);
		process.exitCode = 1;
	}
}
