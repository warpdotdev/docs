#!/usr/bin/env node
// Required CI entry point. No privileged workflow or branch-protection bypass.
// After a Docs override review, rerun this PR's CI to read the fresh approval.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { changeScope, REGISTRY_PATH, REVIEWERS_PATH, validateOpenings, validateRegistry } from './aeo-answer-openings.mjs';
import { applyDocsAuthority, latestDocsApprovals } from './aeo-review-authorization.mjs';

const repo = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const git = (...args) => execFileSync('git', ['-C', repo, ...args], { encoding: 'utf8' });
const api = (path, paginate = false) => JSON.parse(execFileSync('gh', [
	'api', path, ...(paginate ? ['--paginate', '--slurp'] : []),
], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }));

try {
	if (process.env.GITHUB_EVENT_NAME !== 'pull_request') {
		console.log('AEO enforcement is PR-scoped. Scheduled follow-up audits production; review dates never fail a main build.');
	} else {
		const event = JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH, 'utf8'));
		const pr = event.pull_request;
		const base = pr?.base?.sha;
		const head = pr?.head?.sha;
		const repository = pr?.base?.repo?.full_name;
		if (![base, head].every((sha) => /^[a-f0-9]{40}$/.test(sha ?? ''))
			|| repository !== process.env.GITHUB_REPOSITORY || !Number.isInteger(pr.number)) throw new Error('Missing trusted PR context.');
		const changed = git('diff', '--name-only', '--no-renames', `${base}...${head}`).trim().split('\n').filter(Boolean);
		let baseEntries = [];
		const baseFiles = git('ls-tree', '--name-only', base, REGISTRY_PATH).trim();
		if (baseFiles) baseEntries = JSON.parse(git('show', `${base}:${REGISTRY_PATH}`));
		const entries = JSON.parse(readFileSync(resolve(repo, REGISTRY_PATH), 'utf8'));
		const errors = [...validateRegistry(entries), ...validateRegistry(baseEntries)];
		if (errors.length) throw new Error(errors.join('\n'));
		const scope = changeScope(entries, baseEntries, changed);
		if (!scope.relevant) {
			console.log('AEO guard: no registered page, registry, or guard configuration changed; not applicable.');
		} else {
			const selected = scope.policyChanged ? entries : entries.filter((entry) => scope.experimentIds.has(entry.experimentId));
			const result = validateOpenings(selected, repo);
			for (const warning of result.warnings) console.error(`Warning: ${warning}`);
			let approvals = [];
			if (scope.policyChanged || result.failures.some((failure) => failure.kind === 'treatment')) {
				const live = api(`repos/${repository}/pulls/${pr.number}`);
				if (live.head.sha !== head) throw new Error('PR head changed; rerun CI for its current revision.');
				const trusted = JSON.parse(git('show', `${base}:${REVIEWERS_PATH}`)).authorized_docs_reviewers;
				if (!Array.isArray(trusted) || trusted.length === 0 || trusted.some((login) => typeof login !== 'string')) throw new Error('Trusted Docs reviewer list unavailable.');
				const pages = api(`repos/${repository}/pulls/${pr.number}/reviews?per_page=100`, true);
				approvals = latestDocsApprovals(pages.flat(), head, trusted);
			}
			const decision = applyDocsAuthority(result.failures, { approvals, policyChanged: scope.policyChanged });
			if (decision.remaining.length) throw new Error(decision.remaining.map((failure) => failure.message).join('\n'));
			for (const failure of decision.overridden) console.log(`Docs-authorized current-head override: ${failure.experimentId}`);
			console.log(`Scoped AEO validation passed (${selected.length} entries); human policy changes approved: ${scope.policyChanged}.`);
		}
	}
} catch (error) {
	console.error(`AEO answer opening check failed:\n${error.message}`);
	process.exitCode = 1;
}
