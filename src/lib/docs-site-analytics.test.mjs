import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';
import { parseHTML } from 'linkedom';
import {
	DOCS_ANALYTICS_EVENTS,
	buildAgentRetrieveProperties,
	classifyUserAgent,
	trackDocsEventServer,
} from './docs-site-analytics.js';

const rudderStackComponentSource = fs.readFileSync(
	new URL('../components/RudderStackAnalytics.astro', import.meta.url),
	'utf8',
);

function renderRudderStackScript({
	writeKey = 'wk_test',
	dataplaneUrl = 'https://example.dataplane.test',
} = {}) {
	const frontmatterEnd = rudderStackComponentSource.indexOf('\n---\n', 3);
	assert.notEqual(frontmatterEnd, -1, 'RudderStackAnalytics.astro must contain frontmatter');
	const frontmatter = rudderStackComponentSource
		.slice(3, frontmatterEnd)
		.replace(/^import\s+.*$/gm, '')
		.replace(/import\.meta\.env\.PUBLIC_RUDDERSTACK_WRITE_KEY/g, JSON.stringify(writeKey))
		.replace(
			/import\.meta\.env\.PUBLIC_RUDDERSTACK_DATA_PLANE_URL/g,
			JSON.stringify(dataplaneUrl),
		);

	const context = vm.createContext({
		DOCS_ANALYTICS_EVENTS,
	});
	return vm.runInContext(`${frontmatter}\n({ enabled, scriptBody, scriptHtml });`, context);
}

function runRudderStackSnippet({
	pathname = '/agents/capabilities/skills/',
	href = 'https://docs.warp.dev/agents/capabilities/skills/?utm=1',
	title = 'Skills',
	referrer = 'https://www.google.com/',
	search = '?utm=1',
	writeKey = 'wk_test',
	dataplaneUrl = 'https://example.dataplane.test',
} = {}) {
	const rendered = renderRudderStackScript({ writeKey, dataplaneUrl });
	assert.equal(rendered.enabled, true);

	const { document } = parseHTML(
		`<!doctype html><html><head><title>${title}</title></head><body></body></html>`,
	);
	Object.defineProperty(document, 'referrer', {
		value: referrer,
		configurable: true,
	});

	const sandboxWindow = {
		location: { pathname, href, search },
		console,
	};
	const context = vm.createContext({
		window: sandboxWindow,
		document,
		console,
		Promise,
	});
	vm.runInContext(rendered.scriptBody, context);
	return {
		queue: JSON.parse(JSON.stringify(sandboxWindow.rudderanalytics)),
		rendered,
	};
}

test('RudderStackAnalytics.astro omits script when credentials are missing', () => {
	assert.equal(renderRudderStackScript({ writeKey: '', dataplaneUrl: 'https://example.test' }).scriptHtml, '');
	assert.equal(renderRudderStackScript({ writeKey: 'wk_test', dataplaneUrl: '' }).scriptHtml, '');
});

test('RudderStackAnalytics.astro emits load, page, and docs_page_view with section and defaults', () => {
	const { queue } = runRudderStackSnippet({
		pathname: '/agents/capabilities/skills/',
		href: 'https://docs.warp.dev/agents/capabilities/skills/?utm=1',
		title: 'Skills',
		referrer: 'https://www.google.com/',
		search: '?utm=1',
	});

	const loadCall = queue.find((entry) => Array.isArray(entry) && entry[0] === 'load');
	const pageCall = queue.find((entry) => Array.isArray(entry) && entry[0] === 'page');
	const trackCall = queue.find((entry) => Array.isArray(entry) && entry[0] === 'track');

	assert.ok(loadCall, 'expected rudderanalytics.load call');
	assert.equal(loadCall[1], 'wk_test');
	assert.equal(loadCall[2], 'https://example.dataplane.test');

	const expectedProps = {
		page_path: '/agents/capabilities/skills/',
		page_url: 'https://docs.warp.dev/agents/capabilities/skills/?utm=1',
		page_title: 'Skills',
		page_section: 'agents',
		referrer: 'https://www.google.com/',
		search: '?utm=1',
	};
	assert.deepEqual(pageCall, ['page', 'agents', 'Skills', expectedProps]);
	assert.deepEqual(trackCall, ['track', 'docs_page_view', expectedProps]);
});

