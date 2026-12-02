import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';

// Inactive <Tabs> panels must stay in the static HTML without `hidden`, so crawlers
// and reader-mode extractors (which drop [hidden] nodes) still read every OS/variant.
// patches/@astrojs+starlight+0.41.4.patch marks them with data-sl-tab-inactive and
// hides them with CSS until <starlight-tabs> upgrades. Run after `npm run build`.
const output = new URL('../.vercel/output/static/', import.meta.url);
const files = (await readdir(output, { recursive: true })).filter((f) => f.endsWith('.html'));
const failures = [];
let groups = 0;
let inactive = 0;
for (const file of files) {
	const html = await readFile(new URL(file, output), 'utf8');
	for (const block of html.matchAll(/<starlight-tabs\b[\s\S]*?<\/starlight-tabs>/g)) {
		const panels = [...block[0].matchAll(/<div[^>]*role="tabpanel"[^>]*>/g)].map((m) => m[0]);
		if (panels.length === 0) continue;
		groups++;
		panels.forEach((tag, i) => {
			const isHidden = /\shidden(?=[\s>=])/.test(tag);
			const isInactive = tag.includes('data-sl-tab-inactive');
			if (isHidden) failures.push(`${file}: panel ${i + 1} ships with hidden`);
			if (i === 0 && isInactive) failures.push(`${file}: first panel is marked inactive`);
			if (i > 0 && !isInactive) failures.push(`${file}: panel ${i + 1} is not marked inactive`);
			if (i > 0 && isInactive) inactive++;
		});
	}
}
// Representative pages must still be covered.
for (const page of ['getting-started/quickstart/installation-and-setup/index.html', 'getting-started/keyboard-shortcuts/index.html']) {
	const html = await readFile(new URL(page, output), 'utf8');
	assert.ok(html.includes('data-sl-tab-inactive'), `${page}: expected inactive tab panels`);
}
assert.ok(groups > 0, 'Expected at least one <Tabs> group in the build');
assert.deepEqual(failures, [], `Tab panel SSR invariant failed:\n${failures.slice(0, 20).join('\n')}`);
console.log(`Tab panels stay in static HTML: ${groups} tab groups, ${inactive} inactive panels, 0 hidden.`);
