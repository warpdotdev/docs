import assert from 'node:assert/strict';
import test from 'node:test';
import { parseHTML } from 'linkedom';
import { installCurrentSidebarPage, revealCurrentSidebarPage } from './sidebar-current-page.mjs';

function fixture({ mobile = false, loading = false, top = 1200 } = {}) {
	const { document, Event } = parseHTML(`<html><body>
		<aside id="starlight__sidebar"><div class="sidebar-content">
			<a id="topic" aria-current="page">Factories</a>
			<sl-sidebar-state-persist>
				<details id="parent"><summary>Configuration</summary>
					<details id="child"><summary>Workers</summary>
						<a id="active" aria-current="page">Configuration</a>
					</details>
				</details>
				<details id="unrelated"><summary>Harnesses</summary></details>
			</sl-sidebar-state-persist>
		</div></aside></body></html>`);
	Object.defineProperty(document, 'readyState', { value: loading ? 'loading' : 'complete' });
	const sidebar = document.getElementById('starlight__sidebar');
	const active = document.getElementById('active');
	const parent = document.getElementById('parent');
	const child = document.getElementById('child');
	const unrelated = document.getElementById('unrelated');
	parent.open = child.open = false;
	unrelated.open = true;
	sidebar.scrollTop = 0;
	sidebar.checkVisibility = () => true;
	sidebar.getBoundingClientRect = () => ({ top: 60, bottom: 900, width: 280 });
	active.getBoundingClientRect = () => ({
		top: top - sidebar.scrollTop, bottom: top + 32 - sidebar.scrollTop, height: 32,
	});
	const frames = new Map();
	const events = new Map();
	const observers = [];
	let frameId = 0;
	const win = {
		innerHeight: 900,
		matchMedia: () => ({ matches: !mobile }),
		requestAnimationFrame(fn) { frames.set(++frameId, fn); return frameId; },
		cancelAnimationFrame(id) { frames.delete(id); },
		addEventListener(type, fn) { events.set(type, fn); },
		removeEventListener(type) { events.delete(type); },
		scrollTo() { assert.fail('must not scroll the article'); },
		MutationObserver: class {
			constructor(fn) { this.callback = fn; observers.push(this); }
			observe(target, options) { this.target = target; this.options = options; }
			disconnect() { this.disconnected = true; }
		},
	};
	const flush = () => {
		const pending = [...frames.values()];
		frames.clear();
		pending.forEach((fn) => fn());
	};
	return { document, Event, sidebar, active, parent, child, unrelated, win, frames, events, observers, flush };
}

test('reopens only the current ancestors and scrolls only the sidebar', () => {
	const f = fixture();
	revealCurrentSidebarPage(f.document, f.win);
	assert.ok(f.parent.open && f.child.open && f.unrelated.open);
	assert.equal(f.document.getElementById('topic').closest('details'), null);
	assert.ok(f.sidebar.scrollTop > 0);
	const previous = f.sidebar.scrollTop;
	revealCurrentSidebarPage(f.document, f.win);
	assert.equal(f.sidebar.scrollTop, previous, 'already-visible link must not scroll again');
});

test('leaves a visible link and unrelated collapsed groups alone', () => {
	const f = fixture({ top: 150 });
	f.unrelated.open = false;
	revealCurrentSidebarPage(f.document, f.win);
	assert.equal(f.sidebar.scrollTop, 0);
	assert.equal(f.unrelated.open, false);
});

test('intentionally unlisted articles and missing sidebars are no-ops', () => {
	const f = fixture();
	f.active.removeAttribute('aria-current');
	revealCurrentSidebarPage(f.document, f.win);
	assert.equal(f.parent.open, false);
	assert.equal(f.sidebar.scrollTop, 0);
	f.sidebar.remove();
	assert.doesNotThrow(() => revealCurrentSidebarPage(f.document, f.win));
});

test('defers mobile scrolling until the drawer is open', () => {
	const f = fixture({ mobile: true });
	revealCurrentSidebarPage(f.document, f.win);
	assert.equal(f.sidebar.scrollTop, 0);
	f.document.body.setAttribute('data-mobile-menu-expanded', '');
	revealCurrentSidebarPage(f.document, f.win);
	assert.ok(f.sidebar.scrollTop > 0);
});

test('does not measure hidden sidebar links', () => {
	const f = fixture();
	f.sidebar.checkVisibility = () => false;
	f.active.getBoundingClientRect = () => assert.fail('hidden link measured');
	revealCurrentSidebarPage(f.document, f.win);
	assert.equal(f.sidebar.scrollTop, 0);
});

test('clips the scroll viewport to the window and handles above-viewport links', () => {
	const f = fixture({ top: -100 });
	f.sidebar.scrollTop = 300;
	f.sidebar.getBoundingClientRect = () => ({ top: -50, bottom: 1200, width: 280 });
	revealCurrentSidebarPage(f.document, f.win);
	assert.ok(f.sidebar.scrollTop < 300);
});

test('waits for document readiness, coalesces events, and initializes once', () => {
	const f = fixture({ loading: true });
	const cleanup = installCurrentSidebarPage(f.document, f.win);
	assert.equal(installCurrentSidebarPage(f.document, f.win), cleanup);
	assert.equal(f.frames.size, 0);
	f.document.dispatchEvent(new f.Event('DOMContentLoaded'));
	f.events.get('pageshow')({ persisted: false });
	assert.equal(f.frames.size, 1);
	f.flush();
	assert.ok(f.parent.open && f.child.open);
	assert.equal(f.observers.length, 1);
	assert.deepEqual(f.observers[0].options.attributeFilter, ['data-mobile-menu-expanded']);
	cleanup();
});

test('history restores reveal the selected path without fighting manual toggles', () => {
	const f = fixture();
	const cleanup = installCurrentSidebarPage(f.document, f.win);
	f.flush();
	f.parent.open = false;
	assert.equal(f.frames.size, 0, 'manual group toggles must not schedule a reveal');
	f.events.get('pageshow')({ persisted: true });
	f.flush();
	assert.ok(f.parent.open);
	cleanup();
});

test('drawer opening schedules a reveal and cleanup removes hooks', () => {
	const f = fixture({ mobile: true });
	const cleanup = installCurrentSidebarPage(f.document, f.win);
	f.flush();
	assert.equal(f.sidebar.scrollTop, 0);
	f.document.body.setAttribute('data-mobile-menu-expanded', '');
	f.observers[0].callback();
	f.flush();
	assert.ok(f.sidebar.scrollTop > 0);
	f.document.body.removeAttribute('data-mobile-menu-expanded');
	f.observers[0].callback();
	assert.equal(f.frames.size, 0);
	f.events.get('pageshow')({});
	cleanup();
	assert.equal(f.frames.size, 0);
	assert.equal(f.events.size, 0);
	assert.ok(f.observers[0].disconnected);
});
