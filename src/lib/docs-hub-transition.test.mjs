import assert from 'node:assert/strict';
import test from 'node:test';
import { HUB_TREATMENT_STORAGE_KEY, hubHomePath, hubTransitionEnabled, hubTreatmentForPath, installHubHomeLinks, syncHubHomeLinks } from './docs-hub-transition.mjs';

function fixture(pathname, initial) {
	const attributes = new Map();
	const storage = new Map(initial === undefined ? [] : [[HUB_TREATMENT_STORAGE_KEY, initial]]);
	const listeners = [];
	const link = { setAttribute: (name, value) => attributes.set(name, value) };
	const document = { querySelector: () => link, querySelectorAll: () => [link] };
	const view = {
		location: { pathname },
		sessionStorage: { getItem: (key) => storage.get(key), setItem: (key, value) => storage.set(key, value) },
		addEventListener: (event, listener) => listeners.push({ event, listener }),
	};
	return { document, view, attributes, storage, listeners };
}

test('transition uses the prototype gate but excludes historical layouts', () => {
	for (const path of ['/', '/factories/', '/api/', '/prototypes/docs-hub/products/', '/prototypes/docs-hub/products-windows/']) {
		assert.equal(hubTransitionEnabled(false, '1', undefined, path), true);
		assert.equal(hubTransitionEnabled(false, undefined, 'preview', path), true);
		assert.equal(hubTransitionEnabled(true, undefined, undefined, path), true);
		assert.equal(hubTransitionEnabled(false, undefined, undefined, path), false);
		assert.equal(hubTransitionEnabled(true, '1', 'production', path), false);
	}
	for (const path of ['/prototypes/docs-hub/tasks/', '/prototypes/docs-hub/directory/', '/prototypes/docs-hub/unknown/']) {
		assert.equal(hubTransitionEnabled(true, '1', 'preview', path), false);
	}
});

test('only the two A paths and treatment identifiers are accepted', () => {
	assert.equal(hubTreatmentForPath('/prototypes/docs-hub/products-windows'), 'products-windows');
	assert.equal(hubTreatmentForPath('/api/'), undefined);
	assert.equal(hubHomePath('products-windows'), '/prototypes/docs-hub/products-windows/');
	for (const value of [undefined, null, '', 'tasks', '/api/', 'https://example.com', 'javascript:alert(1)']) {
		assert.equal(hubHomePath(value), '/prototypes/docs-hub/products/');
	}
});

test('article and API pages read the preference without changing it', () => {
	for (const path of ['/factories/', '/api/']) {
		const f = fixture(path, 'products-windows');
		assert.equal(syncHubHomeLinks(f.document, f.view), '/prototypes/docs-hub/products-windows/');
		assert.equal(f.storage.get(HUB_TREATMENT_STORAGE_KEY), 'products-windows');
		assert.equal(f.attributes.get('href'), '/prototypes/docs-hub/products-windows/');
	}
});

test('the visible hub treatment replaces a previous preference', () => {
	const f = fixture('/prototypes/docs-hub/products/', 'products-windows');
	syncHubHomeLinks(f.document, f.view);
	assert.equal(f.storage.get(HUB_TREATMENT_STORAGE_KEY), 'products');
});

test('missing, malformed, and unavailable storage keep native safe links', () => {
	for (const initial of [undefined, 'directory', '//example.com']) {
		const f = fixture('/agents/', initial);
		assert.equal(syncHubHomeLinks(f.document, f.view), '/prototypes/docs-hub/products/');
	}
	const f = fixture('/api/');
	Object.defineProperty(f.view, 'sessionStorage', { get() { throw new Error('blocked'); } });
	assert.equal(syncHubHomeLinks(f.document, f.view), '/prototypes/docs-hub/products/');
	f.view.location.pathname = '/prototypes/docs-hub/products-windows/';
	assert.equal(syncHubHomeLinks(f.document, f.view), '/prototypes/docs-hub/products-windows/');
});

test('pageshow resynchronizes restored pages and initialization runs once', () => {
	const f = fixture('/prototypes/docs-hub/products-windows/');
	installHubHomeLinks(f.document, f.view);
	installHubHomeLinks(f.document, f.view);
	assert.equal(f.listeners.length, 1);
	assert.equal(f.listeners[0].event, 'pageshow');
	f.storage.set(HUB_TREATMENT_STORAGE_KEY, 'products');
	f.listeners[0].listener();
	assert.equal(f.storage.get(HUB_TREATMENT_STORAGE_KEY), 'products-windows');
});

test('ordinary pages without a return link do not access storage or install listeners', () => {
	const f = fixture('/');
	f.document.querySelector = () => null;
	Object.defineProperty(f.view, 'sessionStorage', { get() { throw new Error('must not be read'); } });
	installHubHomeLinks(f.document, f.view);
	assert.equal(f.listeners.length, 0);
});
