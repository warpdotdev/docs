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
let directoryContent;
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
	['/factories/', '/factories/factory-as-code/', '/platform/overview/', '/platform/triggers/scheduled-agents/'],
	['/quickstart/', '/terminal/editor/', '/terminal/appearance/themes/', '/code/overview/'],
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
	assert.equal(document.querySelectorAll('[data-hub-prototype] article[data-product] h3').length, 3);
	if (isDirectory) {
		assert.equal(document.querySelectorAll('script[data-warp-search-enhancements]').length, 1, 'Sidebar-free hubs initialize shared search once');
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
		assert.deepEqual([...document.querySelectorAll('.directory-section > h2')].map((heading) => heading.textContent), ['Get started', 'Go further', 'Resources and support']);
		const starters = [...document.querySelectorAll('[data-hub-starter]')];
		const nextSteps = [...document.querySelectorAll('[data-hub-next-step]')];
		assert.deepEqual(starters.map((starter) => starter.querySelector('h3 span').textContent), ['Create your first factory', 'Run your first commands in Warp', 'Start a conversation with the Warp Agent']);
		assert.deepEqual(starters.map((starter) => starter.querySelector('h3 a').getAttribute('href')), ['/factories/quickstart/', '/quickstart/', '/quickstart/#5-ask-your-first-agent-question']);
		assert.deepEqual(starters.map((starter) => starter.querySelector('p').textContent), [
			'Connect your repositories, send a small request, and review the pull request your factory returns.',
			'Install Warp, edit multiline commands, and learn how Blocks organize command output.',
			'Ask a question about your project, then use follow-up prompts to investigate an issue or make a change.',
		]);
		assert.deepEqual([...document.querySelectorAll('.starting-alternatives a')].map((link) => link.getAttribute('href')), ['/getting-started/quickstart/installation-and-setup/', '/agents/cli/quickstart/']);
		assert.equal(document.querySelector('.starting-alternatives').getAttribute('aria-label'), 'Other ways to start');
		assert.equal(document.querySelectorAll('.documentation-card').length, 12, 'All three lower sections use the shared card');
		for (const card of document.querySelectorAll('.documentation-card')) {
			assert.equal(card.querySelectorAll('h3 a').length, 1, 'One consistent primary link per card');
			assert.equal(card.querySelectorAll('a').length, 1, 'No uneven per-card secondary links');
			assert.ok(card.querySelector('p')?.textContent.trim(), 'Each card has a visible description');
		}
		assert.equal(document.querySelectorAll('.directory-section > .documentation-grid').length, 3);
		assert.equal(document.querySelectorAll('[data-hub-resource-card]').length, 6, 'Resources has equal card treatment');
		assert.equal(document.querySelector('.starter-secondary, .quiet-resources, .resources-heading'), null, 'Remove the old inconsistent row treatments');
		assert.deepEqual(nextSteps.map((topic) => topic.querySelector('h3 span').textContent), ['Use Claude Code or Codex in Warp', 'Connect tools with MCP', 'Run your first cloud agent']);
		assert.deepEqual(nextSteps.map((topic) => topic.querySelector('h3 a').getAttribute('href')), ['/agents/cli-agents/overview/', '/agents/capabilities/mcp/', '/platform/quickstart/']);
		assert.deepEqual(nextSteps.map((topic) => topic.querySelector('p').textContent), [
			'Run a supported coding agent inside Warp and configure the features available for it.',
			'Give local agents access to tools and data sources by configuring an MCP server.',
			'Choose an environment, send a task to a cloud agent, and inspect its commands and results.',
		]);
		const content = [...document.querySelectorAll('[data-hub-starter], [data-hub-next-step]')].map((topic) => topic.textContent);
		directoryContent ??= content;
		assert.deepEqual(content, directoryContent, 'Both visual treatments share the same starter content');
		const sectionOrder = [...document.querySelectorAll('.docs-directory > section')].map((section) => ['offerings', 'directory-starting', 'directory-further', 'directory-resources'].find((name) => section.classList.contains(name)));
		assert.deepEqual(sectionOrder, ['offerings', 'directory-starting', 'directory-further', 'directory-resources']);
		assert.equal(document.querySelector('.offering-card a[href="/factories/quickstart/"]'), null, 'Promote factory setup instead of repeating its old card link');
		assert.equal(document.querySelector('.offering-card a[href="/getting-started/quickstart/installation-and-setup/"]'), null, 'Promote Terminal setup instead of repeating its old card link');
		assert.deepEqual([...document.querySelectorAll('[data-primary-entry] > span:first-child')].map((label) => label.textContent), ['Explore Warp Factories', 'Explore Warp Terminal', 'Explore the Warp Agent'], 'Use consistent primary-entry verbs in both treatments');
		assert.equal(document.querySelectorAll('.product-visual [role="img"][aria-label], .product-visual img[alt]').length, 3);
		assert.equal(document.querySelectorAll('.product-visual figcaption').length, 3);
		assert.equal(document.querySelector('#copy-dropdown-wrapper'), null, 'Hub has no inherited article copy menu');
		if (variant.id === 'products-windows') {
			assert.deepEqual([...document.querySelectorAll('.product-visual img')].map((image) => image.getAttribute('data-product-window')), ['factories', 'terminal', 'agent']);
			assert.equal(document.querySelectorAll('.product-window-stage img').length, 3, 'All interfaces share one frame treatment');
			assert.ok([...document.querySelectorAll('.product-visual img')].every((image) => image.getAttribute('width') === '800' && image.getAttribute('height') === '544'), 'Use interface-only crops with a consistent aspect ratio');
			assert.ok([...document.querySelectorAll('.product-visual img')].every((image) => image.getAttribute('src')?.includes('product-interface')), 'Do not render the original colored-background exports');
			assert.ok([...document.querySelectorAll('.product-visual img')].every((image) => image.getAttribute('alt')?.startsWith('Placeholder product visual')));
			assert.ok([...document.querySelectorAll('.product-visual figcaption')].every((caption) => caption.textContent.includes('Placeholder')));
			assert.equal(document.querySelector('.mini-window'), null, 'Original interface studies have been replaced');
		} else {
			assert.equal(document.querySelectorAll('.product-visual svg[role="img"]').length, 3);
			assert.equal(document.querySelector('.product-visual img'), null, 'Illustrated treatment stays unchanged');
		}
		assert.equal(document.querySelectorAll('[data-hub-prototype] details').length, 0, 'Selected A has no bottom review dropdowns');
	} else {
		assert.equal(document.querySelector('[data-hub-starter], [data-hub-next-step]'), null, 'B/C keep their original content');
		assert.equal(document.querySelector('script[data-warp-search-enhancements]'), null, 'B/C retain their historical search presentation');
		assert.equal(document.querySelector('[data-hub-transition]'), null, 'B/C keep their historical header');
		assert.equal(document.querySelectorAll('[aria-label="Compare landing-page prototypes"] a[aria-current="page"]').length, 1);
		assert.equal(document.querySelectorAll('[data-hub-prototype] details').length, 2, 'Reference layouts keep their review controls');
	}
	const links = [...document.querySelectorAll('[data-hub-destination], [data-hub-resource]')]
		.map((link) => link.getAttribute('href')).sort();
	assert.equal(links.length, isDirectory ? 27 : 21, 'Keep the destination set bounded');
	const duplicates = links.filter((href, index) => links.indexOf(href) !== index);
	assert.deepEqual(duplicates, isDirectory ? ['/quickstart/'] : [], 'Only Terminal overview and its first-use path intentionally share a destination');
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

