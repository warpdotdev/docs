#!/usr/bin/env node
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { parseHTML } from 'linkedom';

const DOCS_ORIGIN = 'https://docs.warp.dev';
const WARP_ORIGIN = 'https://www.warp.dev';
const ORGANIZATION_ID = `${WARP_ORIGIN}/#organization`;
const WEBSITE_ID = `${DOCS_ORIGIN}/#website`;

function parseJsonLd(html) {
	const { document } = parseHTML(html);
	return Array.from(document.querySelectorAll('script[type="application/ld+json"]'), (script) =>
		JSON.parse(script.textContent),
	);
}

const homepageHtml = await readFile(
	new URL('../.vercel/output/static/index.html', import.meta.url),
	'utf8',
);
const payloads = parseJsonLd(homepageHtml);
const organizations = payloads.filter((payload) => payload['@type'] === 'Organization');
const websites = payloads.filter((payload) => payload['@type'] === 'WebSite');

assert.equal(organizations.length, 1, 'Expected exactly one Organization JSON-LD node');
assert.equal(websites.length, 1, 'Expected exactly one WebSite JSON-LD node');

assert.equal(organizations[0]['@id'], ORGANIZATION_ID);
assert.equal(organizations[0].url, WARP_ORIGIN);
// Same description as the Organization node on www.warp.dev, so both hosts describe one entity.
assert.equal(
	organizations[0].description,
	'Warp builds Warp Factories: open infrastructure for cloud software factories, defined in code.',
);
assert.ok(
	organizations[0].sameAs.every((url) => !url.startsWith('https://go.warp.dev/')),
	'sameAs lists identity profiles only, not signup links',
);
assert.deepEqual(organizations[0].address, {
	'@type': 'PostalAddress',
	streetAddress: '704 Broadway, #802',
	addressLocality: 'New York',
	addressRegion: 'NY',
	postalCode: '10003',
	addressCountry: 'US',
});
assert.deepEqual(organizations[0].contactPoint, {
	'@type': 'ContactPoint',
	contactType: 'customer support',
	email: 'support@warp.dev',
	url: `${WARP_ORIGIN}/contact`,
});
assert.equal(websites[0]['@id'], WEBSITE_ID);
assert.equal(websites[0].url, DOCS_ORIGIN);
assert.match(websites[0].description, /^Documentation for Warp\b/);
assert.deepEqual(websites[0].publisher, { '@id': ORGANIZATION_ID });

const { document } = parseHTML(homepageHtml);
const homepageText = document.querySelector('main').textContent.replace(/\s+/g, ' ').toLowerCase();
const topics = ['software factory', 'terminal', 'coding agents', 'cloud agents', 'Warp Factories', 'Warp Agent CLI'];
assert.deepEqual(websites[0].keywords, topics);
assert.deepEqual(organizations[0].knowsAbout, topics);
for (const topic of topics) {
	assert.ok(homepageText.includes(topic.toLowerCase()), `Homepage must visibly discuss "${topic}"`);
}

console.log('Homepage JSON-LD validation passed.');