test('RudderStackAnalytics.astro maps root path to home section and caps page_title at 300 chars', () => {
	const longTitle = 'T'.repeat(350);
	const { queue } = runRudderStackSnippet({
		pathname: '/',
		href: 'https://docs.warp.dev/',
		title: longTitle,
		referrer: '',
		search: '',
	});

	const trackCall = queue.find((entry) => Array.isArray(entry) && entry[0] === 'track');
	assert.equal(trackCall[1], 'docs_page_view');
	assert.equal(trackCall[2].page_section, 'home');
	assert.equal(trackCall[2].page_path, '/');
	assert.equal(trackCall[2].page_title.length, 300);
});

test('buildAgentRetrieveProperties never requires raw query and classifies UA', () => {
	const props = buildAgentRetrieveProperties({
		query_length: 42,
		status: 200,
		ok: true,
		chunk_count: 5,
		user_agent: 'Claude-User/1.0',
	});
	assert.deepEqual(props, {
		query_length: 42,
		status: 200,
		ok: true,
		chunk_count: 5,
		user_agent: 'Claude-User/1.0',
		user_agent_class: 'bot_or_agent',
	});
	assert.equal(classifyUserAgent('Mozilla/5.0 Chrome/120'), 'browser');
	assert.equal(classifyUserAgent('curl/8.0'), 'script');
});

test('trackDocsEventServer posts to data plane with Basic auth', async () => {
	/** @type {string | undefined} */
	let url;
	/** @type {RequestInit | undefined} */
	let init;
	const fetchImpl = async (u, i) => {
		url = String(u);
		init = i;
		return new Response('{}', { status: 200 });
	};

	const ok = await trackDocsEventServer({
		event: DOCS_ANALYTICS_EVENTS.PAGE_VIEW,
		properties: { page_path: '/factories/' },
		writeKey: 'wk_test',
		dataPlaneUrl: 'https://example.dataplane.test/',
		fetchImpl,
		anonymousId: 'anon-1',
	});

	assert.equal(ok, true);
	assert.equal(url, 'https://example.dataplane.test/v1/track');
	const headers = new Headers(init?.headers);
	assert.equal(headers.get('Authorization'), `Basic ${Buffer.from('wk_test:').toString('base64')}`);
	const body = JSON.parse(String(init?.body));
	assert.equal(body.event, 'docs_page_view');
	assert.equal(body.type, 'track');
	assert.equal(body.anonymousId, 'anon-1');
	assert.equal(body.properties.page_path, '/factories/');
});

test('trackDocsEventServer no-ops without credentials', async () => {
	let called = false;
	const ok = await trackDocsEventServer({
		event: 'docs_page_view',
		writeKey: '',
		dataPlaneUrl: 'https://example.test',
		fetchImpl: async () => {
			called = true;
			return new Response('{}');
		},
	});
	assert.equal(ok, false);
	assert.equal(called, false);
});

test('event name constants are stable for warehouse contracts', () => {
	assert.equal(DOCS_ANALYTICS_EVENTS.PAGE_VIEW, 'docs_page_view');
	assert.equal(DOCS_ANALYTICS_EVENTS.PAGE_FEEDBACK, 'docs_page_feedback');
	assert.equal(DOCS_ANALYTICS_EVENTS.SEARCH, 'docs_search');
	assert.equal(DOCS_ANALYTICS_EVENTS.AGENT_RETRIEVE, 'docs_agent_retrieve');
	assert.equal(DOCS_ANALYTICS_EVENTS.NOT_FOUND, 'docs_404');
});
