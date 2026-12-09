import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { parseHTML } from 'linkedom';

const repo = resolve(import.meta.dirname, '..');
const output = join(repo, '.vercel/output/static');
const migration = JSON.parse(readFileSync(join(repo, 'src/data/billing-migration.json'), 'utf8'));
const base = 'support-and-community/plans-and-billing/';
const owners = ['credits', 'plans-pricing-refunds', 'add-on-credits', 'pricing-faqs'].map(name => base + name);
const load = path => parseHTML(readFileSync(join(output, path, 'index.html'), 'utf8')).document;
let anchors = 0;
function checkDestination(href, visited = new Set()) {
	assert.ok(!visited.has(href), `billing redirect loop: ${[...visited, href].join(' -> ')}`);
	visited.add(href);
	const url = new URL(href, 'https://docs.warp.dev');
	const key = url.pathname.replace(/^\//, '').replace(/\/$/, '');
	const page = load(url.pathname);
	const fragment = decodeURIComponent(url.hash.slice(1));
	if (fragment) assert.ok(page.getElementById(fragment), `missing billing destination: ${href}`);
	const config = migration[key] ?? migration[key + '/index'];
	const next = config?.anchors[fragment] ?? config?.defaultHref;
	if (next && next !== href) checkDestination(next, visited);
}
for (const [path, config] of Object.entries(migration)) {
	const route = path.replace(/\/index$/, '');
	const page = load(route);
	const allIds = [...page.querySelectorAll('main [id]')].map(el => el.id);
	assert.equal(allIds.length, new Set(allIds).size, `duplicate main-content IDs: ${route}`);
	for (const id of config.sourceAnchors) {
		assert.ok(page.getElementById(id), `lost legacy billing anchor: /${route}/#${id}`);
		checkDestination(config.anchors[id] ?? `/${route}/#${id}`);
		anchors++;
	}
	if (config.defaultHref) {
		checkDestination(config.defaultHref);
		assert.ok(page.querySelector('meta[name="robots"]')?.getAttribute('content').includes('noindex'),
			`legacy owner remains indexable: ${route}`);
	}
}
for (const path of owners) {
	const page = load(path);
	assert.equal(page.querySelector('.warp-topic-nav a[aria-current="page"]')?.getAttribute('href'),
		'/support-and-community/', `billing owner escaped Support: ${path}`);
	for (const group of page.querySelectorAll('starlight-tabs')) {
		assert.deepEqual([...group.querySelectorAll('[role="tab"]')].map(tab => tab.textContent.trim()),
			['Warp Agent', 'Warp Factories'], `wrong product tabs: ${path}`);
		assert.equal(group.querySelector('starlight-tabs'), null, `nested product tabs: ${path}`);
	}
	for (const link of page.querySelectorAll('main a[href]')) {
		const url = new URL(link.getAttribute('href'), `https://docs.warp.dev/${path}/`);
		if (url.origin === 'https://docs.warp.dev') checkDestination(url.pathname + url.hash);
	}
}
const usage = load(owners[0]);
assert.ok(usage.getElementById('example-cloud-run'));
assert.ok(usage.getElementById('platform-usage'));
assert.ok(usage.getElementById('local-platform-charges')?.closest('[role="tabpanel"]'));
assert.ok(usage.getElementById('factory-platform-charges')?.closest('[role="tabpanel"]'));
assert.equal(usage.getElementById('what-youre-charged-for').closest('[role="tabpanel"]'), null);
assert.ok(load(owners[2]).getElementById('purchase-limits-versus-usage-limits'));
assert.ok(load(owners[2]).getElementById('enterprise-spending-controls'));
console.log(`Billing migration validated: ${owners.length} Support owners, ${anchors} legacy anchors, canonical destinations and product tabs.`);
