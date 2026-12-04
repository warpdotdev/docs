import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import negotiate from '../src/lib/markdown-negotiation.js';

const pages = new Set(['/', '/quickstart/', '/support-and-community/', '/agents/capabilities/skills/', '/factories/api-and-sdk/']);
const markdownNegotiation = (req) => negotiate(req, pages);

function request(path, headers = {}) {
	return new Request(`https://docs.warp.dev${path}`, { headers });
}

test('rewrites eligible paths when Accept prefers markdown', () => {
	const cases = [
		['/', '/index.md'],
		['/quickstart/', '/quickstart.md'],
		['/support-and-community/', '/support-and-community.md'],
		['/agents/capabilities/skills/', '/agents/capabilities/skills.md'],
	];

	for (const [path, expected] of cases) {
		const response = markdownNegotiation(
			request(path, { accept: 'text/markdown' }),
		);
		assert.equal(response.headers.get('x-middleware-next'), null);
		assert.equal(
			response.headers.get('x-middleware-rewrite'),
			`https://docs.warp.dev${expected}`,
		);
	}
});

test('production does not rewrite on text/plain or agent UA alone', () => {
	const plain = markdownNegotiation(request('/quickstart/', { accept: 'text/plain' }));
	assert.equal(plain.headers.get('x-middleware-rewrite'), null);
	assert.equal(plain.headers.get('x-middleware-next'), '1');

	const agent = markdownNegotiation(
		request('/quickstart/', { 'user-agent': 'Claude-User/1.0' }),
	);
	assert.equal(agent.headers.get('x-middleware-rewrite'), null);
	assert.equal(agent.headers.get('x-middleware-next'), '1');

	const plainWithHtml = markdownNegotiation(
		request('/quickstart/', {
			accept: 'text/html, text/plain, */*',
			'user-agent': 'Cursor/1.0',
		}),
	);
	assert.equal(plainWithHtml.headers.get('x-middleware-rewrite'), null);
	assert.equal(plainWithHtml.headers.get('x-middleware-next'), '1');
});

test('preserves query strings on rewrite', () => {
	const response = markdownNegotiation(
		request('/quickstart/?utm_source=agent', { accept: 'text/markdown' }),
	);
	assert.equal(
		response.headers.get('x-middleware-rewrite'),
		'https://docs.warp.dev/quickstart.md?utm_source=agent',
	);
});

test('continues for HTML clients, assets, APIs, retrieve, and direct .md URLs', () => {
	const skipped = [
		request('/quickstart', { accept: 'text/html' }),
		request('/quickstart.md', { accept: 'text/markdown' }),
		request('/_astro/page.js', { accept: 'text/markdown' }),
		request('/retrieve?q=hello', { accept: 'text/markdown' }),
		request('/api/support-handoff', { accept: 'text/markdown' }),
		request('/api/', { accept: 'text/markdown' }),
		request('/api', { accept: 'text/markdown' }),
		request('/agent-platform/', { accept: 'text/markdown' }),
		request('/agent-platform', { accept: 'text/markdown' }),
		request('/does-not-exist/', { accept: 'text/markdown' }),
		request('/quickstart', { accept: 'text/markdown' }),
		request('/agents/capabilities/skills', { accept: 'text/markdown' }),
		request('/llms.txt', { accept: 'text/markdown' }),
	];

	for (const req of skipped) {
		const response = markdownNegotiation(req);
		assert.equal(response.headers.get('x-middleware-rewrite'), null);
		assert.equal(response.headers.get('x-middleware-next'), '1');
	}
});

test('eligible doc paths send Vary: Accept for both variants', () => {
	for (const accept of ['text/markdown', 'text/html', '']) {
		const response = markdownNegotiation(request('/quickstart/', { accept }));
		assert.equal(response.headers.get('vary'), 'Accept', accept);
	}
	assert.equal(markdownNegotiation(request('/')).headers.get('vary'), 'Accept');
});

test('non-negotiated paths do not get Vary: Accept', () => {
	for (const path of [
		'/quickstart.md', '/_astro/page.js', '/llms.txt', '/retrieve?q=hello',
		'/retrieve/?q=hello', '/quickstart', '/api/', '/agent-platform/',
		'/does-not-exist/',
	]) {
		const response = markdownNegotiation(request(path, { accept: 'text/markdown' }));
		assert.equal(response.headers.get('vary'), null, path);
	}
});

test('company and developer redirect sources pass through negotiation for both Accept variants and slash forms', async () => {
	const { redirects } = JSON.parse(
		await readFile(new URL('../vercel.json', import.meta.url), 'utf8'),
	);
	const cases = [
		['/pricing', '/pricing(/?)', 'https://www.warp.dev/pricing'],
		['/pricing/', '/pricing(/?)', 'https://www.warp.dev/pricing'],
		['/contact', '/contact(/?)', 'https://www.warp.dev/contact'],
		['/contact/', '/contact(/?)', 'https://www.warp.dev/contact'],
		['/developer', '/developer(/?)', '/factories/api-and-sdk/'],
		['/developer/', '/developer(/?)', '/factories/api-and-sdk/'],
		['/developers', '/developers(/?)', '/factories/api-and-sdk/'],
		['/developers/', '/developers(/?)', '/factories/api-and-sdk/'],
	];

	for (const [path, source, destination] of cases) {
		const rule = redirects.find((entry) => entry.source === source);
		assert.ok(rule, `missing redirect for ${source}`);
		assert.equal(rule.destination, destination);
		assert.equal(rule.statusCode, 308);
		assert.match(path, new RegExp(`^${source}$`));

		for (const accept of ['text/markdown', 'text/html']) {
			const response = markdownNegotiation(request(path, { accept }));
			assert.equal(response.headers.get('x-middleware-rewrite'), null, `${path} (${accept})`);
			assert.equal(response.headers.get('x-middleware-next'), '1', `${path} (${accept})`);
			assert.equal(response.headers.get('vary'), null, `${path} (${accept})`);
		}
	}

	// Following the developer redirect to its destination still negotiates Markdown.
	const target = markdownNegotiation(
		request('/factories/api-and-sdk/', { accept: 'text/markdown' }),
	);
	assert.equal(
		target.headers.get('x-middleware-rewrite'),
		'https://docs.warp.dev/factories/api-and-sdk.md',
	);
	assert.equal(target.headers.get('vary'), 'Accept');
});
