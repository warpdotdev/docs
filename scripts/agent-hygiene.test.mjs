import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import markdownNotFound from '../src/lib/markdown-not-found.js';

test('unknown Markdown requests receive a real 404 with recovery links', async () => {
	for (const path of ['/missing/', '/nested/missing.md', '/__random-probe-123/']) {
		const response = markdownNotFound(new Request(`https://docs.warp.dev${path}`, {
			headers: { accept: 'text/markdown' },
		}));
		assert.equal(response.status, 404);
		assert.equal(response.headers.get('content-type'), 'text/markdown; charset=utf-8');
		assert.equal(response.headers.get('cache-control'), 'no-store');
		assert.equal(response.headers.get('vary'), 'Accept');
		assert.equal(response.headers.get('location'), null);
		const body = await response.text();
		assert.match(body, /page .*not.*found/i);
		assert.ok(body.length >= 20);
		assert.match(body, /\[.+\]\(https:\/\/docs\.warp\.dev\/llms\.txt\)/);
	}
});

test('HEAD preserves the Markdown 404 headers without a body', async () => {
	const response = markdownNotFound(new Request('https://docs.warp.dev/missing/', {
		method: 'HEAD',
		headers: { accept: 'text/markdown' },
	}));
	assert.equal(response.status, 404);
	assert.equal(response.headers.get('content-type'), 'text/markdown; charset=utf-8');
	assert.equal(response.headers.get('vary'), 'Accept');
	assert.equal(await response.text(), '');
});

test('HTML, non-Markdown clients, and writes keep the existing fallback', () => {
	for (const [method, accept] of [
		['GET', 'text/html'], ['GET', 'text/plain'], ['GET', '*/*'],
		['GET', ''], ['GET', 'text/markdown;q=0'], ['POST', 'text/markdown'],
		['OPTIONS', 'text/markdown'],
	]) {
		const response = markdownNotFound(new Request('https://docs.warp.dev/missing/', {
			method, headers: { accept },
		}));
		assert.equal(response.headers.get('x-middleware-next'), '1');
	}
});

test('Markdown is selected only when preferred over HTML', () => {
	for (const accept of [
		'text/markdown; charset=utf-8', 'Text/Markdown',
		'text/html;q=0.1, text/markdown;q=1',
		'text/markdown;q=0.8, text/html;q=0.2',
		'text/*;q=0.5, text/markdown;q=0.8',
		'*/*;q=0.5, text/markdown;q=0.8',
		'text/html;q=0, */*;q=1, text/markdown;q=0.8',
	]) {
		assert.equal(markdownNotFound(new Request('https://docs.warp.dev/missing/', {
			headers: { accept },
		})).status, 404, accept);
	}
});

test('HTML wins higher qualities and ties, with Vary on the pass-through response', () => {
	for (const accept of [
		'text/html;q=1, text/markdown;q=0.1',
		'text/markdown;q=0.1, text/html;q=1',
		'text/html, text/markdown;q=0.8',
		'text/html, text/markdown',
		'text/markdown;q=0.5, text/html;q=0.5',
		'text/*;q=1, text/markdown;q=0.8',
		'*/*;q=1, text/markdown;q=0.8',
		'text/html;q=0, */*;q=1',
		'text/markdown;q=2', 'text/markdown;q=invalid',
		'text/html', '',
	]) {
		const response = markdownNotFound(new Request('https://docs.warp.dev/missing/', {
			headers: { accept },
		}));
		assert.equal(response.headers.get('x-middleware-next'), '1', accept);
		assert.equal(response.headers.get('vary'), 'Accept', accept);
	}
});

test('the footer links to Warp’s canonical About page', async () => {
	const footer = await readFile(new URL('../src/components/FeedbackFooter.astro', import.meta.url), 'utf8');
	assert.match(footer, /<a href="https:\/\/www\.warp\.dev\/about">About Warp<\/a>/);
});

test('the deployed fallback runs only after filesystem and SSR routes miss', async () => {
	const config = JSON.parse(await readFile(new URL('../.vercel/output/config.json', import.meta.url), 'utf8'));
	const index = config.routes.findIndex((route) => route.middlewarePath === 'markdown-not-found');
	assert.ok(index > config.routes.findIndex((route) => route.handle === 'filesystem'));
	for (const route of config.routes.filter((route) => route.dest === '_render')) {
		assert.ok(index > config.routes.indexOf(route));
	}
	assert.deepEqual(config.routes[index + 1], { src: '^/.*$', dest: '/404.html', status: 404 });
	const deployed = await import('../.vercel/output/functions/markdown-not-found.func/index.js');
	assert.equal(deployed.default(new Request('https://docs.warp.dev/missing/', {
		headers: { accept: 'text/markdown' },
	})).status, 404);
});
