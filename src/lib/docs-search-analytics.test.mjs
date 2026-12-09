import assert from 'node:assert/strict';
import test from 'node:test';
import { parseHTML } from 'linkedom';
import {
	buildDocsSearchProperties,
	parsePagefindResultCount,
} from './docs-search-analytics.js';
import { handleRetrieveGet } from './kapa-agent-retrieval.js';

test('parsePagefindResultCount returns 0 for No results message', () => {
	const { document } = parseHTML(`
		<div class="pagefind-ui">
			<p class="pagefind-ui__message">No results for "xyzzy"</p>
		</div>
	`);
	assert.equal(parsePagefindResultCount(document), 0);
});

test('parsePagefindResultCount reads N results from message', () => {
	const { document } = parseHTML(`
		<div class="pagefind-ui">
			<p class="pagefind-ui__message">12 results</p>
			<li class="pagefind-ui__result"></li>
			<li class="pagefind-ui__result"></li>
		</div>
	`);
	assert.equal(parsePagefindResultCount(document), 12);
});

test('parsePagefindResultCount prefers leading count over no-results substring in query', () => {
	const { document } = parseHTML(`
		<div class="pagefind-ui">
			<p class="pagefind-ui__message">12 results for no results</p>
		</div>
	`);
	assert.equal(parsePagefindResultCount(document), 12);
});

test('parsePagefindResultCount parses comma-grouped totals', () => {
	const { document } = parseHTML(`
		<div class="pagefind-ui">
			<p class="pagefind-ui__message">1,234 results</p>
		</div>
	`);
	assert.equal(parsePagefindResultCount(document), 1234);
});

test('parsePagefindResultCount falls back to row count without message', () => {
	const { document } = parseHTML(`
		<div class="pagefind-ui">
			<li class="pagefind-ui__result"></li>
			<li class="pagefind-ui__result"></li>
			<li class="pagefind-ui__result"></li>
		</div>
	`);
	assert.equal(parsePagefindResultCount(document), 3);
});

test('parsePagefindResultCount ignores nested result title/excerpt classes', () => {
	const { document } = parseHTML(`
		<div class="pagefind-ui">
			<li class="pagefind-ui__result">
				<span class="pagefind-ui__result-title">Title</span>
				<p class="pagefind-ui__result-excerpt">Excerpt</p>
			</li>
		</div>
	`);
	assert.equal(parsePagefindResultCount(document), 1);
});

test('buildDocsSearchProperties always emits numeric result_count including 0', () => {
	assert.deepEqual(
		buildDocsSearchProperties({
			query: '  factories  ',
			result_count: 0,
			page_path: '/factories/',
		}),
		{
			query: 'factories',
			query_length: 9,
			result_count: 0,
			source: 'pagefind',
			page_path: '/factories/',
		},
	);
});

test('handleRetrieveGet registers analytics with waitUntil when provided', async () => {
	/** @type {Promise<unknown>[]} */
	const background = [];
	/** @type {string[]} */
	const analyticsUrls = [];
	let analyticsDone = false;

	const response = await handleRetrieveGet(
		new Request('https://docs.warp.dev/retrieve?q=test+query', {
			headers: { 'user-agent': 'curl/8.0' },
		}),
		{
			apiKey: 'kapa-test-key',
			rateLimiter: null,
			fetchImpl: async () =>
				new Response(JSON.stringify([{ content: 'chunk' }]), {
					status: 200,
					headers: { 'content-type': 'application/json' },
				}),
			analyticsWriteKey: 'wk_test',
			analyticsDataPlaneUrl: 'https://example.dataplane.test',
			analyticsFetchImpl: async (url) => {
				analyticsUrls.push(String(url));
				// Simulate slow delivery; waitUntil must keep this alive.
				await new Promise((r) => setTimeout(r, 20));
				analyticsDone = true;
				return new Response('{}', { status: 200 });
			},
			waitUntil(promise) {
				background.push(promise);
			},
		},
	);

	assert.equal(response.status, 200);
	assert.equal(background.length, 1);
	// Response returned without awaiting analytics; waitUntil holds the promise.
	assert.equal(analyticsDone, false);
	await background[0];
	assert.equal(analyticsDone, true);
	assert.equal(analyticsUrls.length, 1);
	assert.match(analyticsUrls[0], /\/v1\/track$/);
});

test('handleRetrieveGet awaits analytics when waitUntil is absent', async () => {
	let analyticsDone = false;
	const response = await handleRetrieveGet(
		new Request('https://docs.warp.dev/retrieve?q=hello'),
		{
			apiKey: 'kapa-test-key',
			rateLimiter: null,
			fetchImpl: async () =>
				new Response('[]', {
					status: 200,
					headers: { 'content-type': 'application/json' },
				}),
			analyticsWriteKey: 'wk_test',
			analyticsDataPlaneUrl: 'https://example.dataplane.test',
			analyticsFetchImpl: async () => {
				await new Promise((r) => setTimeout(r, 10));
				analyticsDone = true;
				return new Response('{}', { status: 200 });
			},
		},
	);
	assert.equal(response.status, 200);
	assert.equal(analyticsDone, true);
});
