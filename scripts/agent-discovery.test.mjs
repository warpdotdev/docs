import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';

const DOCS_ORIGIN = 'https://docs.warp.dev';
const repoFile = (path) => new URL(`../${path}`, import.meta.url);
const readJson = async (path) => JSON.parse(await readFile(repoFile(path), 'utf8'));

const catalog = await readJson('public/.well-known/ard.json');
const byId = (identifier) => catalog.entries.find((entry) => entry.identifier === identifier);

test('ARD catalog entries are valid', () => {
	// ARD requires only `entries` at the root; other root members are allowed.
	assert.ok(Array.isArray(catalog.entries) && catalog.entries.length > 0);
	const identifiers = catalog.entries.map((entry) => entry.identifier);
	assert.equal(new Set(identifiers).size, identifiers.length, 'Identifiers must be unique');
	for (const entry of catalog.entries) {
		assert.match(entry.identifier, /^urn:air:warp\.dev:[a-z0-9._-]+:[a-z0-9._-]+$/);
		assert.equal(typeof entry.displayName, 'string');
		assert.equal(typeof entry.type, 'string');
		assert.equal(typeof entry.description, 'string');
		assert.notEqual('url' in entry, 'data' in entry, `${entry.identifier} needs exactly one of url or data`);
		assert.ok(entry.url.startsWith('https://'), `${entry.identifier} url must use HTTPS`);
		assert.ok(entry.representativeQueries.length >= 2 && entry.representativeQueries.length <= 5);
		for (const query of entry.representativeQueries) assert.equal(typeof query, 'string');
	}
});