for (const href of ['/', '/factories/', '/factories/quickstart/', '/quickstart/', '/agents/', '/agents/cli/', '/platform/overview/', '/guides/', '/support-and-community/plans-and-billing/']) {
	const { document } = parseHTML(await readFile(new URL(`.${href}index.html`, output), 'utf8'));
	assert.equal(document.querySelector('[data-hub-transition], [data-hub-home], [data-hub-resources-menu]'), null, href);
	assert.ok(document.querySelector('.topic-nav-slot .warp-topic-nav'), href);
	assert.equal(document.querySelectorAll('script[data-warp-search-enhancements]').length, 1, href);
	assert.equal(document.querySelectorAll('site-search').length, 1, href);
	const searchHost = href === '/' ? '.home-search-bar' : '.warp-sidebar-search';
	assert.ok(document.querySelector(`${searchHost} site-search`), href);
	checkAsk(document, `${searchHost} .warp-kapa-button`);
	assert.equal(document.querySelector('link[rel="canonical"]')?.getAttribute('href'), `https://docs.warp.dev${href}`);
}

const { document: home } = parseHTML(await readFile(new URL('index.html', output), 'utf8'));
assert.deepEqual([...home.querySelectorAll('h1')].map((h) => h.textContent.trim()), ['Getting started with Warp']);
assert.equal(home.querySelector('[data-hub-prototype], #copy-dropdown-wrapper, .right-sidebar'), null);
assert.ok(home.querySelector('main[data-pagefind-body]'));
assert.equal(home.querySelector('.warp-topic-nav a[aria-current="page"]'), null);
assert.equal(home.querySelector('.sidebar-pane'), null);
assert.ok(home.querySelector('[data-home-mobile-menu]'));
assert.equal(home.querySelector('a.site-title')?.getAttribute('href'), '/');
const products = [...home.querySelectorAll('.home-products section')];
assert.deepEqual(products.map((p) => p.querySelector('h2 a')?.getAttribute('href')), ['/factories/', '/quickstart/', '/agents/']);
for (const product of products) {
	const image = product.querySelector('img');
	assert.ok(image?.getAttribute('alt')?.trim() && !/placeholder/i.test(image.getAttribute('alt')));
	await access(new URL(`.${image.getAttribute('src')}`, output));
}
assert.deepEqual([...home.querySelectorAll('.home-starters h3 a')].map((a) => a.getAttribute('href')),
	['/factories/quickstart/', '/getting-started/quickstart/installation-and-setup/', '/quickstart/#5-ask-your-first-agent-question']);
