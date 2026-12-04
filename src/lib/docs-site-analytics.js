/**
 * Docs site analytics contract for RudderStack → BigQuery
 * (`warp-data-357114.prod.stg_website_events`) → Metabase.
 *
 * Event names (do not rename without updating Metabase SQL + agents refs):
 * - docs_page_view       — human HTML page view (GitBook Traffic)
 * - docs_page_feedback   — footer thumbs (GitBook feedback)
 * - docs_search          — Pagefind / site search queries
 * - docs_agent_retrieve  — GET /retrieve agent content (GitBook Agents & MCP)
 * - docs_404             — broken URL hits (existing)
 */

export const DOCS_ANALYTICS_EVENTS = Object.freeze({
	PAGE_VIEW: 'docs_page_view',
	PAGE_FEEDBACK: 'docs_page_feedback',
	SEARCH: 'docs_search',
	AGENT_RETRIEVE: 'docs_agent_retrieve',
	NOT_FOUND: 'docs_404',
});

/**
 * First path segment as a coarse section label for Metabase breakdowns.
 * @param {string} pathname
 * @returns {string}
 */
export function pageSectionFromPath(pathname) {
	if (!pathname || typeof pathname !== 'string') return 'unknown';
	const parts = pathname.split('/').filter(Boolean);
	return parts[0] || 'home';
}

/**
 * Build page-view properties shared by `page()` and `docs_page_view`.
 * @param {{
 *   pathname?: string,
 *   href?: string,
 *   title?: string,
 *   referrer?: string,
 *   search?: string,
 * }} [input]
 */
export function buildPageViewProperties(input = {}) {
	const pathname = input.pathname || '/';
	return {
		page_path: pathname,
		page_url: input.href || '',
		page_title: input.title || '',
		page_section: pageSectionFromPath(pathname),
		referrer: input.referrer || '',
		search: input.search || '',
	};
}

/**
 * Search event properties. Query is capped; empty queries are not tracked.
 * @param {{ query: string, result_count?: number | null, source?: string }} input
 */
export function buildSearchProperties(input) {
	const query = String(input.query || '').trim().slice(0, 200);
	return {
		query,
		query_length: query.length,
		result_count:
			typeof input.result_count === 'number' && Number.isFinite(input.result_count)
				? input.result_count
				: null,
		source: input.source || 'pagefind',
		page_path: typeof input.page_path === 'string' ? input.page_path : '',
	};
}

/**
 * Agent retrieve properties — no raw query text (privacy).
 * @param {{
 *   query_length: number,
 *   status: number,
 *   ok: boolean,
 *   chunk_count?: number | null,
 *   user_agent?: string,
 * }} input
 */
export function buildAgentRetrieveProperties(input) {
	const ua = String(input.user_agent || '').slice(0, 200);
	return {
		query_length: Math.max(0, Number(input.query_length) || 0),
		status: Number(input.status) || 0,
		ok: Boolean(input.ok),
		chunk_count:
			typeof input.chunk_count === 'number' && Number.isFinite(input.chunk_count)
				? input.chunk_count
				: null,
		user_agent: ua,
		user_agent_class: classifyUserAgent(ua),
	};
}

/**
 * Coarse UA class for agent vs human breakdowns (not security-grade).
 * @param {string} ua
 */
export function classifyUserAgent(ua) {
	const s = String(ua || '').toLowerCase();
	if (!s) return 'unknown';
	if (
		/(bot|crawl|spider|slurp|facebookexternalhit|preview|gpt|claude|anthropic|openai|perplexity|bytespider|semrush|ahrefs)/i.test(
			s,
		)
	) {
		return 'bot_or_agent';
	}
	if (/(curl|wget|httpie|python-requests|go-http|node-fetch|axios)/i.test(s)) {
		return 'script';
	}
	return 'browser';
}

/**
 * Fire-and-forget RudderStack HTTP track (server / edge).
 * Never throws; never logs secrets or write keys.
 *
 * @param {{
 *   event: string,
 *   properties?: Record<string, unknown>,
 *   writeKey?: string | null,
 *   dataPlaneUrl?: string | null,
 *   anonymousId?: string,
 *   fetchImpl?: typeof fetch,
 * }} options
 * @returns {Promise<boolean>} true if a request was attempted
 */
export async function trackDocsEventServer(options) {
	const writeKey = String(options.writeKey || '').trim();
	const dataPlaneUrl = String(options.dataPlaneUrl || '')
		.trim()
		.replace(/\/+$/, '');
	const event = String(options.event || '').trim();
	if (!writeKey || !dataPlaneUrl || !event) return false;

	const fetchImpl = options.fetchImpl || globalThis.fetch;
	if (typeof fetchImpl !== 'function') return false;

	const body = {
		anonymousId: options.anonymousId || 'docs-server',
		event,
		properties: options.properties || {},
		type: 'track',
	};

	try {
		// RudderStack data-plane track API; write key is Basic auth username.
		const token = `${writeKey}:`;
		const auth =
			typeof Buffer !== 'undefined'
				? Buffer.from(token).toString('base64')
				: btoa(token);
		await fetchImpl(`${dataPlaneUrl}/v1/track`, {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
				Authorization: `Basic ${auth}`,
			},
			body: JSON.stringify(body),
		});
		return true;
	} catch {
		return false;
	}
}

/**
 * Env-based server track for Astro/Vercel handlers.
 * Uses PUBLIC_RUDDERSTACK_* (same source as the browser).
 *
 * @param {string} event
 * @param {Record<string, unknown>} properties
 * @param {{ fetchImpl?: typeof fetch, writeKey?: string, dataPlaneUrl?: string }} [overrides]
 */
export function trackDocsEventFromEnv(event, properties, overrides = {}) {
	const writeKey =
		overrides.writeKey ??
		(typeof process !== 'undefined' ? process.env?.PUBLIC_RUDDERSTACK_WRITE_KEY : undefined);
	const dataPlaneUrl =
		overrides.dataPlaneUrl ??
		(typeof process !== 'undefined'
			? process.env?.PUBLIC_RUDDERSTACK_DATA_PLANE_URL
			: undefined);
	// Do not await in request path — caller may void the promise.
	return trackDocsEventServer({
		event,
		properties,
		writeKey,
		dataPlaneUrl,
		fetchImpl: overrides.fetchImpl,
		anonymousId: 'docs-server',
	});
}
