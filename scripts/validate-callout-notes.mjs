import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { parseHTML } from 'linkedom';

// Readability unconditionally removes <aside> elements. Keep callouts as named
// notes, not complementary landmarks inside <main>. Run after `npm run build`.
const output = new URL('../.vercel/output/static/', import.meta.url);
const files = (await readdir(output, { recursive: true })).filter((file) => file.endsWith('.html'));
const failures = [];
const variants = new Set();
let callouts = 0;
let tabCallouts = 0;
for (const file of files) {
	const html = await readFile(new URL(file, output), 'utf8');
	const { document } = parseHTML(html);
	for (const callout of document.querySelectorAll('.starlight-aside')) {
		callouts++;
		if (!callout.matches('div[role="note"]')) {
			failures.push(`${file}: expected div[role="note"], got ${callout.outerHTML.split('>')[0]}>`);
		}
		if (!callout.getAttribute('aria-label')?.trim()) {
			failures.push(`${file}: callout lost its accessible name`);
		}
		if (!callout.querySelector('.starlight-aside__content')?.textContent.trim()) {
			failures.push(`${file}: callout lost its content`);
		}
		for (const variant of ['note', 'tip', 'caution', 'danger']) {
			if (callout.classList.contains(`starlight-aside--${variant}`)) variants.add(variant);
		}
		if (callout.closest('[role="tabpanel"]')) tabCallouts++;
	}
}
assert.ok(callouts > 0, 'Expected callouts in the built site');
assert.deepEqual([...variants].sort(), ['caution', 'danger', 'note', 'tip']);
assert.ok(tabCallouts > 0, 'Expected a callout inside a tab panel');
assert.deepEqual(failures, [], `Callout note invariant failed:\n${failures.slice(0, 20).join('\n')}`);
console.log(`Callout notes: ${callouts} div[role="note"] callouts, ${tabCallouts} inside tab panels, 0 aside callouts.`);
