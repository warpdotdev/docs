export const REGISTRY_PATH = 'scripts/aeo-answer-openings.json';
export const REVIEWERS_PATH = '.agents/skills/doc_quality_policy/authorized_docs_reviewers.json';
export const CONTROL_PATHS = new Set([
	REGISTRY_PATH, REVIEWERS_PATH,
	'scripts/aeo-answer-openings.mjs',
	'scripts/aeo-experiment-registry.mjs',
	'scripts/validate-aeo-answer-openings.mjs',
	'scripts/check-aeo-answer-openings.mjs',
	'scripts/aeo-review-authorization.mjs',
	'.github/workflows/ci.yml',
]);

export function calendarDate(value) {
	if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
	const parsed = new Date(`${value}T00:00:00Z`);
	return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

export function validateRegistry(entries) {
	if (!Array.isArray(entries)) return ['AEO registry must be an array.'];
	const errors = [];
	const locations = new Set();
	for (const entry of entries) {
		if (!entry || typeof entry !== 'object' || Array.isArray(entry)) {
			errors.push('Each AEO entry must be an object.');
			continue;
		}
		const { page, requiredOpening, placement, experimentId, reviewBy, firstReviewOn } = entry;
		const context = `${page} (experiment ${experimentId}, review-by ${reviewBy})`;
		const fail = (reason) => errors.push(`${context}: ${reason}. Required opening substring: ${JSON.stringify(requiredOpening)}. This sentence is part of a running measurement; coordinate with the owning experiment or remove its registry entry deliberately in ${REGISTRY_PATH}.`);
		if (typeof page !== 'string' || !/^src\/content\/docs\/.+\.mdx?$/.test(page)
			|| page.split('/').some((part) => part === '..' || part === '.')) fail('page must be a repository-relative documentation file');
		if (typeof experimentId !== 'string' || !/^[A-Za-z0-9][A-Za-z0-9-]+$/.test(experimentId)) fail('experimentId must be a nonempty identifier');
		if (typeof requiredOpening !== 'string' || !requiredOpening.trim()) fail('requiredOpening must be nonempty text');
		if (typeof placement?.firstParagraphOfSection !== 'string'
			|| !/^#{1,6} \S/.test(placement.firstParagraphOfSection)) fail('placement.firstParagraphOfSection must name a Markdown heading');
		if (!calendarDate(reviewBy) || (firstReviewOn !== undefined && !calendarDate(firstReviewOn))) {
			fail('invalid review-by date or first-review date; use a real YYYY-MM-DD calendar date');
		} else if (firstReviewOn && firstReviewOn > reviewBy) fail('firstReviewOn must not follow reviewBy');
		const location = `${page}:${placement?.firstParagraphOfSection}`;
		if (locations.has(location)) fail('duplicate protected page and section');
		locations.add(location);
	}
	return errors;
}
