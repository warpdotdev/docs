#!/usr/bin/env node
// Protect running AEO treatments without freezing whole paragraphs or whitespace.
// Register a page with a distinctive requiredOpening substring, its experimentId,
// and a reviewBy date in aeo-answer-openings.json. Run this check when registering
// it to verify the page and text exist. Once judged, remove that registry object.
// Dates prompt review in failures; they do not silently expire a running treatment.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const repo = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const registry = JSON.parse(readFileSync(join(repo, 'scripts/aeo-answer-openings.json'), 'utf8'));
const normalize = (text) => text.replace(/\s+/g, ' ').trim();
const failures = [];

for (const { page, requiredOpening, experimentId, reviewBy } of registry) {
	const file = join(repo, page);
	const context = `${page} (experiment ${experimentId}, review-by ${reviewBy})`;
	const action = 'This sentence is part of a running measurement; coordinate with the owning experiment or remove its registry entry deliberately in scripts/aeo-answer-openings.json.';
	if (!existsSync(file)) {
		failures.push(`${context}: page does not exist. Required opening substring: ${JSON.stringify(requiredOpening)}. ${action}`);
		continue;
	}
	if (!normalize(readFileSync(file, 'utf8')).includes(normalize(requiredOpening))) {
		failures.push(`${context}: missing required opening substring: ${JSON.stringify(requiredOpening)}. ${action}`);
	}
}

assert.deepEqual(failures, [], `AEO answer opening check failed:\n${failures.join('\n')}`);
console.log(`AEO answer opening validation passed (${registry.length} entries).`);
