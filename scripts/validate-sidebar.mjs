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
for (const route of entries) {
	const sidebar = documentAt(route).querySelector('.sidebar-pane');
	assert.ok(sidebar, `missing sidebar: /${route}`);
	for (const group of sidebar.querySelectorAll('details')) {
		const nested = Boolean(group.parentElement.closest('details'));
		const active = Boolean(group.querySelector('a[aria-current="page"]'));
		assert.equal(group.hasAttribute('open'), !nested || active,
			`wrong expansion state on /${route}: ${group.querySelector('summary')?.textContent.trim()}`);
		groups++;
	}
}

const factories = documentAt('factories');
const automation = [...factories.querySelectorAll('.sidebar-pane details')]
	.find((group) => group.querySelector(':scope > summary')?.textContent.trim() === 'Factory Automations');
assert.ok(automation?.querySelector('a[href="/factories/automations/"]'));
assert.ok(automation?.querySelector('a[href="/factories/automation-triggers/"]'));
assert.ok(!automation.hasAttribute('open'));
for (const route of ['factories/automations', 'factories/automation-triggers']) {
	const activeGroup = [...documentAt(route).querySelectorAll('.sidebar-pane details')]
		.find((group) => group.querySelector(':scope > summary')?.textContent.trim() === 'Factory Automations');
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
console.log(`Sidebar OK: ${entries.length} tabs, ${groups} groups, active ancestors, and SDK/demo discovery.`);
