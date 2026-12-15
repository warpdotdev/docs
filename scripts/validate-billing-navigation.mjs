import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { parseHTML } from 'linkedom';

const repo = resolve(import.meta.dirname, '..');
const output = join(repo, '.vercel/output/static');
const migration = JSON.parse(readFileSync(join(repo, 'src/data/billing-migration.json'), 'utf8'));
const base = 'support-and-community/plans-and-billing/';
const owners = ['usage-and-billing', 'plans-and-funding', 'purchasing-usage', 'managing-billing', 'pricing-faqs', 'factory-billing', 'enterprise-billing'].map(name => base + name);
owners.push(base.slice(0, -1));
const load = path => parseHTML(readFileSync(join(output, path, 'index.html'), 'utf8')).document;
for (const retired of ['enterprise/support-and-resources/billing', 'factories/managing-plans-and-billing', base + 'credits', base + 'platform-credits', base + 'add-on-credits', base + 'plans-pricing-refunds', 'platform/team-access-billing-and-identity']) {
	assert.equal(existsSync(join(repo, 'src/content/docs', retired + '.mdx')), false);
	assert.equal(existsSync(join(output, retired, 'index.html')), false);
	assert.equal(existsSync(join(output, retired + '.md')), false);
	assert.equal(Object.hasOwn(migration, retired), false, 'retired pages must not need client-side routing');
}
for (const [path, title, sections] of [
	[owners[5], 'Factory billing', ['funding-factory-runs', 'inference-for-factory-workers', 'checking-your-teams-balance', 'purchasing-usage', 'upgrading-your-factory-plan', 'opening-the-admin-panel']],
	[owners[6], 'Enterprise billing', ['usage-under-your-contract', 'byollm-billing', 'reviewing-usage', 'spending-controls', 'managing-billing']],
]) {
	const page = load(path);
	assert.equal(page.querySelector('h1')?.textContent.trim(), title);
	assert.ok(page.querySelectorAll('main p').length > 10, `dedicated guide is only a link directory: ${path}`);
	assert.equal(page.querySelectorAll('main starlight-tabs').length, 0);
	for (const id of sections) assert.ok(page.getElementById(id), `missing dedicated task: ${path}#${id}`);
}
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
const landing = load(base);
assert.equal(landing.querySelector('h1')?.textContent.trim(), 'Plans and billing');
assert.deepEqual([...landing.querySelectorAll('main .sl-markdown-content > ul:first-of-type > li > strong')].map(node => node.textContent),
	['Inference', 'Compute', 'Platform'], 'billing landing page must explain the three charges');
assert.equal(landing.querySelector('script[data-billing-navigation]'), null, 'billing landing must not auto-redirect');
assert.ok(!landing.querySelector('meta[name="robots"]')?.getAttribute('content').includes('noindex'));
assert.ok(usage.getElementById('example-cloud-run'));
assert.ok(usage.getElementById('platform-usage'));
assert.ok(usage.getElementById('local-platform-charges')?.closest('[role="tabpanel"]'));
assert.ok(usage.getElementById('factory-platform-charges')?.closest('[role="tabpanel"]'));
assert.equal(usage.getElementById('what-youre-charged-for').closest('[role="tabpanel"]'), null);
assert.ok(load(owners[2]).getElementById('purchase-limits-versus-usage-limits'));
assert.ok(load(owners[2]).getElementById('enterprise-spending-controls'));
const coverage = JSON.parse(readFileSync(join(repo, 'src/data/billing-faq-coverage.json'), 'utf8'));
assert.equal(coverage.originalQuestionCount, 52);
assert.equal(coverage.questions.length, coverage.originalQuestionCount);
assert.equal(new Set(coverage.questions.map(question => question.originalId)).size, coverage.originalQuestionCount);
const faq = load(owners[4]);
assert.equal(coverage.questions.filter(question => question.disposition === 'updated').length, 3);
assert.ok(!faq.querySelector('main .sl-markdown-content').textContent.includes('May 2026'));
assert.ok(!load(owners[1]).querySelector('main .sl-markdown-content').textContent.includes('May 21'));
assert.equal(faq.querySelectorAll('main h3').length, 36);
assert.equal(faq.querySelectorAll('main starlight-tabs').length, 0, 'FAQ questions must remain visible');
for (const question of coverage.questions) {
	const source = base + 'pricing-faqs';
	const mapping = migration[source].anchors[question.originalId];
	const expected = question.disposition === 'retained' ? undefined : question.destination;
	assert.equal(mapping, expected, `original question routed away from its answer: ${question.question}`);
	checkDestination(question.destination);
	const url = new URL(question.destination, 'https://docs.warp.dev');
	const page = load(url.pathname);
	let heading = page.getElementById(decodeURIComponent(url.hash.slice(1)));
	if (!/^H[1-6]$/.test(heading.tagName)) {
		while (heading && !/^H[1-6]$/.test(heading.tagName)) heading = heading.nextElementSibling;
	}
	assert.ok(heading, `answer heading missing: ${question.question}`);
	const level = Number(heading.tagName.slice(1));
	const block = heading.closest('.sl-heading-wrapper') ?? heading;
	let text = '';
	for (let next = block.nextElementSibling; next; next = next.nextElementSibling) {
		const nextHeading = /^H[1-6]$/.test(next.tagName) ? next : next.querySelector('h1, h2, h3, h4, h5, h6');
		if (nextHeading && Number(nextHeading.tagName.slice(1)) <= level) break;
		text += ' ' + next.textContent;
	}
	assert.ok(text.trim().length > 80, `question has no substantive answer: ${question.question}`);
	for (const term of question.requiredTerms) {
		assert.ok(text.toLowerCase().includes(term.toLowerCase()),
			`answer lost "${term}": ${question.question}`);
	}
	const detail = new URL(question.detailOwner, 'https://docs.warp.dev');
	if (detail.origin === 'https://docs.warp.dev') checkDestination(detail.pathname + detail.hash);
}
console.log(`Billing migration validated: ${owners.length} Support owners, ${anchors} legacy anchors, canonical destinations and product tabs.`);
console.log(`FAQ coverage validated: ${coverage.questions.length} original questions, 36 visible answers, 14 task-guide destinations, 2 consolidated equivalents.`);
