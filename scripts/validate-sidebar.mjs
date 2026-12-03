import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseHTML } from 'linkedom';

const repo = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const output = resolve(repo, process.argv[2] ?? '.vercel/output/static');

function documentAt(route) {
	return parseHTML(readFileSync(join(output, route, 'index.html'), 'utf8')).document;
}

const entries = ['', 'agents', 'factories', 'platform/overview', 'changelog/2026',
	'support-and-community', 'enterprise', 'guides'];
let groups = 0;
const listedRoutes = new Map();
for (const route of entries) {
	const document = documentAt(route);
	const sidebar = document.querySelector('.sidebar-pane');
	assert.ok(sidebar, `missing sidebar: /${route}`);
	const topic = document.querySelector('.warp-topic-nav a[aria-current="page"]')?.getAttribute('href');
	for (const link of sidebar.querySelectorAll('sl-sidebar-state-persist a[href]')) {
		const href = link.getAttribute('href');
		if (!href.startsWith('/') || href.startsWith('//')) continue;
		const path = href.split(/[?#]/)[0].replace(/^\/|\/$/g, '');
		// The Scalar API reference has its own shell, not a Starlight sidebar.
		if (path === 'api') continue;
		if (!listedRoutes.has(path)) listedRoutes.set(path, topic);
	}
	for (const group of sidebar.querySelectorAll('details')) {
		const nested = Boolean(group.parentElement.closest('details'));
		const active = Boolean(group.querySelector('a[aria-current="page"]'));
		assert.equal(group.hasAttribute('open'), !nested || active,
			`wrong expansion state on /${route}: ${group.querySelector('summary')?.textContent.trim()}`);
		groups++;
	}
}

for (const [route, topic] of listedRoutes) {
	const document = documentAt(route);
	const sidebar = document.querySelector('.sidebar-pane');
	assert.equal(document.querySelector('.warp-topic-nav a[aria-current="page"]')?.getAttribute('href'),
		topic, `wrong owning topic: /${route}`);
	const active = sidebar?.querySelector('a[aria-current="page"]');
	assert.ok(active, `listed page missing current sidebar link: /${route}`);
	assert.equal(active.getAttribute('href').replace(/^\/|\/$/g, ''), route,
		`wrong highlighted page: /${route}`);
	for (let group = active.closest('details'); group; group = group.parentElement.closest('details')) {
		assert.ok(group.hasAttribute('open'), `active ancestor closed: /${route}`);
	}
}

const factories = documentAt('factories');
const automation = [...factories.querySelectorAll('.sidebar-pane details')]
	.find((group) => group.querySelector(':scope > summary')?.textContent.trim() === 'Automations');
assert.ok(automation?.querySelector('a[href="/factories/automations/"]'));
assert.ok(automation?.querySelector('a[href="/factories/automation-triggers/"]'));
assert.ok(!automation.hasAttribute('open'));
for (const route of ['factories/automations', 'factories/automation-triggers']) {
	const activeGroup = [...documentAt(route).querySelectorAll('.sidebar-pane details')]
		.find((group) => group.querySelector(':scope > summary')?.textContent.trim() === 'Automations');
	assert.ok(activeGroup?.hasAttribute('open'), `active automation ancestor closed: ${route}`);
}

for (const route of ['factories/developer-tools', 'factories/api-and-sdk']) {
	const body = documentAt(route).querySelector('main .sl-markdown-content');
	for (const sdk of ['python', 'typescript']) {
		assert.ok([...body.querySelectorAll('a[href]')].some((link) =>
			link.textContent.toLowerCase().includes(`${sdk} sdk`)), `missing ${sdk} SDK link: ${route}`);
	}
}
assert.ok(documentAt('factories/developer-tools').querySelector(
	'main a[href="/factories/api-and-sdk/demo-sentry-monitoring-with-sdk/"]'));
assert.ok(documentAt('factories/api-and-sdk/demo-sentry-monitoring-with-sdk').querySelector('h1'));
console.log(`Sidebar OK: ${entries.length} tabs, ${groups} groups, ${listedRoutes.size} active paths, and SDK/demo discovery.`);
