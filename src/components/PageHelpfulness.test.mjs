import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';
import { parseHTML } from 'linkedom';

const componentSource = fs.readFileSync(
	new URL('./PageHelpfulness.astro', import.meta.url),
	'utf8',
);

function extractBetween(source, startMarker, endMarker, label) {
	const start = source.indexOf(startMarker);
	assert.notEqual(start, -1, `PageHelpfulness.astro must contain ${label} start marker`);
	const contentStart = start + startMarker.length;
	const end = source.indexOf(endMarker, contentStart);
	assert.notEqual(end, -1, `PageHelpfulness.astro must contain ${label} end marker`);
	return source.slice(contentStart, end);
}

const frontmatterEnd = componentSource.indexOf('\n---\n', 3);
assert.notEqual(frontmatterEnd, -1, 'PageHelpfulness.astro must contain frontmatter');
const scriptOpenTag = '<script is:inline>';
const scriptStart = componentSource.indexOf(scriptOpenTag, frontmatterEnd);
assert.notEqual(scriptStart, -1, 'PageHelpfulness.astro must contain an inline script');

const templateMarkup = componentSource.slice(frontmatterEnd + '\n---\n'.length, scriptStart).trim();
const inlineScript = extractBetween(componentSource, scriptOpenTag, '</script>', 'inline script');
const componentStyle = extractBetween(componentSource, '<style>', '</style>', 'style block');

function renderMarkup(pageUrl) {
	const pagePath = new URL(pageUrl).pathname;
	return templateMarkup
		.replace("class:list={['page-helpfulness', className]}", 'class="page-helpfulness"')
		.replace('data-page-path={pagePath}', `data-page-path="${pagePath}"`)
		.replace('data-page-url={pageUrl}', `data-page-url="${pageUrl}"`);
}

function createMemoryStorage(initial = {}) {
	const store = new Map(Object.entries(initial));
	return {
		getItem(key) {
			return store.has(key) ? store.get(key) : null;
		},
		setItem(key, value) {
			store.set(key, String(value));
		},
		dump() {
			return Object.fromEntries(store.entries());
		},
	};
}

function mountWidget({
	pageUrl = 'https://docs.warp.dev/factories/troubleshooting/',
	referrer = 'https://docs.warp.dev/factories/',
	initialStorage = {},
	throwOnStorage = false,
} = {}) {
	const { window, document } = parseHTML(
		`<!doctype html><html><body>${renderMarkup(pageUrl)}</body></html>`,
	);

	Object.defineProperty(document, 'referrer', {
		value: referrer,
		configurable: true,
	});

	const rudderCalls = [];
	const vaCalls = [];

	const storage = throwOnStorage
		? {
				getItem() {
					throw new Error('SecurityError: storage blocked');
				},
				setItem() {
					throw new Error('SecurityError: storage blocked');
				},
			}
		: createMemoryStorage(initialStorage);

	const sandboxWindow = {
		location: {
			origin: new URL(pageUrl).origin,
			pathname: new URL(pageUrl).pathname,
		},
		localStorage: storage,
		rudderanalytics: {
			track(eventName, payload) {
				rudderCalls.push({ eventName, payload: JSON.parse(JSON.stringify(payload)) });
			},
		},
		va(action, payload) {
			vaCalls.push({ action, payload: JSON.parse(JSON.stringify(payload)) });
		},
	};

	const context = vm.createContext({
		window: sandboxWindow,
		document,
		localStorage: storage,
	});
	vm.runInContext(inlineScript, context);

	const root = document.querySelector('.page-helpfulness');
	return {
		window,
		document,
		root,
		prompt: root.querySelector('[data-state="prompt"]'),
		thanks: root.querySelector('[data-state="thanks"]'),
		commentForm: root.querySelector('[data-state="comment"]'),
		textarea: root.querySelector('textarea'),
		yesBtn: root.querySelector('[data-vote="up"]'),
		noBtn: root.querySelector('[data-vote="down"]'),
		skipBtn: root.querySelector('[data-skip]'),
		storage,
		rudderCalls,
		vaCalls,
	};
}

test('hidden-state CSS overrides display: flex on prompt and comment containers', () => {
	assert.match(
		componentStyle,
		/\.page-helpfulness__prompt\s*\{[^}]*display\s*:\s*flex\b/s,
	);
	assert.match(
		componentStyle,
		/\.page-helpfulness__comment\s*\{[^}]*display\s*:\s*flex\b/s,
	);
	assert.match(
		componentStyle,
		/\.page-helpfulness\s+\[hidden\]\s*\{[^}]*display\s*:\s*none\b/s,
		'Expected .page-helpfulness [hidden] { display: none; } so hidden flex containers stay collapsed',
	);
});

