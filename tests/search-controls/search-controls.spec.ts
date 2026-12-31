import { readFileSync } from 'node:fs';
import { parse } from '@astrojs/compiler-rs';
import { expect, test, type Page } from '@playwright/test';
import ts from 'typescript';

function extractScript(source: string, inline = false) {
	const scripts: string[] = [];
	for (const node of parse(source).ast.body) {
		if (node.type !== 'JSXElement') continue;
		const { openingElement, closingElement } = node;
		if (openingElement.name.type !== 'JSXIdentifier' || openingElement.name.name.toLowerCase() !== 'script') continue;
		const isInline = openingElement.attributes.some((attribute: { type: string; name?: { type: string; name: string } }) =>
			attribute.type === 'JSXAttribute' &&
			attribute.name?.type === 'JSXIdentifier' &&
			attribute.name.name.toLowerCase() === 'is:inline');
		if (isInline !== inline || !closingElement) continue;
		scripts.push(source.slice(openingElement.end, closingElement.start));
	}
	if (scripts.length !== 1) throw new Error(`Expected one ${inline ? 'inline' : 'processed'} Astro script, found ${scripts.length}`);
	return scripts[0];
}


function extractStyles(source: string) {
	const styles: string[] = [];
	for (const node of parse(source).ast.body) {
		if (node.type !== 'JSXElement') continue;
		const { openingElement, closingElement } = node;
		if (openingElement.name.type !== 'JSXIdentifier' || openingElement.name.name.toLowerCase() !== 'style' || !closingElement) continue;
		styles.push(source.slice(openingElement.end, closingElement.start));
	}
	return styles;
}

// Execute production source, not a second implementation of its event handling.
// Pagefind result rendering and React state setters are fixture-owned; the
// Starlight dialog controller and Kapa openPanel callback come from their sources.
const enhancementSource = readFileSync(new URL('../../src/components/SearchEnhancements.astro', import.meta.url), 'utf8');
const enhancementScript = extractScript(enhancementSource, true);
const starlightSource = readFileSync(new URL('../../node_modules/@astrojs/starlight/components/Search.astro', import.meta.url), 'utf8');
const controllerSource = extractScript(starlightSource);
const transpile = (source: string) => ts.transpileModule(source, {
	compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext },
}).outputText;
const searchController = transpile(controllerSource
	.replace(/import \{ pagefindUserConfig \} from 'virtual:starlight\/pagefind-config';/, 'const pagefindUserConfig = {};')
	.replaceAll('import.meta.env.DEV', 'true')
	.replaceAll('import.meta.env.BASE_URL', "'/'"));
