import assert from 'node:assert/strict';
import { readFile, access } from 'node:fs/promises';
import { parseHTML } from 'linkedom';
import { HUB_PROTOTYPE_PREFIX, hubVariants, hubVisualTreatments, isProductDirectoryVariant } from '../src/lib/docs-hub-prototype.mjs';

const output = new URL('../.vercel/output/static/', import.meta.url);
const disabled = process.argv.includes('--disabled');
const expectedAskCount = process.argv.includes('--ask-configured') ? 1 : process.argv.includes('--ask-unconfigured') ? 0 : undefined;
function checkAsk(document, selector, expected = expectedAskCount) {
	const count = document.querySelectorAll('.warp-kapa-button').length;
	assert.ok(count <= 1, 'Ask must not render duplicate launchers');
	assert.equal(document.querySelectorAll(selector).length, count, 'Ask belongs beside the page Search control');
	if (expected !== undefined) assert.equal(count, expected, 'Ask matches the tested integration configuration');
}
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
	const isDirectory = isProductDirectoryVariant(variant.id);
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
	checkAsk(document, '.hub-tools .warp-kapa-button');
	assert.equal(document.querySelector('.warp-topic-nav'), null, 'No selected product navigation');
	assert.equal(document.querySelectorAll('[data-hub-prototype] h3').length, 3);
	if (isDirectory) {
		assert.ok(document.querySelector('[data-hub-transition]'), 'A uses the shared global header');
		assert.equal(document.querySelector('[data-hub-home]').getAttribute('href'), `${HUB_PROTOTYPE_PREFIX}${variant.id}/`);
		assert.equal(document.querySelectorAll('[data-hub-resources-menu] a').length, 6);
		assert.equal(document.querySelector('[data-hub-resources-menu]').hasAttribute('open'), false);
		assert.equal(document.querySelectorAll('site-search').length, 1);
		assert.equal(document.querySelector('.review-strip'), null, 'Selected A uses only visual comparison controls');
		const toggles = [...document.querySelectorAll('[aria-label="Visual treatment"] a')];
		assert.deepEqual(toggles.map((link) => link.getAttribute('href')), hubVisualTreatments.map((item) => `${HUB_PROTOTYPE_PREFIX}${item.variant}/`));
		assert.equal(toggles.filter((link) => link.getAttribute('aria-current') === 'page').length, 1);
		assert.equal(toggles.find((link) => link.getAttribute('aria-current') === 'page').getAttribute('href'), `${HUB_PROTOTYPE_PREFIX}${variant.id}/`);
		assert.equal(document.querySelectorAll('.directory-hero p').length, 0, 'Both treatments omit the visible subtitle');
		assert.equal(document.querySelector('.hero-rule'), null, 'No decorative carousel-like indicator');
		assert.equal(document.querySelector('.hero-eyebrow'), null, 'No redundant documentation eyebrow');
		assert.equal(document.querySelector('meta[name="description"]').content, 'Choose documentation for Warp Factories, Warp Terminal, or the Warp Agent. Review-only landing-page prototype.', 'Keep the metadata description');
		assert.equal(document.querySelectorAll('[data-primary-entry]').length, 3);
		assert.deepEqual([...document.querySelectorAll('[data-primary-entry] > span:first-child')].map((label) => label.textContent), ['Explore Warp Factories', 'Explore Warp Terminal', 'Explore the Warp Agent'], 'Use consistent primary-entry verbs in both treatments');
		assert.equal(document.querySelectorAll('.product-visual [role="img"][aria-label]').length, 3);
		assert.equal(document.querySelectorAll('.product-visual figcaption').length, 3);
		assert.equal(document.querySelector('#copy-dropdown-wrapper'), null, 'Hub has no inherited article copy menu');
		if (variant.id === 'products-windows') {
			assert.equal(document.querySelectorAll('.window-stage').length, 3);
			assert.ok([...document.querySelectorAll('.product-visual figcaption')].every((caption) => caption.textContent.includes('Illustrative')));
		} else {
			assert.equal(document.querySelectorAll('.product-visual svg[role="img"]').length, 3);
		}
		assert.equal(document.querySelectorAll('[data-hub-prototype] details').length, 0, 'Selected A has no bottom review dropdowns');
	} else {
		assert.equal(document.querySelector('[data-hub-transition]'), null, 'B/C keep their historical header');
		assert.equal(document.querySelectorAll('[aria-label="Compare landing-page prototypes"] a[aria-current="page"]').length, 1);
		assert.equal(document.querySelectorAll('[data-hub-prototype] details').length, 2, 'Reference layouts keep their review controls');
	}
	const links = [...document.querySelectorAll('[data-hub-destination], [data-hub-resource]')]
		.map((link) => link.getAttribute('href')).sort();
	assert.equal(links.length, 21, 'Keep the destination set bounded');
	assert.equal(new Set(links).size, links.length, 'No duplicate destination padding');
	const products = [...document.querySelectorAll('[data-hub-prototype] article[data-product]')];
	assert.deepEqual(products.map((product) => product.querySelector('p').textContent), isDirectory ? revisedSummaries : originalSummaries);
	if (isDirectory) {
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

for (const href of ['/', '/factories/', '/factories/quickstart/', '/quickstart/', '/agents/', '/agents/cli/', '/guides/', '/support-and-community/plans-and-billing/']) {
	const { document } = parseHTML(await readFile(new URL(`.${href}index.html`, output), 'utf8'));
	const hasSidebar = document.querySelector('html').hasAttribute('data-has-sidebar');
	assert.equal(document.querySelectorAll('[data-hub-transition]').length, disabled ? 0 : 1, href);
	assert.equal(document.querySelectorAll('[data-hub-home]').length, disabled ? 0 : 1, href);
	if (disabled) {
		checkAsk(document, '.warp-sidebar-search .warp-kapa-button', hasSidebar ? expectedAskCount : 0);
		assert.equal(document.querySelector('[data-hub-resources-menu]'), null, href);
		if (hasSidebar) {
			assert.equal(document.querySelectorAll('.warp-sidebar-search site-search').length, 1, href);
			assert.ok(document.querySelector('.topic-nav-slot .warp-topic-nav'), href);
		}
	} else {
		checkAsk(document, '.hub-tools .warp-kapa-button');
		assert.equal(document.querySelectorAll('.hub-tools site-search').length, 1, href);
		assert.equal(document.querySelectorAll('site-search').length, 1, href);
		assert.equal(document.querySelector('.warp-sidebar-search'), null, href);
		assert.equal(document.querySelectorAll('.hub-secondary-navigation .warp-topic-nav').length, hasSidebar ? 1 : 0, href);
		assert.equal(document.querySelectorAll('[data-hub-resources-menu] a').length, 6, href);
		assert.equal(document.querySelector('[data-hub-home]').getAttribute('href'), `${HUB_PROTOTYPE_PREFIX}products/`, href);
	}
	assert.ok(document.querySelector('link[rel="canonical"]'), href);
}

const { document: api } = parseHTML(await readFile(new URL('api/index.html', output), 'utf8'));
assert.equal(api.querySelector('.warp-topbar__docs').textContent.trim(), disabled ? 'Docs' : 'Docs home');
assert.equal(api.querySelector('.warp-topbar__docs').getAttribute('href'), disabled ? '/' : `${HUB_PROTOTYPE_PREFIX}products/`);
assert.equal(api.querySelectorAll('[data-hub-home]').length, disabled ? 0 : 1);
assert.equal(api.querySelector('[data-hub-transition]'), null, 'Scalar keeps its specialized shell');
assert.equal(api.querySelector('site-search'), null, 'Do not inject Starlight search into Scalar');
assert.equal(api.querySelector('.warp-kapa-button'), null, 'Scalar keeps its specialized controls');
assert.equal(api.querySelector('link[rel="canonical"]').getAttribute('href'), 'https://docs.warp.dev/api/');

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
	? `Normal build excludes all ${hubVariants.length} review routes; public homepage remains unchanged.`
	: `Both visual treatments of A and original B/C validated; ${destinations.size} linked destinations resolve; discovery indexes exclude prototypes.`);
