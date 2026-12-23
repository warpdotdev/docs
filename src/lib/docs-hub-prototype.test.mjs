import assert from 'node:assert/strict';
import test from 'node:test';
import { hubPrototypesEnabled, hubVariants, isHubPrototypePath, isProductDirectoryPath } from './docs-hub-prototype.mjs';

test('review routes are absent from normal production builds', () => {
	for (const flag of [undefined, '', '0', 'true', 'false']) {
		assert.equal(hubPrototypesEnabled(false, flag), false);
	}
	assert.equal(hubPrototypesEnabled(true, undefined), true);
	assert.equal(hubPrototypesEnabled(false, '1'), true);
});

test('Vercel previews include the prototypes without project configuration changes', () => {
	assert.equal(hubPrototypesEnabled(false, undefined, 'preview'), true);
	assert.equal(hubPrototypesEnabled(false, undefined, 'development'), false);
});

test('production never includes prototypes, even with the explicit flag', () => {
	for (const dev of [true, false]) {
		for (const flag of [undefined, '1']) {
			assert.equal(hubPrototypesEnabled(dev, flag, 'production'), false);
		}
	}
});

test('the review namespace does not match public docs', () => {
	assert.equal(isHubPrototypePath('/prototypes/docs-hub/products/'), true);
	for (const path of ['/', '/agents/', '/factories/', '/prototypes/docs-hub-other/']) {
		assert.equal(isHubPrototypePath(path), false);
	}
});

test('both A treatments and the original reference routes are available', () => {
	assert.deepEqual(hubVariants.map(({ id }) => id), ['products', 'products-windows', 'tasks', 'directory']);
	assert.equal(new Set(hubVariants.map(({ id }) => id)).size, hubVariants.length);
});

test('the independent landing presentation applies only to A treatments', () => {
	for (const path of ['/prototypes/docs-hub/products/', '/prototypes/docs-hub/products-windows']) {
		assert.equal(isProductDirectoryPath(path), true);
	}
	for (const path of ['/', '/agents/', '/prototypes/docs-hub/tasks/', '/prototypes/docs-hub/products.md']) {
		assert.equal(isProductDirectoryPath(path), false);
	}
});
