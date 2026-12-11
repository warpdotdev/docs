import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import GithubSlugger from 'github-slugger';
import { parseHTML } from 'linkedom';
import routingUtils from '@vercel/routing-utils';

const repo = resolve(import.meta.dirname, '..');
const output = join(repo, '.vercel/output/static');
const config = JSON.parse(readFileSync(join(repo, 'vercel.json'), 'utf8'));
const migration = JSON.parse(readFileSync(join(repo, 'src/data/billing-migration.json'), 'utf8'));
const gitFile = (revision, path) => execFileSync('git', ['show', `${revision}:${path}`], { cwd: repo, encoding: 'utf8' });
const base = '/support-and-community/plans-and-billing/';
const { routes, error } = routingUtils.getTransformedRoutes({ trailingSlash: config.trailingSlash, redirects: config.redirects });
assert.equal(error, null);
const table = routes.filter(route => !route.handle).map(route => ({ ...route, re: new RegExp(route.src) }));
const documents = new Map();
const load = pathname => {
	if (!documents.has(pathname)) {
		documents.set(pathname, parseHTML(readFileSync(join(output, pathname, 'index.html'), 'utf8')).document);
	}
	return documents.get(pathname);
};

function serverDestination(href) {
	let current = new URL(href, 'https://docs.warp.dev');
	const seen = new Set();
	for (let hops = 0; hops < 3; hops++) {
		assert.ok(!seen.has(current.href), `server redirect loop: ${href}`);
		seen.add(current.href);
		const rule = table.find(rule => rule.re.test(current.pathname));
		if (!rule?.status) return current;
		assert.equal(rule.status, 308, `non-permanent billing redirect: ${href}`);
		assert.ok(hops < 2, `more than two redirect hops: ${href}`);
		const match = rule.re.exec(current.pathname);
		const location = rule.headers.Location.replace(/\$(\d+)/g, (_, key) => match[Number(key)] ?? '');
		const next = new URL(location, current);
		if (!next.hash && !location.includes('#')) next.hash = current.hash;
		if (!next.search) next.search = current.search;
		current = next;
	}
	assert.fail(`unresolved server redirect: ${href}`);
}

function htmlDestination(href, seen = new Set()) {
	const url = serverDestination(href);
	assert.ok(!seen.has(url.href), `client redirect loop: ${href}`);
	seen.add(url.href);
	const page = load(url.pathname);
	const fragment = decodeURIComponent(url.hash.slice(1));
	if (fragment) assert.ok(page.getElementById(fragment), `missing historical fragment: ${url.href}`);
	const key = url.pathname.replace(/^\/|\/$/g, '');
	const mapping = migration[key] ?? migration[key + '/index'];
	const next = mapping?.anchors[fragment] ?? mapping?.defaultHref;
	return next ? htmlDestination(next, seen) : { url, page };
}

function markdownDestination(href) {
	const url = serverDestination(href);
	const file = join(output, url.pathname);
	assert.ok(existsSync(file), `missing historical Markdown destination: ${url.href}`);
	const text = readFileSync(file, 'utf8');
	assert.ok(text.includes('\n# ') && text.length > 500, `historical Markdown is only a stub: ${url.href}`);
	return url;
}