const pagefindSource = readFileSync(new URL('../../node_modules/@pagefind/default-ui/svelte/ui.svelte', import.meta.url), 'utf8');
const pagefindInputHandler = pagefindSource.match(/on:keydown=\{(\(e\) => \{[\s\S]*?\n      \})\}/)?.[1];
if (!pagefindInputHandler) throw new Error('Pagefind input keydown callback not found');
const kapaSource = readFileSync(new URL('../../src/components/KapaChatLauncher.tsx', import.meta.url), 'utf8');
const kapaAst = ts.createSourceFile('KapaChatLauncher.tsx', kapaSource, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
let openPanelSource: string | undefined;
function findOpenPanel(node: ts.Node) {
	if (ts.isVariableDeclaration(node) && node.name.getText(kapaAst) === 'openPanel') {
		openPanelSource = node.parent.parent.getText(kapaAst);
	}
	ts.forEachChild(node, findOpenPanel);
}
findOpenPanel(kapaAst);
if (!openPanelSource) throw new Error('Actual Kapa openPanel callback not found');
const kapaHandoff = transpile(openPanelSource);
const pagefindCss = readFileSync(new URL('../../node_modules/@pagefind/default-ui/css/ui.css', import.meta.url), 'utf8');
const warpComponentsCss = readFileSync(new URL('../../src/styles/warp-components.css', import.meta.url), 'utf8');
const starlightStyles = extractStyles(starlightSource)
	.map((style) => style.replace(/@import\s+url\(['"]@pagefind\/default-ui\/css\/ui\.css['"]\)\s+layer\(starlight\.core\);/, `@layer starlight.core { ${pagefindCss} }`))
	.join('\n');
const fixtureUrl = 'https://docs-search.test/fixture';

declare global {
	interface Window {
		__searchTest: { clear: number; cancel: number; askOpens: number; submissions: number; query: string };
	}
}

function fixture(configured: boolean, earlyEnhancements = false) {
	return `<!doctype html><html><head><meta name="viewport" content="width=device-width, initial-scale=1"></head><body>
		${earlyEnhancements ? `<script>${enhancementScript}</script>` : ''}
		<site-search data-translations="{}">
			<button data-open-modal disabled>Search</button>
			<dialog aria-label="Search"><div class="dialog-frame">
				<button id="cancel" data-close-modal>Cancel</button>
				<div class="search-container"><div id="starlight__search">
					<form><input class="pagefind-ui__search-input" aria-label="Search docs" value="terminal themes">
					<button type="button" id="clear" class="pagefind-ui__search-clear">Clear</button></form>
					<div class="pagefind-ui__result-title"><a href="#first" class="pagefind-ui__result-link">First guide</a></div>
					<div class="pagefind-ui__result-nested"><div class="pagefind-ui__result-title"><a href="#nested" class="pagefind-ui__result-link">Nested result</a></div></div>
					<div class="pagefind-ui__result-title"><a href="#second" class="pagefind-ui__result-link">Second guide</a></div>
				</div></div>
			</div></dialog>
		</site-search>
		${configured ? '<button class="warp-kapa-button">Ask</button><dialog id="sl-kapa-panel"><form class="sl-kapa-form"><input aria-label="Ask Warp"><button>Send</button></form></dialog>' : ''}
		<script>
			window.__searchTest = { clear: 0, cancel: 0, askOpens: 0, submissions: 0, query: '' };
			const input_el = document.querySelector('.pagefind-ui__search-input');
			let val = input_el.value;
			const pagefindKeydown = ${pagefindInputHandler};
			input_el.addEventListener('keydown', e => {
				val = input_el.value;
				pagefindKeydown(e);
				input_el.value = val;
			});
			document.querySelector('#starlight__search form').addEventListener('submit', e => e.preventDefault());
			document.querySelector('#clear').addEventListener('click', () => {
				window.__searchTest.clear++;
				const input = document.querySelector('.pagefind-ui__search-input');
				input.value = '';
				input.dispatchEvent(new Event('input', { bubbles: true }));
				input.blur();
			});
			document.querySelector('#cancel').addEventListener('click', () => window.__searchTest.cancel++);
			document.querySelector('.sl-kapa-form')?.addEventListener('submit', e => {
				e.preventDefault();
				window.__searchTest.submissions++;
			});
			function setIsOpen(value) {
				if (value) { window.__searchTest.askOpens++; document.querySelector('#sl-kapa-panel').showModal(); }
			}
			function setQuery(value) {
				window.__searchTest.query = value;
				document.querySelector('#sl-kapa-panel input').value = value;
			}
			${kapaHandoff}
			document.querySelector('.warp-kapa-button')?.addEventListener('click', openPanel);
		</script>
		<script>${searchController}</script>
		<script>${enhancementScript}</script>
	</body></html>`;
}

async function mount(page: Page, configured = true, earlyEnhancements = false) {
	const blocked: string[] = [];
	await page.route('**/*', async (route) => {
		if (route.request().url() === fixtureUrl) {
			await route.fulfill({ contentType: 'text/html', body: fixture(configured, earlyEnhancements) });
		} else {
			blocked.push(route.request().url());
			await route.abort();
		}
	});
	await page.goto(fixtureUrl);
	await page.locator('[data-open-modal]').click();
	await page.locator('#warp-search-footer').waitFor();
	await page.getByRole('textbox', { name: 'Search docs' }).focus();
	return blocked;
}

test('script extraction handles uppercase tags, attributes, comments, and Unicode offsets', () => {
	const source = `<!-- ☃ <script>not executable</script> -->
<SCRIPT
 type="module">const controller = true;</SCRIPT>
<script is:inline>const enhancement = true;</script>`;
	expect(extractScript(source)).toBe('const controller = true;');
	expect(extractScript(source, true)).toBe('const enhancement = true;');
});

test('initialization before markup waits for parsing and repeated installation stays idempotent', async ({ page }) => {
	await mount(page, true, true);
	await expect(page.locator('site-search dialog')).toHaveAttribute('data-warp-search-enhanced', 'true');
	await page.addScriptTag({ content: enhancementScript });
	await page.addScriptTag({ content: enhancementScript });
	await expect(page.locator('#warp-search-footer')).toHaveCount(1);
	await expect(page.locator('#warp-search-ask-ai')).toHaveCount(1);
	await expect(page.locator('.warp-search-breadcrumb')).toHaveCount(2);
	await page.keyboard.press('ArrowDown');
	await expect(page.getByRole('link', { name: 'First guide' }).locator('..')).toHaveClass(/warp-search-selected/);
	await expect(page.locator('.pagefind-ui__result-nested')).not.toHaveClass(/warp-search-selected/);
	await page.locator('#warp-search-ask-ai').focus();
	await page.keyboard.press('Enter');
	expect(await page.evaluate(() => window.__searchTest)).toMatchObject({ askOpens: 1, submissions: 0 });
});

test('a queued close event cannot tear down a newly reopened search dialog', async ({ page }) => {
	await mount(page);
	await page.locator('site-search dialog').evaluate((dialog: HTMLDialogElement) => {
		dialog.close();
		document.querySelector<HTMLButtonElement>('site-search [data-open-modal]')!.click();
	});
	await page.evaluate(() => new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
	await expect(page.locator('site-search dialog')).toBeVisible();
	await expect(page.locator('body')).toHaveAttribute('data-search-modal-open', '');
	await expect(page.locator('#warp-search-footer')).toHaveCount(1);
	await page.getByRole('textbox', { name: 'Search docs' }).focus();
	await page.keyboard.press('ArrowDown');
	await expect(page.getByRole('link', { name: 'First guide' }).locator('..')).toHaveClass(/warp-search-selected/);
	await page.getByRole('link', { name: 'First guide' }).click();
	await expect(page).toHaveURL(`${fixtureUrl}#first`);
	await expect(page.locator('site-search dialog')).not.toBeVisible();
	await expect(page.locator('#warp-search-footer')).toHaveCount(0);
});

test('Tab and Shift+Tab preserve native Clear and Cancel activation', async ({ page }) => {
	const blocked = await mount(page);
	await page.keyboard.press('ArrowDown');
	await page.keyboard.press('Tab');
	await expect(page.locator('#clear')).toBeFocused();
	await page.keyboard.press('Enter');
	await expect(page.getByRole('textbox', { name: 'Search docs' })).toHaveValue('');
	expect(await page.evaluate(() => window.__searchTest.clear)).toBe(1);
	expect(new URL(page.url()).hash).toBe('');
	await page.getByRole('textbox', { name: 'Search docs' }).focus();
	await page.keyboard.press('Shift+Tab');
	await expect(page.locator('#cancel')).toBeFocused();
	await page.keyboard.press('Enter');
	await expect(page.locator('site-search dialog')).not.toBeVisible();
	expect(await page.evaluate(() => window.__searchTest.cancel)).toBe(1);
	expect(new URL(page.url()).hash).toBe('');
	expect(blocked).toEqual([]);
});

test('Tab-focused links activate their own destination, not the custom selection', async ({ page }) => {
	await mount(page);
	await page.keyboard.press('ArrowDown');
	for (let i = 0; i < 4; i++) await page.keyboard.press('Tab');
	await expect(page.getByRole('link', { name: 'Second guide' })).toBeFocused();
	await page.keyboard.press('Enter');
	await expect(page).toHaveURL(`${fixtureUrl}#second`);
});

test('Shift+Tab to a result link preserves its native Enter activation', async ({ page }) => {
	await mount(page);
	await page.locator('#warp-search-ask-ai').focus();
	await page.keyboard.press('Shift+Tab');
	await expect(page.getByRole('link', { name: 'Second guide' })).toBeFocused();
	await page.keyboard.press('Enter');
	await expect(page).toHaveURL(`${fixtureUrl}#second`);
});

test('focused Ask uses the actual Kapa query-prefill callback without submission', async ({ page }) => {
	const blocked = await mount(page);
	await page.keyboard.press('ArrowDown');
	for (let i = 0; i < 5; i++) await page.keyboard.press('Tab');
	await expect(page.locator('#warp-search-ask-ai')).toBeFocused();
	await page.keyboard.press('Enter');
	await expect(page.locator('site-search dialog')).not.toBeVisible();
	await expect(page.getByRole('textbox', { name: 'Ask Warp' })).toHaveValue('terminal themes');
	expect(await page.evaluate(() => window.__searchTest)).toMatchObject({ askOpens: 1, submissions: 0, query: 'terminal themes' });
	expect(new URL(page.url()).hash).toBe('');
	expect(blocked).toEqual([]);
});

test('input arrow navigation includes nested results and Enter selects the highlighted row', async ({ page }) => {
	await mount(page);
	await page.keyboard.press('ArrowDown');
	await page.keyboard.press('ArrowDown');
	await expect(page.locator('.pagefind-ui__result-nested')).toHaveClass(/warp-search-selected/);
	await expect(page.getByRole('textbox', { name: 'Search docs' })).toBeFocused();
	await page.keyboard.press('Enter');
	await expect(page).toHaveURL(`${fixtureUrl}#nested`);
});

test('arrow selection reaches configured Ask and hands off without sending', async ({ page }) => {
	await mount(page);
	await page.keyboard.press('ArrowUp');
	await expect(page.locator('#warp-search-ask-ai')).toHaveClass(/warp-search-selected/);
	await page.keyboard.press('Enter');
	await expect(page.getByRole('textbox', { name: 'Ask Warp' })).toHaveValue('terminal themes');
	expect(await page.evaluate(() => window.__searchTest.submissions)).toBe(0);
});

test('unconfigured Ask is omitted and search selection still works', async ({ page }) => {
	const blocked = await mount(page, false);
	await expect(page.locator('.warp-kapa-button')).toHaveCount(0);
	await expect(page.locator('#warp-search-ask-ai')).toHaveCount(0);
	await expect(page.locator('.warp-search-keyboard-hints')).toHaveCount(1);
	await page.keyboard.press('ArrowUp');
	await expect(page.getByRole('link', { name: 'Second guide' }).locator('..')).toHaveClass(/warp-search-selected/);
	await page.keyboard.press('Enter');
	await expect(page).toHaveURL(`${fixtureUrl}#second`);
	expect(blocked).toEqual([]);
});

test('input Enter retains the first-result fallback', async ({ page }) => {
	await mount(page, false);
	await page.keyboard.press('Enter');
	await expect(page).toHaveURL(`${fixtureUrl}#first`);
});

test('Tab clears virtual selection and modified or composing keys stay native', async ({ page }) => {
	await mount(page);
	const input = page.getByRole('textbox', { name: 'Search docs' });
	await page.keyboard.press('ArrowDown');
	await page.keyboard.press('Tab');
	await expect(page.locator('.warp-search-selected')).toHaveCount(0);
	await page.keyboard.press('ArrowDown');
	await expect(page.locator('.warp-search-selected')).toHaveCount(0);
	await page.keyboard.press('Shift+Tab');
	await expect(input).toBeFocused();
	await page.keyboard.press('Shift+ArrowDown');
	await expect(page.locator('.warp-search-selected')).toHaveCount(0);
	const prevented = await input.evaluate((element) => {
		const event = new KeyboardEvent('keydown', { key: 'Enter', isComposing: true, bubbles: true, cancelable: true });
		element.dispatchEvent(event);
		return event.defaultPrevented;
	});
	// Pagefind prevents input Enter itself, including during composition.
	// Our enhancement must not activate a result or Ask in this case.
	expect(prevented).toBe(true);
	expect(new URL(page.url()).hash).toBe('');
});

test('reopening preserves shortcuts and injects footer and breadcrumbs only once', async ({ page }) => {
	const blocked = await mount(page);
	for (let i = 0; i < 3; i++) {
		await expect(page.locator('#warp-search-footer')).toHaveCount(1);
		await expect(page.locator('#warp-search-ask-ai')).toHaveCount(1);
		await expect(page.locator('.warp-search-breadcrumb')).toHaveCount(2);
		await page.keyboard.press('Escape');
		await expect(page.locator('site-search dialog')).not.toBeVisible();
		await expect(page.locator('#warp-search-footer')).toHaveCount(0);
		await page.keyboard.press(i % 2 ? 'Meta+k' : 'Control+k');
		await expect(page.locator('site-search dialog')).toBeVisible();
	}
	await page.getByRole('textbox', { name: 'Search docs' }).fill('terminal themes');
	await page.getByRole('textbox', { name: 'Search docs' }).focus();
	await page.keyboard.press('ArrowDown');
	await expect(page.getByRole('link', { name: 'First guide' }).locator('..')).toHaveClass(/warp-search-selected/);
	await page.keyboard.press('ArrowUp');
	await expect(page.locator('#warp-search-ask-ai')).toHaveClass(/warp-search-selected/);
	await page.keyboard.press('Enter');
	await expect(page.getByRole('textbox', { name: 'Ask Warp' })).toHaveValue('terminal themes');
	expect(await page.evaluate(() => window.__searchTest.askOpens)).toBe(1);
	expect(blocked).toEqual([]);
});

test('search clear button is centered near the right edge of the search input', async ({ page }) => {
	const html = `<!doctype html><html><head><meta name="viewport" content="width=device-width, initial-scale=1">
		<style>${starlightStyles}</style>
		<style>${warpComponentsCss}</style>
	</head><body>
		<site-search><dialog open aria-label="Search"><div class="dialog-frame">
			<button type="button" data-close-modal>Cancel</button>
			<div class="search-container"><div id="starlight__search">
				<form class="pagefind-ui__form svelte-e9gkc3">
					<input class="pagefind-ui__search-input svelte-e9gkc3" type="text" value="terminal themes" aria-label="Search docs">
					<button type="button" class="pagefind-ui__search-clear svelte-e9gkc3">Clear</button>
				</form>
			</div></div>
		</div></dialog></site-search>
	</body></html>`;
	await page.setContent(html);
	const metrics = await page.evaluate(() => {
		const form = document.querySelector('.pagefind-ui__form')!;
		const input = document.querySelector('.pagefind-ui__search-input')!;
		const clear = document.querySelector('.pagefind-ui__search-clear')!;
		const formRect = form.getBoundingClientRect();
		const inputRect = input.getBoundingClientRect();
		const clearRect = clear.getBoundingClientRect();
		const clearStyle = getComputedStyle(clear);
		const clearBefore = getComputedStyle(clear, '::before');
		const formBefore = getComputedStyle(form, '::before');
		const inputStyle = getComputedStyle(input);
		const magnifierCenterFromLeft = parseFloat(formBefore.left) + parseFloat(formBefore.width) / 2;
		const clearIconWidth = parseFloat(clearBefore.width);
		const clearIconCenterX = clearStyle.display === 'flex' && clearStyle.justifyContent === 'center'
			? clearRect.left + clearRect.width / 2
			: clearRect.left + clearIconWidth / 2;
		return {
			inputWidthGap: Math.abs(formRect.width - inputRect.width),
			clearRightInset: inputRect.right - clearRect.right,
			clearCenterYDelta: Math.abs((clearRect.top + clearRect.height / 2) - (inputRect.top + inputRect.height / 2)),
			clearIconCenterFromRight: inputRect.right - clearIconCenterX,
			magnifierCenterFromLeft,
			clearWidth: clearRect.width,
			inputPaddingRight: parseFloat(inputStyle.paddingRight),
			display: clearStyle.display,
			alignItems: clearStyle.alignItems,
			justifyContent: clearStyle.justifyContent,
		};
	});
	expect(metrics.inputWidthGap).toBeLessThanOrEqual(1);
	expect(metrics.clearRightInset).toBeGreaterThanOrEqual(0);
	expect(metrics.clearRightInset).toBeLessThanOrEqual(4);
	expect(metrics.display).toBe('flex');
	expect(metrics.alignItems).toBe('center');
	expect(metrics.justifyContent).toBe('center');
	expect(metrics.clearCenterYDelta).toBeLessThanOrEqual(1);
	expect(Math.abs(metrics.clearIconCenterFromRight - metrics.magnifierCenterFromLeft)).toBeLessThanOrEqual(2);
	expect(metrics.clearWidth).toBeLessThanOrEqual(metrics.inputPaddingRight);
});
