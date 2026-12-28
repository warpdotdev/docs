import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { parseHTML } from 'linkedom';
import {
	buildDocsSearchProperties,
	installDocsSearchTracking,
	parsePagefindResultCount,
} from './docs-search-analytics.js';
import { handleRetrieveGet } from './kapa-agent-retrieval.js';

function mountSearchDom({
	pathname = '/agents/',
	initialMessage = '',
} = {}) {
	const { window, document } = parseHTML(`<!doctype html><html><body>
		<dialog open>
			<div class="pagefind-ui">
				<input class="pagefind-ui__search-input" type="search" />
				<p class="pagefind-ui__message">${initialMessage}</p>
				<ol class="pagefind-ui__results"></ol>
			</div>
		</dialog>
	</body></html>`);

	const tracked = [];
	const prevGlobals = {
		window: globalThis.window,
		document: globalThis.document,
		MutationObserver: globalThis.MutationObserver,
	};

	const win = Object.assign(window, {
		location: { pathname },
		rudderanalytics: {
			track(eventName, payload) {
				tracked.push({
					eventName,
					payload: JSON.parse(JSON.stringify(payload)),
				});
			},
		},
	});

	globalThis.window = win;
	globalThis.document = document;
	globalThis.MutationObserver = window.MutationObserver;

	const cleanup = installDocsSearchTracking();
	const input = document.querySelector('input.pagefind-ui__search-input');
	const messageEl = document.querySelector('.pagefind-ui__message');

	return {
		window: win,
		document,
		input,
		messageEl,
		tracked,
		setQuery(value) {
			input.value = value;
			input.dispatchEvent(new window.Event('input', { bubbles: true }));
		},
		teardown() {
			cleanup();
			globalThis.window = prevGlobals.window;
			globalThis.document = prevGlobals.document;
			globalThis.MutationObserver = prevGlobals.MutationObserver;
		},
	};
}

test('DocsSearchTracking.astro wires installDocsSearchTracking from docs-search-analytics.js', () => {
	const source = fs.readFileSync(
		new URL('../components/DocsSearchTracking.astro', import.meta.url),
		'utf8',
	);
	assert.match(source, /import\s+\{\s*installDocsSearchTracking\s*\}\s+from\s+['"]\.\.\/lib\/docs-search-analytics\.js['"]/);
	assert.match(source, /installDocsSearchTracking\(\)/);
});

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

test('buildDocsSearchProperties trims, caps at 200 chars, and emits numeric result_count including 0', () => {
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
	const capped = buildDocsSearchProperties({
		query: `  ${'q'.repeat(250)}  `,
		result_count: 3,
		page_path: '/factories/',
	});
	assert.equal(capped.query.length, 200);
	assert.equal(capped.query_length, 200);
	assert.equal(capped.result_count, 3);
});

test('installDocsSearchTracking waits for slow Pagefind completion instead of emitting 0', async (t) => {
	t.mock.timers.enable({ apis: ['setTimeout'] });
	const env = mountSearchDom({ initialMessage: 'Searching…' });
	try {
		env.setQuery('skills');
		t.mock.timers.tick(800);
		t.mock.timers.tick(200);
		assert.equal(env.tracked.length, 0);

		env.messageEl.textContent = '12 results for skills';
		await Promise.resolve();

		assert.deepEqual(env.tracked, [
			{
				eventName: 'docs_search',
				payload: {
					query: 'skills',
					query_length: 6,
					result_count: 12,
					source: 'pagefind',
					page_path: '/agents/',
				},
			},
		]);
	} finally {
		env.teardown();
	}
});

test('installDocsSearchTracking cancels superseded query and ignores stale query summaries', async (t) => {
	t.mock.timers.enable({ apis: ['setTimeout'] });
	const env = mountSearchDom({ initialMessage: 'Searching for ski...' });
	try {
		env.setQuery('ski');
		t.mock.timers.tick(800);
		assert.equal(env.tracked.length, 0);

		env.setQuery('skills');
		t.mock.timers.tick(100);
		env.messageEl.textContent = '4 results for ski';
		await Promise.resolve();
		assert.equal(env.tracked.length, 0);

		t.mock.timers.tick(700);
		assert.equal(env.tracked.length, 0);

		env.messageEl.textContent = '12 results for skills';
		await Promise.resolve();

		assert.deepEqual(env.tracked, [
			{
				eventName: 'docs_search',
				payload: {
					query: 'skills',
					query_length: 6,
					result_count: 12,
					source: 'pagefind',
					page_path: '/agents/',
				},
			},
		]);
	} finally {
		env.teardown();
	}
});

test('installDocsSearchTracking records true zero results once Pagefind finishes', async (t) => {
	t.mock.timers.enable({ apis: ['setTimeout'] });
	const env = mountSearchDom({ initialMessage: 'Searching for xyzzy...' });
	try {
		env.setQuery('xyzzy');
		t.mock.timers.tick(800);
		assert.equal(env.tracked.length, 0);

		env.messageEl.textContent = 'No results for "xyzzy"';
		await Promise.resolve();

		assert.deepEqual(env.tracked, [
			{
				eventName: 'docs_search',
				payload: {
					query: 'xyzzy',
					query_length: 5,
					result_count: 0,
					source: 'pagefind',
					page_path: '/agents/',
				},
			},
		]);
	} finally {
		env.teardown();
	}
});

test('installDocsSearchTracking cancels pending tracking when query is cleared', async (t) => {
	t.mock.timers.enable({ apis: ['setTimeout'] });
	const env = mountSearchDom({ initialMessage: 'Searching for skills...' });
	try {
		env.setQuery('skills');
		t.mock.timers.tick(800);
		env.setQuery('');

		env.messageEl.textContent = '12 results for skills';
		await Promise.resolve();
		assert.equal(env.tracked.length, 0);
	} finally {
		env.teardown();
	}
});

test('installDocsSearchTracking matches >200-char Pagefind summaries and caps telemetry payload at 200 chars', async (t) => {
	t.mock.timers.enable({ apis: ['setTimeout'] });
	const longQuery = 'q'.repeat(201);
	const env = mountSearchDom({ initialMessage: `Searching for ${longQuery}...` });
	try {
		env.setQuery(longQuery);
		t.mock.timers.tick(800);
		assert.equal(env.tracked.length, 0);

		env.messageEl.textContent = `No results for "${longQuery}"`;
		await Promise.resolve();

		assert.deepEqual(env.tracked, [
			{
				eventName: 'docs_search',
				payload: {
					query: 'q'.repeat(200),
					query_length: 200,
					result_count: 0,
					source: 'pagefind',
					page_path: '/agents/',
				},
			},
		]);
	} finally {
		env.teardown();
	}
});

test('installDocsSearchTracking deduplicates identical completed query and count', async (t) => {
	t.mock.timers.enable({ apis: ['setTimeout'] });
	const env = mountSearchDom({ initialMessage: '12 results for skills' });
	try {
		env.setQuery('skills');
		t.mock.timers.tick(800);
		env.setQuery('skills');
		t.mock.timers.tick(800);

		assert.equal(env.tracked.length, 1);
	} finally {
		env.teardown();
	}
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