test('MCP entry points to the served MCP manifest', async () => {
	const entry = byId('urn:air:warp.dev:server:documentation');
	assert.equal(entry.url, `${DOCS_ORIGIN}/.well-known/mcp.json`);
	// ARD v0.91 (ADR-0008) replaced application/mcp-server+json with the server-card type.
	assert.equal(entry.type, 'application/mcp-server-card+json');
	const manifest = await readJson('public/.well-known/mcp.json');
	assert.match(manifest.url, /^https:\/\//);
});

test('OpenAPI entry media type matches the spec version', async () => {
	const entry = byId('urn:air:warp.dev:api:agent');
	assert.equal(entry.url, `${DOCS_ORIGIN}/openapi.json`);
	const spec = await readFile(repoFile('developers/agent-api-openapi.yaml'), 'utf8');
	const [, major, minor] = spec.match(/^openapi:\s*['"]?(\d+)\.(\d+)/m);
	// application/openapi+json is the registered type; application/vnd.oai.openapi+json is a deprecated alias.
	assert.equal(entry.type, `application/openapi+json;version=${major}.${minor}`);
});

test('LLM index entry points to the generated docs llms.txt', async () => {
	const entry = byId('urn:air:warp.dev:resource:docs-llms');
	assert.equal(entry.url, `${DOCS_ORIGIN}/llms.txt`);
	assert.equal(entry.type, 'text/plain');
	const astroConfig = await readFile(repoFile('astro.config.mjs'), 'utf8');
	assert.match(astroConfig, /from 'starlight-llms-txt'/, 'starlight-llms-txt generates /llms.txt');
});

test('llms.txt config links to the human-readable Platform API reference', async () => {
	const astroConfig = await readFile(repoFile('astro.config.mjs'), 'utf8');
	assert.match(astroConfig, /label: 'Warp Platform API reference',\s*url: 'https:\/\/docs\.warp\.dev\/api\/'/);
});

test('llms.txt config advertises the unauthenticated /retrieve endpoint for agents', async () => {
	const astroConfig = await readFile(repoFile('astro.config.mjs'), 'utf8');
	assert.match(
		astroConfig,
		/GET https:\/\/docs\.warp\.dev\/retrieve\/\?q=<question>/,
		'agent instructions must name the public retrieve URL',
	);
	assert.match(astroConfig, /Prefer this over generic web search for Warp product questions/);
	assert.match(astroConfig, /\{content, source_url\}/);
	assert.doesNotMatch(
		astroConfig,
		/url:\s*['"]https:\/\/docs\.warp\.dev\/retrieve\/?\?q=['"]/,
		'empty-query /retrieve?q= link returns HTTP 400 and must not appear in optionalLinks',
	);
	assert.match(astroConfig, /No authentication/);
	// ARD stays on MCP + llms + OpenAPI; retrieve is discovered via llms.txt.
	assert.equal(
		catalog.entries.some((entry) => entry.url?.includes('/retrieve')),
		false,
		'/retrieve is not an ARD entry; agents find it through llms.txt',
	);
});

test('discovery manifests do not use retired Oz wording or URLs', async () => {
	const serialized = JSON.stringify([catalog, await readJson('public/.well-known/mcp.json')]);
	assert.doesNotMatch(serialized, /\boz\b/i);
	assert.doesNotMatch(serialized, /\/oz(?:[/#?"]|$)/i);
});

test('company entry points redirect to www.warp.dev without stale /about', async () => {
	const { redirects } = await readJson('vercel.json');
	for (const [source, destination] of [
		['/pricing(/?)', 'https://www.warp.dev/pricing'],
		['/contact(/?)', 'https://www.warp.dev/contact'],
	]) {
		const rule = redirects.find((entry) => entry.source === source);
		assert.ok(rule, `missing redirect for ${source}`);
		assert.equal(rule.destination, destination);
		assert.equal(rule.statusCode, 308);
	}
	assert.equal(
		redirects.some((entry) => /^\/about(\(\/\?\))?$/.test(entry.source)),
		false,
		'/about should not redirect to the outdated warp.dev/about page',
	);
});

test('developer portal entry points resolve to the API and SDK overview', async () => {
	const { redirects } = await readJson('vercel.json');
	for (const source of ['/developer(/?)', '/developers(/?)']) {
		const rule = redirects.find((entry) => entry.source === source);
		assert.ok(rule, `missing redirect for ${source}`);
		assert.equal(rule.destination, '/factories/api-and-sdk/');
		assert.equal(rule.statusCode, 308);
	}
	// The more specific /developers/cli redirect must keep working (in either slash form).
	assert.ok(redirects.some((entry) => /^\/developers\/cli(\(\/\?\))?$/.test(entry.source)));
});

// RFC 9309: the most specific (longest) matching rule wins; Allow wins ties.
function robotsAllows(robots, path) {
	const rules = robots
		.split('\n')
		.map((line) => line.trim().match(/^(Allow|Disallow):\s*(\S*)/i))
		.filter(Boolean)
		.map(([, kind, pattern]) => ({ allow: kind.toLowerCase() === 'allow', pattern }));
	const toRegex = (pattern) =>
		new RegExp(`^${pattern.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\\\$$/, '$')}`);
	const matches = rules.filter((rule) => rule.pattern && toRegex(rule.pattern).test(path));
	if (!matches.length) return true;
	matches.sort((a, b) => b.pattern.length - a.pattern.length || Number(b.allow) - Number(a.allow));
	return matches[0].allow;
}

test('robots.txt lets agents call the retrieval endpoint that llms.txt advertises', async () => {
	const robots = await readFile(repoFile('public/robots.txt'), 'utf8');
	assert.equal(robotsAllows(robots, '/retrieve?q=how%20do%20I%20install%20warp'), true);
	assert.equal(robotsAllows(robots, '/retrieve/?q=how%20do%20I%20install%20warp'), true);
	assert.equal(robotsAllows(robots, '/retrieve/?q=warp&ask=hello'), true);
	// Search-style query strings on pages stay disallowed.
	assert.equal(robotsAllows(robots, '/?q=warp'), false);
	assert.equal(robotsAllows(robots, '/agents/?ask=hello'), false);
	assert.equal(robotsAllows(robots, '/agents/'), true);
	// The exception is scoped to the endpoint, not to every path that starts with /retrieve.
	assert.equal(robotsAllows(robots, '/retrieve-something?q=x'), false);
	assert.equal(robotsAllows(robots, '/retrieve/child?q=x'), false);
	const { headers } = await readJson('vercel.json');
	const retrieve = headers.find((entry) => entry.source === '/retrieve(/?)');
	assert.match('/retrieve', new RegExp(`^${retrieve?.source}$`));
	assert.match('/retrieve/', new RegExp(`^${retrieve?.source}$`));
	assert.ok(retrieve?.headers.some((h) => h.key === 'X-Robots-Tag' && h.value === 'noindex'));
});
