import assert from 'node:assert/strict';
import { copyFile, mkdtemp, mkdir, readFile, realpath, rm, symlink, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { pathToFileURL } from 'node:url';
import { build } from 'astro';
import { parseHTML } from 'linkedom';

test('the public Aside component renders every variant as a named note', async (t) => {
	// Astro's style cache must use the same canonical path as Vite's resolver.
	const directory = await realpath(await mkdtemp(path.join(os.tmpdir(), 'docs-callout-component-')));
	t.after(() => rm(directory, { recursive: true, force: true }));
	await mkdir(path.join(directory, 'src/pages'), { recursive: true });
	// Copy the installed (patched) sources rather than importing .astro files from
	// outside this project's root: Astro's scoped-style cache is project-local.
	const starlight = new URL('../node_modules/@astrojs/starlight/', import.meta.url);
	for (const file of [
		'user-components/Aside.astro',
		'user-components/Icon.astro',
		'user-components/file-tree-icons.ts',
		'components-internals/Icons.ts',
		'integrations/aside-utils.ts',
	]) {
		const target = path.join(directory, 'src/starlight', file);
		await mkdir(path.dirname(target), { recursive: true });
		await copyFile(new URL(file, starlight), target);
	}
	await symlink(new URL('../node_modules/', import.meta.url).pathname, path.join(directory, 'node_modules'), 'dir');
	const variants = ['note', 'tip', 'caution', 'danger'];
	await writeFile(path.join(directory, 'src/pages/index.astro'), `---
import Aside from '../starlight/user-components/Aside.astro';
---
<html lang="en"><head><title>Callout fixture</title></head><body><main>
${variants.map((type) => `<Aside type="${type}" title="Custom ${type}"><p>${type} content.</p></Aside>`).join('\n')}
</main></body></html>`);
	await build({
		root: pathToFileURL(`${directory}/`),
		configFile: false,
		logLevel: 'silent',
	});
	const { document } = parseHTML(await readFile(path.join(directory, 'dist/index.html'), 'utf8'));
	const callouts = [...document.querySelectorAll('.starlight-aside')];
	assert.equal(callouts.length, variants.length);
	for (const [index, callout] of callouts.entries()) {
		const type = variants[index];
		assert.ok(callout.matches(`div[role="note"].starlight-aside--${type}`));
		assert.equal(callout.getAttribute('aria-label'), `Custom ${type}`);
		assert.equal(callout.querySelector('.starlight-aside__title').textContent.trim(), `Custom ${type}`);
		assert.equal(callout.querySelector('.starlight-aside__content').textContent.trim(), `${type} content.`);
	}
});
