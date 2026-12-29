import assert from 'node:assert/strict';
import test from 'node:test';
import {
	DOCS_VA_EVENTS,
	buildDocsVa404Data,
	buildDocsVaAgentRetrieveData,
	buildDocsVaFeedbackData,
	buildDocsVaSearchData,
	normalizeDocsVaPath,
	sanitizeDocsVaData,
	trackDocsVaClient,
} from './docs-vercel-analytics.js';

test('DOCS_VA_EVENTS names are stable for Vercel MCP filters', () => {
	assert.equal(DOCS_VA_EVENTS.PAGE_FEEDBACK, 'DocsPageFeedback');
	assert.equal(DOCS_VA_EVENTS.NOT_FOUND, 'Docs404');
	assert.equal(DOCS_VA_EVENTS.SEARCH, 'DocsSearch');
	assert.equal(DOCS_VA_EVENTS.AGENT_RETRIEVE, 'DocsAgentRetrieve');
});

test('normalizeDocsVaPath strips origin query and hash', () => {
	assert.equal(normalizeDocsVaPath('https://docs.warp.dev/factories/?x=1#y'), '/factories/');
	assert.equal(normalizeDocsVaPath('factories'), '/factories');
	assert.equal(normalizeDocsVaPath(''), '/');
});

test('sanitizeDocsVaData drops non-primitive values and caps strings', () => {
	assert.deepEqual(
		sanitizeDocsVaData({
			a: 'x'.repeat(250),
			b: 3,
			c: true,
			d: null,
			e: { nested: 1 },
			f: undefined,
		}),
		{
			a: 'x'.repeat(200),
			b: 3,
			c: true,
			d: null,
		},
	);
});

test('sanitizeDocsVaData denies sensitive keys case-insensitively', () => {
	const data = sanitizeDocsVaData({
		Query: 'secret search',
		COMMENT: 'user wrote this',
		searchQuery: 'also bad',
		pagePath: '/ok/',
		vote: 'up',
	});
	assert.deepEqual(data, { pagePath: '/ok/', vote: 'up' });
});

test('trackDocsVaServer is a hard no-op (no request URL leak)', async () => {
	const { trackDocsVaServer } = await import('./docs-vercel-analytics.js');
	assert.equal(await trackDocsVaServer('DocsAgentRetrieve', { ok: 'true' }), false);
});

test('buildDocsVaFeedbackData redacts to path vote hasComment', () => {
	assert.deepEqual(
		buildDocsVaFeedbackData({
			pagePath: 'https://docs.warp.dev/agents/skills/',
			vote: 'down',
			hasComment: true,
		}),
		{
			pagePath: '/agents/skills/',
			vote: 'down',
			hasComment: 'true',
		},
	);
});

test('buildDocsVaSearchData never includes query text', () => {
	const data = buildDocsVaSearchData({
		resultCount: 0,
		queryLength: 12,
		pagePath: '/factories/',
	});
	assert.deepEqual(data, {
		resultCount: 0,
		queryLength: 12,
		zeroResults: 'true',
		pagePath: '/factories/',
	});
	assert.equal(Object.prototype.hasOwnProperty.call(data, 'query'), false);
});

test('buildDocsVa404Data and agent retrieve stay coarse', () => {
	assert.deepEqual(buildDocsVa404Data({ path: '/missing/page?x=1' }), {
		path: '/missing/page',
	});
	assert.deepEqual(
		buildDocsVaAgentRetrieveData({
			ok: true,
			status: 200,
			userAgentClass: 'script',
		}),
		{ ok: 'true', statusClass: '2xx', uaClass: 'script' },
	);
	assert.equal(
		buildDocsVaAgentRetrieveData({ ok: false, status: 429, userAgentClass: 'bot_or_agent' })
			.statusClass,
		'4xx',
	);
});

test('trackDocsVaClient calls window.va with sanitized data', () => {
	const prev = globalThis.window;
	const calls = [];
	globalThis.window = {
		va(cmd, payload) {
			calls.push({ cmd, payload });
		},
	};
	try {
		assert.equal(
			trackDocsVaClient(DOCS_VA_EVENTS.SEARCH, {
				resultCount: 2,
				query: 'should-drop',
			}),
			true,
		);
		assert.equal(calls.length, 1);
		assert.equal(calls[0].cmd, 'event');
		assert.equal(calls[0].payload.name, 'DocsSearch');
		assert.equal(calls[0].payload.data.resultCount, 2);
		assert.equal(calls[0].payload.data.query, undefined);
	} finally {
		globalThis.window = prev;
	}
});

test('trackDocsVaClient no-ops without va', () => {
	const prev = globalThis.window;
	globalThis.window = {};
	try {
		assert.equal(trackDocsVaClient('Docs404', { path: '/x' }), false);
	} finally {
		globalThis.window = prev;
	}
});
