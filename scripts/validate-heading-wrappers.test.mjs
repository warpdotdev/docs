import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parseHTML } from 'linkedom';
import { validateHeadingWrappers } from './validate-heading-wrappers.mjs';

function wrappedHeading(level = 2) {
	return `<sl-heading class="sl-heading-wrapper"><h${level} id="section-${level}">Section ${level}</h${level}><a class="sl-anchor-link" href="#section-${level}" aria-label="Section titled “Section ${level}”"></a></sl-heading>`;
}

function validate(content, outside = '') {
	const { document } = parseHTML(`${outside}<main class="sl-markdown-content">${content}</main>`);
	return validateHeadingWrappers(document, 'fixture.html');
}

test('accepts wrapped Markdown headings at every supported level, including nested content', () => {
	const content = [1, 2, 3, 4, 5, 6].map((level) => wrappedHeading(level)).join('');
	assert.equal(validate(`<section>${content}</section>`), 6);
});

test('rejects partial loss of a wrapper and anchor even when another heading remains valid', () => {
	assert.throws(
		() => validate(`${wrappedHeading()}<h3 id="unwrapped">Unwrapped regression</h3>`),
		/fixture\.html#unwrapped: heading is missing its wrapper/,
	);
});

test('rejects a page that loses all wrappers even if other pages still have wrappers', () => {
	assert.throws(
		() => validate('<h2 id="unwrapped">Unwrapped regression</h2>'),
		/fixture\.html#unwrapped: heading is missing its wrapper/,
	);
});

test('rejects a wrapped heading that loses its sibling anchor', () => {
	assert.throws(
		() => validate(`${wrappedHeading()}<sl-heading class="sl-heading-wrapper"><h3 id="no-anchor">Missing anchor</h3></sl-heading>`),
		/fixture\.html#no-anchor: heading is missing its anchor/,
	);
});

test('excludes page titles outside Markdown and component headings without IDs', () => {
	assert.equal(
		validate(`${wrappedHeading()}<aside><h3>Component heading</h3></aside><h3 id="">Empty ID</h3>`, '<header><h1 id="_top">Page title</h1></header>'),
		1,
	);
});

test('still rejects a div wrapper', () => {
	assert.throws(
		() => validate(wrappedHeading().replaceAll('sl-heading ', 'div ').replace('</sl-heading>', '</div>')),
		/heading is missing its wrapper|heading wrapper must not be a div/,
	);
});

test('still rejects changed anchor targets and accessible names', () => {
	assert.throws(
		() => validate(wrappedHeading().replace('href="#section-2"', 'href="#wrong"')),
		/anchor target changed/,
	);
	assert.throws(
		() => validate(wrappedHeading().replace('aria-label="Section titled “Section 2”"', 'aria-label="Wrong"')),
		/anchor accessible name changed/,
	);
});
