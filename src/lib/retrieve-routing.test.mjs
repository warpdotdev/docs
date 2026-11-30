import assert from 'node:assert/strict';
import { test } from 'node:test';
import retrieveRouting from './retrieve-routing.js';
import { handleRetrieveGet, handleRetrieveOptions } from './kapa-agent-retrieval.js';

for (const method of ['GET', 'HEAD', 'OPTIONS']) {
	test(`${method} rewrites the old retrieval URL internally and preserves its query`, () => {
		const request = new Request('https://docs.warp.dev/retrieve?q=&utm_source=test', {
			method,
			headers: { origin: 'https://example.com' },
		});
		const response = retrieveRouting(request);
		assert.equal(response.headers.get('location'), null);
		assert.equal(response.headers.get('x-middleware-rewrite'), 'https://docs.warp.dev/retrieve/?q=&utm_source=test');
	});

	test(`${method} reaches the existing CORS-enabled handler through the rewrite`, async () => {
		const original = new Request('https://docs.warp.dev/retrieve?q=', {
			method,
			headers: {
				origin: 'https://example.com',
				'access-control-request-method': 'GET',
				'access-control-request-headers': 'Content-Type',
			},
		});
		const target = retrieveRouting(original).headers.get('x-middleware-rewrite');
		const request = new Request(target, original);
		const response = method === 'OPTIONS' ? handleRetrieveOptions() : await handleRetrieveGet(request, {
			apiKey: 'test-only',
			fetchImpl: () => { throw new Error('An empty question must not reach the backend'); },
		});
		assert.equal(response.status, method === 'OPTIONS' ? 204 : 400);
		assert.equal(response.headers.get('access-control-allow-origin'), '*');
		assert.equal(response.headers.get('access-control-allow-methods'), 'GET, OPTIONS');
		assert.equal(response.headers.get('access-control-allow-headers'), 'Content-Type');
	});
}

test('leaves canonical URLs, other paths, and unsupported methods unchanged', () => {
	for (const path of ['/retrieve/', '/retrieve/child', '/retrieve.md', '/Retrieve', '/factories']) {
		const response = retrieveRouting(new Request(`https://docs.warp.dev${path}`));
		assert.equal(response.headers.get('x-middleware-next'), '1', path);
		assert.equal(response.headers.get('x-middleware-rewrite'), null, path);
	}
	for (const method of ['POST', 'PUT', 'DELETE']) {
		const response = retrieveRouting(new Request('https://docs.warp.dev/retrieve', { method }));
		assert.equal(response.headers.get('x-middleware-rewrite'), null, method);
	}
});
