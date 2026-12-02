import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

// Inactive <Tabs> panels must stay in the static HTML without `hidden`, so crawlers
// and reader-mode extractors (which drop [hidden] nodes) still read every OS/variant.
// patches/@astrojs+starlight+0.41.4.patch marks them with data-sl-tab-inactive and
// hides them with CSS until <starlight-tabs> upgrades. Run after `npm run build`.
const output = new URL('../.vercel/output/static/', import.meta.url);
const pages = [
	'getting-started/quickstart/installation-and-setup/index.html',
	'getting-started/keyboard-shortcuts/index.html',
];
for (const page of pages) {
	const html = await readFile(new URL(page, output), 'utf8');
	const panels = [...html.matchAll(/<div[^>]*role="tabpanel"[^>]*>/g)].map((m) => m[0]);
	assert.ok(panels.length > 1, `${page}: expected tab panels`);
	const hiddenPanels = panels.filter((tag) => /\shidden(?=[\s>=])/.test(tag));
	assert.equal(hiddenPanels.length, 0, `${page}: ${hiddenPanels.length} tab panels ship with hidden`);
	assert.ok(
		panels.some((tag) => tag.includes('data-sl-tab-inactive')),
		`${page}: inactive tab panels must carry data-sl-tab-inactive`,
	);
}
console.log(`Tab panels stay in static HTML on ${pages.length} pages.`);
