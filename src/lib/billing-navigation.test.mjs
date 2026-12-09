import assert from 'node:assert/strict';
import test from 'node:test';
import { parseHTML } from 'linkedom';
import { installBillingNavigation } from './billing-navigation.mjs';

function fixture(hash, html = '') {
	const { document } = parseHTML(`<html><body>${html}</body></html>`);
	Object.defineProperty(document, 'readyState', { value: 'complete' });
	const replaced = [];
	const handlers = {};
	const win = {
		location: {
			hash,
			href: `https://preview.example/current/${hash}`,
			origin: 'https://preview.example',
			replace: href => replaced.push(href),
		},
		addEventListener: (name, fn) => { handlers[name] = fn; },
		requestAnimationFrame: fn => fn(),
		customElements: { whenDefined: () => Promise.resolve() },
	};
	return { document, win, replaced, handlers };
}
test('legacy section routing preserves the preview origin', () => {
	const f = fixture('#old-refund');
	installBillingNavigation({ anchors: { 'old-refund': '/support/billing/#refunds' }, defaultHref: null }, f.document, f.win);
	assert.deepEqual(f.replaced, ['https://preview.example/support/billing/#refunds']);
});
test('a section mapping wins over the retired page default', () => {
	const f = fixture('#old-balance');
	installBillingNavigation({ anchors: { 'old-balance': '/usage/#balance' }, defaultHref: '/billing/' }, f.document, f.win);
	assert.deepEqual(f.replaced, ['https://preview.example/usage/#balance']);
});
test('unknown legacy fragments use the retired page default', () => {
	const f = fixture('#unknown');
	installBillingNavigation({ anchors: {}, defaultHref: '/usage/' }, f.document, f.win);
	assert.deepEqual(f.replaced, ['https://preview.example/usage/']);
});
test('canonical pages do not redirect or reset scroll without a fragment', () => {
	const f = fixture('');
	installBillingNavigation({ anchors: {}, defaultHref: null }, f.document, f.win);
	assert.deepEqual(f.replaced, []);
});
test('object property names are not treated as legacy anchors', () => {
	const f = fixture('#constructor');
	installBillingNavigation({ anchors: {}, defaultHref: null }, f.document, f.win);
	assert.deepEqual(f.replaced, []);
});
test('invalid fragment escapes are ignored', () => {
	const f = fixture('#%zz');
	assert.doesNotThrow(() => installBillingNavigation({ anchors: {}, defaultHref: null }, f.document, f.win));
	assert.deepEqual(f.replaced, []);
});
test('direct fragments reveal the correct product tab and collapsed ancestors', async () => {
	const f = fixture('#factory', `<starlight-tabs data-sync-key="billing-product">
		<a role="tab">Warp Agent</a><a role="tab">Warp Factories</a>
		<div role="tabpanel"></div><div role="tabpanel"><details><span id="factory"></span></details></div>
	</starlight-tabs>`);
	const group = f.document.querySelector('starlight-tabs');
	const selected = [];
	group.switchTab = (tab, index, sync) => selected.push({ label: tab.textContent, index, sync });
	let scrolled = false;
	f.document.getElementById('factory').scrollIntoView = () => { scrolled = true; };
	installBillingNavigation({ anchors: {}, defaultHref: null }, f.document, f.win);
	await Promise.resolve();
	assert.ok(selected.every(item => item.label === 'Warp Factories' && item.index === 1 && item.sync === false));
	assert.ok(f.document.querySelector('details').open);
	assert.ok(scrolled);
});
