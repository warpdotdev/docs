#!/usr/bin/env node
import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseHTML } from 'linkedom';

const htmlDirectory = fileURLToPath(new URL('../.vercel/output/static/', import.meta.url));
let wrapperCount = 0;
let pageCount = 0;

async function validateDirectory(directory) {
	for (const entry of await readdir(directory, { withFileTypes: true })) {
		const file = path.join(directory, entry.name);
		if (entry.isDirectory()) {
			await validateDirectory(file);
			continue;
		}
		if (!entry.name.endsWith('.html')) continue;
		const { document } = parseHTML(await readFile(file, 'utf8'));
		pageCount += 1;
		const wrappers = [...document.querySelectorAll('.sl-heading-wrapper')];
		for (const wrapper of wrappers) {
			assert.equal(wrapper.localName, 'sl-heading', `${file}: heading wrapper must not be a div`);
			const [heading, anchor] = wrapper.children;
			assert.match(heading?.localName ?? '', /^h[1-6]$/, `${file}: wrapper must start with a heading`);
			assert(anchor?.matches('a.sl-anchor-link'), `${file}: heading must be followed by its anchor`);
			assert.equal(anchor.getAttribute('href'), `#${heading.id}`, `${file}: anchor target changed`);
			assert.equal(
				anchor.getAttribute('aria-label'),
				`Section titled “${heading.textContent}”`,
				`${file}#${heading.id}: anchor accessible name changed`,
			);
			assert.equal(anchor.textContent.trim(), '', `${file}: anchor must not leak label text`);
			wrapperCount += 1;
		}
		assert.equal(document.querySelectorAll('.sl-anchor-link .sr-only').length, 0, `${file}: hidden anchor label leaked`);
		assert.equal(
			document.querySelectorAll('.sl-anchor-link').length,
			wrappers.length,
			`${file}: anchor outside a heading wrapper`,
		);
	}
}

await validateDirectory(htmlDirectory).catch((error) => {
	if (error?.code === 'ENOENT' && error.path === htmlDirectory) {
		throw new Error('No build output. Run npm run build before npm run test:heading-tocs.');
	}
	throw error;
});
assert(wrapperCount > 0, 'Generated docs have no heading wrappers');
console.log(`Validated ${wrapperCount} accessible heading wrappers across ${pageCount} HTML files.`);
