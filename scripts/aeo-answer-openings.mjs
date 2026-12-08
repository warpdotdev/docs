import { readFileSync } from 'node:fs';
import { resolve, sep } from 'node:path';
import { createProcessor } from '@mdx-js/mdx';
import { CONTROL_PATHS, REGISTRY_PATH, validateRegistry } from './aeo-experiment-registry.mjs';

export { REGISTRY_PATH, REVIEWERS_PATH, validateRegistry } from './aeo-experiment-registry.mjs';
const normalize = (text) => text.replace(/\s+/g, ' ').trim();
const parsers = { md: createProcessor({ format: 'md' }), mdx: createProcessor({ format: 'mdx' }) };

function literalText(node) {
	if (node.type === 'text') return node.value;
	if (['paragraph', 'strong', 'emphasis', 'delete', 'link', 'linkReference'].includes(node.type)) {
		return (node.children ?? []).map(literalText).join('');
	}
	// Do not execute or count expressions, JSX, inline code, or image labels.
	// A separator prevents text on either side from forming a false match.
	return '\0';
}

export function firstParagraph(source, heading, format = 'mdx') {
	const body = source.replace(/^---\r?\n[\s\S]*?\r?\n---(?:\r?\n|$)/, '');
	const nodes = parsers[format].parse(body).children;
	const start = nodes.findIndex((node) => node.type === 'heading'
		&& normalize(body.slice(node.position.start.offset, node.position.end.offset)) === normalize(heading));
	if (start === -1) return '';
	for (const node of nodes.slice(start + 1)) {
		if (node.type === 'heading') break;
		if (node.type === 'paragraph') return literalText(node);
	}
	return '';
}

export function validateOpenings(entries, repo, today = new Date().toISOString().slice(0, 10)) {
	const configuration = validateRegistry(entries);
	if (configuration.length) return { failures: configuration.map((message) => ({ kind: 'configuration', message })), warnings: [] };
	const failures = [];
	const warnings = [];
	for (const entry of entries) {
		const { page, requiredOpening, placement, experimentId, reviewBy, firstReviewOn } = entry;
		const context = `${page} (experiment ${experimentId}, review-by ${reviewBy})`;
		const fail = (kind, reason) => failures.push({
			kind, experimentId,
			message: `${context}: ${reason}. Required opening substring: ${JSON.stringify(requiredOpening)}. This sentence is part of a running measurement; coordinate with the owning experiment or remove its registry entry deliberately in ${REGISTRY_PATH}.`,
		});
		for (const [name, date] of [['first review', firstReviewOn], ['follow-up review', reviewBy]]) {
			if (date && date <= today) warnings.push(`${context}: ${name} ${date} is due or overdue. Ask ${entry.owner ?? 'the experiment owner'} to judge, retire, or deliberately extend the experiment. Dates do not block CI.`);
		}
		const file = resolve(repo, page);
		if (!file.startsWith(resolve(repo) + sep)) {
			fail('configuration', 'page is outside the repository');
			continue;
		}
		let source;
		try {
			source = readFileSync(file, 'utf8');
		} catch (error) {
			fail(error.code === 'ENOENT' ? 'treatment' : 'configuration', error.code === 'ENOENT' ? 'page does not exist' : `cannot read page (${error.code})`);
			continue;
		}
		try {
			if (!normalize(firstParagraph(source, placement.firstParagraphOfSection, page.endsWith('.md') ? 'md' : 'mdx')).includes(normalize(requiredOpening))) {
				fail('treatment', `missing required opening substring in the first prose paragraph of ${JSON.stringify(placement.firstParagraphOfSection)}`);
			}
		} catch {
			fail('configuration', 'page could not be parsed as Markdown/MDX');
		}
	}
	return { failures, warnings };
}

export function changeScope(entries, baseEntries, changedFiles) {
	const changed = new Set(changedFiles);
	const policyChanged = changedFiles.some((file) => CONTROL_PATHS.has(file));
	const touched = [...entries, ...baseEntries].filter((entry) => changed.has(entry.page));
	const ids = new Set(touched.map((entry) => entry.experimentId));
	if (policyChanged) for (const entry of [...entries, ...baseEntries]) ids.add(entry.experimentId);
	return { relevant: policyChanged || touched.length > 0, policyChanged, experimentIds: ids };
}
