import assert from 'node:assert/strict';
import test from 'node:test';
import { hubTransitionEnabled } from './docs-hub-transition.mjs';

test('only gated product directory previews use the transition header', () => {
	for (const path of ['/prototypes/docs-hub/products/', '/prototypes/docs-hub/products-windows/']) {
		assert.equal(hubTransitionEnabled(false, '1', undefined, path), true);
		assert.equal(hubTransitionEnabled(false, undefined, 'preview', path), true);
		assert.equal(hubTransitionEnabled(true, undefined, undefined, path), true);
		assert.equal(hubTransitionEnabled(false, undefined, undefined, path), false);
		assert.equal(hubTransitionEnabled(true, '1', 'production', path), false);
	}
});

test('real routes and historical prototypes keep their own headers even in preview', () => {
	for (const path of [
		'/', '/factories/', '/agents/cli/', '/api/',
		'/prototypes/docs-hub/tasks/', '/prototypes/docs-hub/directory/', '/prototypes/docs-hub/unknown/',
	]) {
		assert.equal(hubTransitionEnabled(true, '1', 'preview', path), false, path);
	}
});