test('initial unvoted state shows only prompt and keeps comment and thanks hidden', () => {
	const { prompt, commentForm, thanks, rudderCalls, vaCalls } = mountWidget();
	assert.equal(prompt.hidden, false);
	assert.equal(commentForm.hidden, true);
	assert.equal(thanks.hidden, true);
	assert.equal(rudderCalls.length, 0);
	assert.equal(vaCalls.length, 0);
});

test('Yes vote sends analytics payloads, locks localStorage, and transitions to thanks', () => {
	const pageUrl = 'https://docs.warp.dev/factories/troubleshooting/';
	const referrer = 'https://docs.warp.dev/factories/';
	const { prompt, commentForm, thanks, yesBtn, storage, rudderCalls, vaCalls } =
		mountWidget({ pageUrl, referrer });

	yesBtn.click();

	assert.equal(prompt.hidden, true);
	assert.equal(commentForm.hidden, true);
	assert.equal(thanks.hidden, false);
	assert.deepEqual(storage.dump(), {
		'docs-page-feedback:/factories/troubleshooting/': 'up',
	});
	assert.deepEqual(rudderCalls, [
		{
			eventName: 'docs_page_feedback',
			payload: {
				page_path: '/factories/troubleshooting/',
				page_url: pageUrl,
				vote: 'up',
				comment: '',
				referrer,
			},
		},
	]);
	assert.deepEqual(vaCalls, [
		{
			action: 'event',
			payload: {
				name: 'DocsPageFeedback',
				data: {
					pagePath: '/factories/troubleshooting/',
					vote: 'up',
					hasComment: 'false',
				},
			},
		},
	]);
});

test('No -> Send trims and truncates comments to 500 characters and records downvote', () => {
	const { window, prompt, commentForm, thanks, textarea, noBtn, storage, rudderCalls, vaCalls } =
		mountWidget();

	noBtn.click();
	assert.equal(prompt.hidden, true);
	assert.equal(commentForm.hidden, false);
	assert.equal(thanks.hidden, true);
	assert.equal(rudderCalls.length, 0);

	const longComment = `   ${'a'.repeat(550)}   `;
	textarea.value = longComment;
	const submitEvent = new window.Event('submit', { cancelable: true });
	commentForm.dispatchEvent(submitEvent);

	assert.equal(submitEvent.defaultPrevented, true);
	assert.equal(prompt.hidden, true);
	assert.equal(commentForm.hidden, true);
	assert.equal(thanks.hidden, false);
	assert.deepEqual(storage.dump(), {
		'docs-page-feedback:/factories/troubleshooting/': 'down',
	});
	assert.equal(rudderCalls.length, 1);
	assert.equal(rudderCalls[0].payload.vote, 'down');
	assert.equal(rudderCalls[0].payload.comment.length, 500);
	assert.equal(rudderCalls[0].payload.comment, 'a'.repeat(500));
	assert.deepEqual(vaCalls, [
		{
			action: 'event',
			payload: {
				name: 'DocsPageFeedback',
				data: {
					pagePath: '/factories/troubleshooting/',
					vote: 'down',
					hasComment: 'true',
				},
			},
		},
	]);
});

test('No -> Skip records downvote with empty comment and hasComment=false', () => {
	const { prompt, commentForm, thanks, noBtn, skipBtn, storage, rudderCalls, vaCalls } =
		mountWidget();

	noBtn.click();
	skipBtn.click();

	assert.equal(prompt.hidden, true);
	assert.equal(commentForm.hidden, true);
	assert.equal(thanks.hidden, false);
	assert.deepEqual(storage.dump(), {
		'docs-page-feedback:/factories/troubleshooting/': 'down',
	});
	assert.equal(rudderCalls.length, 1);
	assert.equal(rudderCalls[0].payload.vote, 'down');
	assert.equal(rudderCalls[0].payload.comment, '');
	assert.equal(vaCalls[0].payload.data.hasComment, 'false');
});

test('reload persistence renders thanks state immediately without re-firing analytics', () => {
	const { prompt, commentForm, thanks, rudderCalls, vaCalls } = mountWidget({
		initialStorage: {
			'docs-page-feedback:/factories/troubleshooting/': 'down',
		},
	});

	assert.equal(prompt.hidden, true);
	assert.equal(commentForm.hidden, true);
	assert.equal(thanks.hidden, false);
	assert.equal(rudderCalls.length, 0);
	assert.equal(vaCalls.length, 0);
});

test('blocked localStorage still allows one-shot feedback without throwing', () => {
	const { prompt, commentForm, thanks, yesBtn, rudderCalls, vaCalls } = mountWidget({
		throwOnStorage: true,
	});

	assert.equal(prompt.hidden, false);
	assert.equal(commentForm.hidden, true);
	assert.equal(thanks.hidden, true);

	yesBtn.click();

	assert.equal(prompt.hidden, true);
	assert.equal(commentForm.hidden, true);
	assert.equal(thanks.hidden, false);
	assert.equal(rudderCalls.length, 1);
	assert.equal(vaCalls.length, 1);
});
