import { defineRouteMiddleware } from '@astrojs/starlight/route-data';
import config from 'virtual:starlight/user-config';
import { getMarkdownPathFromHtmlPath } from './lib/docs-markdown.js';
import { getGitModifiedDate } from './lib/git-history.js';
import { socialImageMeta } from './lib/social-image.js';

/**
 * Per-page head augmentation.
 *
 * - Always exposes the page's Markdown source via `<link rel="alternate">`
 *   (matches what GitBook serves today and what AI agents look for).
 * - Pushes branded OG and Twitter tags so social previews include the site
 *   name ("Page Title | Warp") and a real preview image. Starlight's
 *   `getHead()` runs before this middleware and seeds `route.head` with its
 *   defaults; we strip its bare `og:title` first so we don't end up with
 *   duplicate tags, then push the branded replacement.
 */
export const onRequest = defineRouteMiddleware((context) => {
	const route = context.locals.starlightRoute;
	const head = route.head;
	// Freshness describes the authored entry file, not transitive imports such
	// as shared components or vars. Automatic sidebar dates, metadata, and
	// sitemap share its git date; explicit sidebar overrides remain separate.
	const modified = getGitModifiedDate(route.entry.filePath);
	if (modified) {
		const sidebarSetting = route.entry.data.lastUpdated ?? config.lastUpdated;
		route.lastUpdated = sidebarSetting instanceof Date
			? sidebarSetting
			: sidebarSetting ? modified : undefined;
		head.push({
			tag: 'meta',
			attrs: { property: 'article:modified_time', content: modified.toISOString() },
		});
	} else {
		route.lastUpdated = undefined;
	}

	// A cross-topic shortcut can receive Starlight's first match before the
	// topic plugin filters it out. Select the page in its visible sidebar.
	type Entry = (typeof route.sidebar)[number];
	type Link = Extract<Entry, { type: 'link' }>;
	const flatten = (entries: Entry[]): Link[] =>
		entries.flatMap((entry) => entry.type === 'group' ? flatten(entry.entries) : [entry]);
	const links = flatten(route.sidebar);
	if (!links.some((entry) => entry.isCurrent)) {
		const index = links.findIndex((entry) => entry.href === context.url.pathname);
		if (index >= 0) {
			links[index].isCurrent = true;
			if (config.pagination) {
				if (route.entry.data.prev === undefined || route.entry.data.prev === true) {
					route.pagination.prev = links[index - 1];
				}
				if (route.entry.data.next === undefined || route.entry.data.next === true) {
					route.pagination.next = links[index + 1];
				}
			}
		}
	}

	head.push({
		tag: 'link',
		attrs: {
			rel: 'alternate',
			type: 'text/markdown',
			href: getMarkdownPathFromHtmlPath(context.url.pathname),
		},
	});

	const siteTitle =
		(typeof config.title === 'string' ? config.title : config.title?.en) ?? 'Warp';
	const pageTitle = route.entry?.data?.title ?? siteTitle;
	const pageDescription = route.entry?.data?.description ?? config.description;
	const brandedTitle = `${pageTitle} ${config.titleDelimiter} ${siteTitle}`;

	// Drop Starlight's bare og:title before adding the branded one. Inline
	// rather than a helper so we keep the exact `route.head` element type
	// (Starlight types `attrs` values as `string | boolean | undefined`,
	// which a separate function signature would have to restate).
	for (let i = head.length - 1; i >= 0; i--) {
		const entry = head[i];
		if (entry.tag === 'meta' && entry.attrs?.property === 'og:title') {
			head.splice(i, 1);
		}
	}

	head.push(
		{ tag: 'meta', attrs: { property: 'og:title', content: brandedTitle } },
		...socialImageMeta('/og-image.png', pageTitle),
		{ tag: 'meta', attrs: { name: 'twitter:title', content: brandedTitle } },
	);
	if (pageDescription) {
		head.push({
			tag: 'meta',
			attrs: { name: 'twitter:description', content: pageDescription },
		});
	}
});
