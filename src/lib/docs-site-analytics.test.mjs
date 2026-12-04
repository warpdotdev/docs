import assert from 'node:assert/strict';
import test from 'node:test';
import {
	DOCS_ANALYTICS_EVENTS,
	buildAgentRetrieveProperties,
	buildPageViewProperties,
	buildSearchProperties,
	classifyUserAgent,
	pageSectionFromPath,
	trackDocsEventServer,
} from './docs-site-analytics.js';

test('pageSectionFromPath maps first segment', () => {
	assert.equal(pageSectionFromPath('/factories/troubleshooting/'), 'factories');
	assert.equal(pageSectionFromPath('/'), 'home');
	assert.equal(pageSectionFromPath(''), 'unknown');
});

test('buildPageViewProperties fills section and defaults', () => {
	assert.deepEqual(
		buildPageViewProperties({
			pathname: '/agents/capabilities/skills/',
			href: 'https://docs.warp.dev/agents/capabilities/skills/',
			title: 'Skills',
			referrer: 'https://www.google.com/',
			search: '?utm=1',
		}),
		{
			page_path: '/agents/capabilities/skills/',
			page_url: 'https://docs.warp.dev/agents/capabilities/skills/',
			page_title: 'Skills',
			page_section: 'agents',
			referrer: 'https://www.google.com/',
			search: '?utm=1',
		},
	);
});

test('buildSearchProperties trims and caps query', () => {
	const props = buildSearchProperties({
		query: `  ${'q'.repeat(250)}  `,
		result_count: 3,
		page_path: '/factories/',
	});
	assert.equal(props.query.length, 200);
	assert.equal(props.query_length, 200);
	assert.equal(props.result_count, 3);
	assert.equal(props.source, 'pagefind');
	assert.equal(props.page_path, '/factories/');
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
