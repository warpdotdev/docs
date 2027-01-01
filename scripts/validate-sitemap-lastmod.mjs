// Run after npm run build, or pass a public preview origin to check 20 pages.
// CI is strict even though deployments degrade gracefully without history.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { parseHTML } from 'linkedom';
import { parse } from 'yaml';

const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim();
assert.equal(git('rev-parse', '--is-shallow-repository'), 'false', 'Verification requires full git history');
const target = process.argv[2] ?? '.vercel/output/static';
const remote = /^https?:\/\//.test(target);
const load = async (pathname) => {
	if (!remote) return readFile(path.join(target, pathname), 'utf8');
	const response = await fetch(new URL(pathname, target), { headers: { Accept: 'text/html, application/xml' } });
	assert.equal(response.status, 200, `${pathname}: HTTP ${response.status}`);
	return response.text();
};
const xml = await load('/sitemap-0.xml');
const entries = [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map(([, block]) => ({
	url: block.match(/<loc>([^<]+)<\/loc>/)?.[1],
	lastmod: block.match(/<lastmod>([^<]+)<\/lastmod>/)?.[1],
}));
assert.ok(entries.length >= 420, `Unexpected sitemap size: ${entries.length}`);
const dated = entries.filter((entry) => entry.lastmod);
assert.ok(dated.length >= 420, `Expected >=420 dated URLs, got ${dated.length}/${entries.length}`);
const datetime = /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d+)?(?:Z|[+-]\d\d:\d\d)$/;
for (const entry of dated) assert.match(entry.lastmod, datetime, `${entry.url}: requires zoned W3C Datetime`);
const articles = entries.filter((entry) => new URL(entry.url).pathname !== '/api/').sort((a, b) => a.url.localeCompare(b.url));
const sample = remote
	? Array.from({ length: 20 }, (_, i) => articles[Math.floor(i * (articles.length - 1) / 19)])
	: articles;
const results = [];
for (const entry of sample) {
	const pathname = new URL(entry.url).pathname;
	const html = await load(remote ? pathname : path.join(pathname, 'index.html'));
	const { document } = parseHTML(html);
	const edit = [...document.querySelectorAll('a[href]')].map((a) => a.getAttribute('href'))
		.find((href) => href.startsWith('https://github.com/warpdotdev/docs/edit/main/src/content/docs/'));
	// The homepage has no article tools. Still check its source date against Git.
	const source = pathname === '/' ? 'src/content/docs/index.mdx'
		: edit && decodeURIComponent(edit.split('/edit/main/')[1]);
	assert.ok(source, `${pathname}: cannot establish source file from edit link`);
	const expected = new Date(git('log', '-1', '--format=%cI', '--', source)).toISOString();
	const metas = document.querySelectorAll('meta[property="article:modified_time"]');
	assert.equal(metas.length, 1, `${pathname}: requires one modified meta`);
	assert.equal(metas[0].getAttribute('content'), expected, `${pathname}: meta differs from full-history git`);
	assert.equal(entry.lastmod, expected, `${pathname}: sitemap differs from full-history git`);
	const sidebar = document.querySelector('.sidebar-footer__updated time')?.getAttribute('datetime') ?? null;
	// This site's global lastUpdated setting is true; page frontmatter can
	// explicitly hide the sidebar date or supply a distinct editorial date.
	const frontmatter = (await readFile(source, 'utf8')).match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/)?.[1];
	const sidebarSetting = parse(frontmatter ?? '', { customTags: ['timestamp'] })?.lastUpdated;
	const expectedSidebar = sidebarSetting === false
		? null
		: sidebarSetting instanceof Date ? sidebarSetting.toISOString() : expected;
	assert.equal(sidebar, expectedSidebar, `${pathname}: sidebar differs from its configured date`);
	results.push({ pathname, source, expected, expectedSidebar, meta: expected, lastmod: entry.lastmod, sidebar });
}
console.log(JSON.stringify({
	target, urls: entries.length, dated: dated.length, distinctDates: new Set(dated.map((entry) => entry.lastmod)).size,
	checked: results.length, wrongDates: 0, sidebarMatches: results.filter((entry) => entry.sidebar === entry.expectedSidebar).length,
	pages: results,
}, null, 2));