function originalIds(text) {
	const slugger = new GithubSlugger();
	const headings = [...text.matchAll(/^#{2,6} (.+)$/gm)].map(match => slugger.slug(
		match[1].replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/[`*_]/g, ''),
	));
	return new Set([...headings, ...[...text.matchAll(/\bid="([^"]+)"/g)].map(match => match[1])]);
}

let fragments = 0;
for (const revision of ['62c271f3', '25fe683d']) {
	for (const [oldPath, target] of [
		[base + 'credits', base + 'usage-and-billing/'],
		['/factories/managing-plans-and-billing', base + 'factory-billing/'],
		['/enterprise/support-and-resources/billing', base + 'enterprise-billing/'],
		['/platform/team-access-billing-and-identity', '/platform/access-and-identity/'],
		[base + 'platform-credits', base + 'usage-and-billing/'],
	]) {
		const original = gitFile(revision, `src/content/docs${oldPath}.mdx`);
		for (const form of [oldPath, oldPath + '/']) {
			assert.equal(serverDestination(form).pathname, target);
			for (const id of originalIds(original)) {
				const result = htmlDestination(form + '#' + id);
				if (oldPath === base + 'platform-credits') {
					assert.equal(result.url.hash, '#platform-usage', 'retired platform sections intentionally use the general platform explanation');
				}
				fragments++;
			}
		}
		markdownDestination(oldPath + '.md');
	}
	for (const name of ['pricing-faqs', 'add-on-credits', 'plans-pricing-refunds', 'index']) {
		const pathname = name === 'index' ? base : base + name + '/';
		if (name === 'add-on-credits') {
			assert.equal(serverDestination(pathname).pathname, base + 'purchasing-usage/');
			assert.equal(serverDestination(pathname.slice(0, -1)).pathname, base + 'purchasing-usage/');
		}
		if (name === 'plans-pricing-refunds') {
			assert.equal(serverDestination(pathname).pathname, base + 'plans-and-funding/');
			assert.equal(serverDestination(pathname.slice(0, -1)).pathname, base + 'plans-and-funding/');
		}
		const original = gitFile(revision, `src/content/docs${base}${name}.mdx`);
		for (const id of originalIds(original)) {
			htmlDestination(pathname + '#' + id);
			fragments++;
		}
		markdownDestination(pathname.slice(0, -1) + '.md');
	}
}

const oldRules = new Map(JSON.parse(gitFile('62c271f3', 'vercel.json')).redirects.map(rule => [rule.source, rule.destination]));
const billing = /plans-and-billing|plans-and-pricing|plans-pricing-and-billing|support-and-billing|managing-plans-and-billing|enterprise\/support-and-resources\/billing|access-and-identity/;
let changed = 0;
for (const rule of config.redirects) {
	if (!billing.test(rule.source + rule.destination) || oldRules.get(rule.source) === rule.destination) continue;
	assert.ok(!/:[A-Za-z_]|\(\.\*\)/.test(rule.source), `add a concrete fixture for wildcard billing rule: ${rule.source}`);
	const sample = rule.source.replace('(/?)', '');
	if (sample.endsWith('.md')) markdownDestination(sample);
	else htmlDestination(sample);
	changed++;
}
for (const rule of config.redirects.filter(rule => /\/ai-(credits|requests)\(\/\?\)$/.test(rule.source))) {
	const source = rule.source.replace('(/?)', '');
	assert.equal(htmlDestination(source).url.pathname, base + 'usage-and-billing/');
	assert.equal(markdownDestination(source + '.md').pathname, base + 'usage-and-billing.md');
}
for (const [source, target] of [
	['/support-and-billing/plans-and-pricing/usage-overages', base + 'purchasing-usage/'],
	['/support-and-community/support-and-billing/subscription-management', base + 'managing-billing/'],
	['/platform/team-access-billing-and-identity-permissions', '/platform/access-and-identity/'],
]) assert.equal(htmlDestination(source).url.pathname, target);

assert.equal(serverDestination(base + 'platform-credits/#warp-factories').hash, '#platform-usage');
markdownDestination(base + 'platform-credits.md');
const enterprise = load(base + 'enterprise-billing/');
assert.equal(enterprise.getElementById('how-credits-work').nextElementSibling.querySelector('h2')?.id, 'inference-charges',
	'legacy inference explanation must not land at generic cloud billing');
const access = load('/platform/access-and-identity/');
let handoff = access.getElementById('billing-for-cloud-agent-runs').nextElementSibling;
while (handoff && !handoff.matches('.sl-heading-wrapper, h2')) handoff = handoff.nextElementSibling;
assert.equal(handoff?.querySelector('h2')?.id ?? handoff?.id, 'usage-requirements',
	'without JavaScript, old billing fragments must land beside the funding handoff, not at the footer');
assert.equal(htmlDestination('/support-and-community/support-and-billing/plans-and-pricing/add-on-credits/#id-2.-enable-auto-reload').url.pathname, base + 'purchasing-usage/');
const purchaseOriginal = gitFile('655e63e4', `src/content/docs${base}add-on-credits.mdx`);
const purchasePage = load(base + 'purchasing-usage/');
for (const id of originalIds(purchaseOriginal)) {
	assert.ok(purchasePage.getElementById(id), `purchasing URL migration lost current fragment: ${id}`);
	htmlDestination(base + 'add-on-credits/#' + id);
}
for (const source of [base + 'add-on-credits', base + 'add-on-credits/']) {
	const destination = serverDestination(source + '?from=billing#enabling-auto-reload');
	assert.equal(destination.pathname, base + 'purchasing-usage/');
	assert.equal(destination.search, '?from=billing');
	assert.equal(destination.hash, '#enabling-auto-reload');
}
assert.equal(markdownDestination(base + 'add-on-credits.md').pathname, base + 'purchasing-usage.md');
const plansOriginal = gitFile('309ea20b', `src/content/docs${base}plans-pricing-refunds.mdx`);
const plansPage = load(base + 'plans-and-funding/');
for (const id of originalIds(plansOriginal)) {
	assert.ok(plansPage.getElementById(id), `plans URL migration lost current fragment: ${id}`);
	htmlDestination(base + 'plans-pricing-refunds/#' + id);
}
for (const source of [base + 'plans-pricing-refunds', base + 'plans-pricing-refunds/']) {
	const destination = serverDestination(source + '?from=billing#funding-standalone-cloud-runs');
	assert.equal(destination.pathname, base + 'plans-and-funding/');
	assert.equal(destination.search, '?from=billing');
	assert.equal(destination.hash, '#funding-standalone-cloud-runs');
}
assert.equal(markdownDestination(base + 'plans-pricing-refunds.md').pathname, base + 'plans-and-funding.md');
assert.equal(htmlDestination('/support-and-community/support-and-billing/plans-and-pricing/ai-requests/#how-are-warp-ai-requests-calculated').url.pathname, base + 'usage-and-billing/');
console.log(`Historical billing routes validated: ${changed} changed/new literal rules; ${fragments} fragment requests reconstructed from two source revisions; Markdown and semantic landing checks.`);
