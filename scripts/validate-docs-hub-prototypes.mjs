import assert from 'node:assert/strict';
import { readFile, access } from 'node:fs/promises';
import { parseHTML } from 'linkedom';
import { HUB_PROTOTYPE_PREFIX, hubVariants } from '../src/lib/docs-hub-prototype.mjs';

const output = new URL('../.vercel/output/static/', import.meta.url);
const disabled = process.argv.includes('--disabled');
let originalLinks;
const destinations = new Set();
const originalSummaries = [
	'Infrastructure for building, running, and improving your software-development workflows.',
	'The desktop terminal for running commands, editing code, and working with coding agents.',
	"Warp's built-in coding agent. Explore its capabilities or use it in another terminal with the CLI.",
];
const revisedSummaries = [
	'Open, flexible infrastructure for building your own software factory. Define development workflows as code, connect your tools, and measure the results.',
	'A modern terminal for working alongside coding agents, with built-in command input and code review.',
	'Warp’s built-in agent for writing code, investigating bugs, and working directly with your terminal tools.',
];
const revisedProductLinks = [
	['/factories/', '/factories/quickstart/', '/factories/factory-as-code/', '/platform/overview/', '/platform/triggers/scheduled-agents/'],
	['/quickstart/', '/getting-started/quickstart/installation-and-setup/', '/terminal/editor/', '/terminal/appearance/themes/', '/code/overview/'],
	['/agents/', '/agents/capabilities/', '/agents/capabilities/full-terminal-use/', '/agents/capabilities/agent-profiles-permissions/', '/agents/cli/'],
];

for (const variant of hubVariants) {
	const page = new URL(`.${HUB_PROTOTYPE_PREFIX}${variant.id}/index.html`, output);
	if (disabled) {
		await assert.rejects(access(page), { code: 'ENOENT' });
		continue;
	}
	const { document } = parseHTML(await readFile(page, 'utf8'));
	assert.equal(document.querySelectorAll('h1').length, 1, variant.id);
	assert.equal(document.querySelector('html').hasAttribute('data-has-sidebar'), false, variant.id);
	assert.equal(document.querySelector('main').hasAttribute('data-pagefind-body'), false, variant.id);
	const robots = [...document.querySelectorAll('meta[name="robots"]')].map((meta) => meta.content);
	assert.deepEqual(robots, ['noindex, nofollow'], variant.id);
	assert.ok(document.querySelector('site-search dialog'), 'Search must exist outside the sidebar');
	assert.ok(document.querySelector('.hub-tools'), 'Neutral prototype header must render');
	assert.equal(document.querySelector('.warp-topic-nav'), null, 'No selected product navigation');
	assert.equal(document.querySelectorAll('[data-hub-prototype] h3').length, 3);
	if (variant.id === 'products') {
		assert.equal(document.querySelector('.review-strip'), null, 'Selected A has no study controls');
		assert.equal(document.querySelectorAll('[data-hub-prototype] details').length, 0, 'Selected A has no bottom review dropdowns');
	} else {
		assert.equal(document.querySelectorAll('[aria-label="Compare landing-page prototypes"] a[aria-current="page"]').length, 1);
		assert.equal(document.querySelectorAll('[data-hub-prototype] details').length, 2, 'Reference layouts keep their review controls');
	}
	const links = [...document.querySelectorAll('[data-hub-destination], [data-hub-resource]')]
		.map((link) => link.getAttribute('href')).sort();
	assert.equal(links.length, 21, 'Keep the destination set bounded');
	assert.equal(new Set(links).size, links.length, 'No duplicate destination padding');
	const products = [...document.querySelectorAll('[data-hub-prototype] article[data-product]')];
	assert.deepEqual(products.map((product) => product.querySelector('p').textContent), variant.id === 'products' ? revisedSummaries : originalSummaries);
	if (variant.id === 'products') {
		assert.deepEqual(products.map((product) => [...product.querySelectorAll('[data-hub-destination]')].map((link) => link.getAttribute('href'))), revisedProductLinks, 'A must use the approved link order, with CLI last');
	} else {
		originalLinks ??= links;
		assert.deepEqual(links, originalLinks, 'B and C preserve their original destinations');
		assert.ok(links.includes('/agents/cli/quickstart/'), 'Original CLI installation link is retained');
		assert.ok(links.includes('/terminal/windows/tabs/'), 'Original Terminal tabs link is retained');
	}
	for (const link of document.querySelectorAll('[data-hub-prototype] a')) {
		const href = link.getAttribute('href');
		assert.ok(href?.startsWith('/'), `Expected local, real destination: ${href}`);
		assert.notEqual(href, '#');
		destinations.add(href);
	}
}

for (const href of destinations) {
	const { document } = parseHTML(await readFile(new URL(`.${href}index.html`, output), 'utf8'));
	assert.ok(document.querySelector('h1'), `Destination has a heading: ${href}`);
	assert.equal(document.querySelector('meta[http-equiv="refresh"]'), null, `Not a redirect stub: ${href}`);
}

for (const file of ['sitemap-0.xml', 'llms.txt', 'llms-full.txt']) {
	assert.equal((await readFile(new URL(file, output), 'utf8')).includes(HUB_PROTOTYPE_PREFIX), false, file);
}

const { document: home } = parseHTML(await readFile(new URL('index.html', output), 'utf8'));
assert.equal(home.querySelector('[data-hub-prototype]'), null, 'The public homepage stays unchanged');
assert.ok(home.querySelector('.warp-topic-nav'), 'Existing docs navigation stays available');
console.log(disabled
	? 'Normal build excludes all three review routes; public homepage remains unchanged.'
	: `Revised A and original B/C validated; ${destinations.size} linked destinations resolve; discovery indexes exclude prototypes.`);
