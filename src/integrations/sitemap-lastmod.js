import sitemap from '@astrojs/sitemap';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { parseHTML } from 'linkedom';
import { isHubPrototypePath } from '../lib/docs-hub-prototype.mjs';

export default function sitemapLastmod() {
	let outputRoot;
	const integration = sitemap({
		filter: (page) => !isHubPrototypePath(new URL(page).pathname),
		serialize: async (item) => {
			const pathname = decodeURIComponent(new URL(item.url).pathname);
			const htmlPath = path.join(outputRoot, pathname, 'index.html');
			try {
				return withLastmod(item, await readFile(htmlPath, 'utf8'));
			} catch (error) {
				// Routes without generated HTML have no Starlight git date.
				if (error.code === 'ENOENT' || error.code === 'ENOTDIR') return item;
				throw error;
			}
		},
	});
	return {
		...integration,
		hooks: {
			...integration.hooks,
			// Runs before @astrojs/sitemap's build:done serialization, while
			// the adapter still exposes the generated HTML directory.
			'astro:build:generated': ({ dir }) => {
				outputRoot = fileURLToPath(dir);
			},
		},
	};
}

export function withLastmod(item, html) {
	const { document } = parseHTML(html);
	const value = document.querySelector('meta[property="article:modified_time"]')?.getAttribute('content');
	if (!value || !/T\d\d:\d\d:\d\d(?:\.\d+)?(?:Z|[+-]\d\d:\d\d)$/.test(value) ||
		!Number.isFinite(Date.parse(value))) return item;
	return { ...item, lastmod: new Date(value).toISOString() };
}