for (const id of ['warp', 'warp-agent', 'warp-factories', 'automation-platform', 'how-the-workflows-fit-together', 'related-pages']) {
	assert.ok(home.getElementById(id), `missing published homepage fragment: #${id}`);
}
for (const link of home.querySelectorAll('.docs-home a[href^="/"]')) destinations.add(link.getAttribute('href'));

const { document: api } = parseHTML(await readFile(new URL('api/index.html', output), 'utf8'));
assert.equal(api.querySelector('.warp-topbar__docs').textContent.trim(), 'Docs');
assert.equal(api.querySelector('.warp-topbar__docs').getAttribute('href'), '/');
assert.equal(api.querySelector('[data-hub-home]'), null);
assert.equal(api.querySelector('[data-hub-transition]'), null, 'Scalar keeps its specialized shell');
assert.equal(api.querySelector('site-search'), null, 'Do not inject Starlight search into Scalar');
assert.equal(api.querySelector('.warp-kapa-button'), null, 'Scalar keeps its specialized controls');
assert.equal(api.querySelector('script[data-warp-search-enhancements]'), null, 'Scalar does not load Starlight search enhancements');
assert.equal(api.querySelector('link[rel="canonical"]').getAttribute('href'), 'https://docs.warp.dev/api/');

for (const href of destinations) {
	const { pathname, hash } = new URL(href, 'https://docs.warp.dev');
	const { document } = parseHTML(await readFile(new URL(`.${pathname}index.html`, output), 'utf8'));
	assert.ok(document.querySelector('h1'), `Destination has a heading: ${href}`);
	assert.equal(document.querySelector('meta[http-equiv="refresh"]'), null, `Not a redirect stub: ${href}`);
	if (hash) assert.ok(document.getElementById(decodeURIComponent(hash.slice(1))), `Destination anchor exists: ${href}`);
}

for (const file of ['sitemap-0.xml', 'llms.txt', 'llms-full.txt']) {
	assert.equal((await readFile(new URL(file, output), 'utf8')).includes(HUB_PROTOTYPE_PREFIX), false, file);
}

console.log(disabled
	? `Public homepage validated: ${destinations.size} destinations; all ${hubVariants.length} review routes excluded.`
	: `Both visual treatments of A and original B/C validated; ${destinations.size} linked destinations resolve; discovery indexes exclude prototypes.`);
