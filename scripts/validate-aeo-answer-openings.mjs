#!/usr/bin/env node
// Protect running AEO treatments without freezing whole paragraphs or whitespace.
// Register a page, distinctive requiredOpening substring, placement, experimentId,
// and reviewBy date in aeo-answer-openings.json. firstParagraphOfSection names the
// exact Markdown heading whose first prose paragraph must carry the treatment.
// Run this check when registering it. Once judged, remove that registry object.
// Compare source text, not rendered typography: punctuation and apostrophe changes
// deliberately require coordination; only whitespace is normalized.
// Expired dates fail until the entry is judged/retired or deliberately extended.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const repo = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const registry = JSON.parse(readFileSync(join(repo, 'scripts/aeo-answer-openings.json'), 'utf8'));
const normalize = (text) => text.replace(/\s+/g, ' ').trim();
const today = new Date().toISOString().slice(0, 10);
const failures = [];

function firstParagraph(source, heading) {
	let fence;
	const lines = source.replace(/<!--[\s\S]*?-->|{\/\*[\s\S]*?\*\/}/g, '').split(/\r?\n/).map((line) => {
		const marker = line.match(/^\s*(`{3,}|~{3,})/)?.[1];
		if (fence) {
			if (marker?.[0] === fence[0] && marker.length >= fence.length) fence = undefined;
			return '';
		}
		if (marker) fence = marker;
		return line;
	});
	const start = lines.findIndex((line) => normalize(line) === heading);
	if (start === -1) return '';
	const next = lines.findIndex((line, index) => index > start && /^#{1,6}\s/.test(line));
	const paragraph = lines.slice(start + 1, next === -1 ? undefined : next).join('\n').trim().split(/\n\s*\n/)[0] ?? '';
	// A fenced example, list, quote, or component is not a prose paragraph.
	if (/^(?:`{3,}|~{3,}|[-*+]\s|\d+[.)]\s|>|<)/.test(paragraph)) return '';
	return paragraph;
}

for (const { page, requiredOpening, placement, experimentId, reviewBy } of registry) {
	const file = join(repo, page);
	const context = `${page} (experiment ${experimentId}, review-by ${reviewBy})`;
	const action = 'This sentence is part of a running measurement; coordinate with the owning experiment or remove its registry entry deliberately in scripts/aeo-answer-openings.json.';
	const fail = (reason) => failures.push(`${context}: ${reason}. Required opening substring: ${JSON.stringify(requiredOpening)}. ${action}`);
	const date = typeof reviewBy === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(reviewBy) ? new Date(`${reviewBy}T00:00:00Z`) : new Date(NaN);
	if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== reviewBy) {
		fail('invalid review-by date; use a real YYYY-MM-DD calendar date');
	} else if (reviewBy < today) {
		fail('review-by date has passed. Judge the experiment and retire its registry entry, or extend reviewBy deliberately');
	}
	if (!existsSync(file)) {
		fail('page does not exist');
		continue;
	}
	const source = readFileSync(file, 'utf8');
	const heading = placement?.firstParagraphOfSection;
	if (typeof heading !== 'string' || !/^#{1,6} \S/.test(heading)) {
		fail('placement.firstParagraphOfSection must name a Markdown heading');
	} else if (!normalize(firstParagraph(source, heading)).includes(normalize(requiredOpening))) {
		fail(`missing required opening substring in the first prose paragraph of ${JSON.stringify(heading)}`);
	}
}

assert.deepEqual(failures, [], `AEO answer opening check failed:\n${failures.join('\n')}`);
console.log(`AEO answer opening validation passed (${registry.length} entries).`);
