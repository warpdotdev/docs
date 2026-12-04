#!/usr/bin/env node
// Standalone, source-only audit of all entries. CI uses the scoped PR wrapper.
// Review dates warn; they never expire protection or fail an unrelated build.
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { REGISTRY_PATH, validateOpenings } from './aeo-answer-openings.mjs';

const repo = resolve(dirname(fileURLToPath(import.meta.url)), '..');
try {
	const entries = JSON.parse(readFileSync(resolve(repo, REGISTRY_PATH), 'utf8'));
	const { failures, warnings } = validateOpenings(entries, repo);
	for (const warning of warnings) console.error(`Warning: ${warning}`);
	if (failures.length) {
		console.error(`AEO answer opening check failed:\n${failures.map((failure) => failure.message).join('\n')}`);
		process.exitCode = 1;
	} else {
		console.log(`AEO answer opening validation passed (${entries.length} entries).`);
	}
} catch (error) {
	console.error(`AEO answer opening check failed: ${error.message}`);
	process.exitCode = 1;
}
