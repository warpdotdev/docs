/**
 * Vercel Web Analytics custom events for docs self-improvement loops.
 *
 * Agents read these via Vercel MCP (`aggregate_events`) — no BigQuery /
 * Metabase required. Payloads must stay redacted: paths, counts, booleans,
 * and coarse classes only. Never send raw search queries, feedback comments,
 * or secrets.
 *
 * Client: `window.va` (from @vercel/analytics/astro).
 * Server: `@vercel/analytics/server` `track` when request session headers exist.
 */

/** @typedef {string | number | boolean | null} VaProp */

export const DOCS_VA_EVENTS = Object.freeze({
	PAGE_FEEDBACK: 'DocsPageFeedback',
	NOT_FOUND: 'Docs404',
	SEARCH: 'DocsSearch',
	AGENT_RETRIEVE: 'DocsAgentRetrieve',
});

/**
 * Normalize a pathname for VA dimensions (no origin, query, or hash).
 * @param {string} path
 * @returns {string}
 */
export function normalizeDocsVaPath(path) {
	let raw = String(path || '').trim();
	if (!raw) return '/';
	try {
		if (/^https?:\/\//i.test(raw)) {
			raw = new URL(raw).pathname || '/';
		}
	} catch {
		/* keep raw */
	}
	const noHash = raw.split('#')[0] || '/';
	const noQuery = noHash.split('?')[0] || '/';
	const withSlash = noQuery.startsWith('/') ? noQuery : `/${noQuery}`;
	return withSlash.slice(0, 200) || '/';
}

/**
 * @param {Record<string, VaProp | undefined>} data
 * @returns {Record<string, VaProp>}
 */
const DENIED_VA_KEYS = new Set([
	'query',
	'comment',
	'broken_url',
	'brokenurl',
	'page_url',
	'pageurl',
	'referrer',
	'referer',
	'user_agent',
	'useragent',
	'cookie',
	'authorization',
	'url',
]);

function isDeniedVaKey(key) {
	const raw = String(key || '');
	const k = raw.toLowerCase().replace(/[^a-z0-9]/g, '');
	if (DENIED_VA_KEYS.has(k)) return true;
	// Allow length/count metrics that merely contain the substring "query".
	// Safe metric flags (must not treat as free-text comment/query fields).
	if (
		k === 'querylength' ||
		k === 'resultcount' ||
		k === 'zeroresults' ||
		k === 'hascomment' ||
		k === 'pagepath' ||
		k === 'statusclass' ||
		k === 'uaclass'
	) {
		return false;
	}
	// Catch aliases like searchQuery, userComment, rawQueryText, Cookie.
	if (/(query|comment|cookie|useragent|authorization|referrer|referer)/i.test(raw)) {
		return true;
	}
	return false;
}

export function sanitizeDocsVaData(data) {
	/** @type {Record<string, VaProp>} */
	const out = {};
	for (const [key, value] of Object.entries(data || {})) {
		if (value === undefined) continue;
		if (isDeniedVaKey(key)) continue;
		if (typeof value === 'string') {
			out[key] = value.slice(0, 200);
		} else if (typeof value === 'number') {
			out[key] = Number.isFinite(value) ? value : null;
		} else if (typeof value === 'boolean' || value === null) {
			out[key] = value;
		}
	}
	return out;
}

/**
 * @param {{ pagePath: string, vote: string, hasComment: boolean }} input
 */
export function buildDocsVaFeedbackData(input) {
	const vote = input.vote === 'down' ? 'down' : 'up';
	return sanitizeDocsVaData({
		pagePath: normalizeDocsVaPath(input.pagePath),
		vote,
		hasComment: input.hasComment ? 'true' : 'false',
	});
}

/**
 * @param {{ path: string }} input
 */
export function buildDocsVa404Data(input) {
	return sanitizeDocsVaData({
		path: normalizeDocsVaPath(input.path),
	});
}

/**
 * Search — never includes query text.
 * @param {{ resultCount: number, queryLength: number, pagePath?: string }} input
 */
export function buildDocsVaSearchData(input) {
	const resultCount = Math.max(0, Math.floor(Number(input.resultCount) || 0));
	const queryLength = Math.max(0, Math.floor(Number(input.queryLength) || 0));
	return sanitizeDocsVaData({
		resultCount,
		queryLength,
		zeroResults: resultCount === 0 ? 'true' : 'false',
		pagePath: normalizeDocsVaPath(input.pagePath || ''),
	});
}

/**
 * Agent retrieve — never includes query text.
 * @param {{ ok: boolean, status: number, userAgentClass: string }} input
 */
export function buildDocsVaAgentRetrieveData(input) {
	const status = Math.max(0, Math.floor(Number(input.status) || 0));
	const statusClass =
		status >= 500 ? '5xx' : status >= 400 ? '4xx' : status >= 200 ? '2xx' : 'other';
	const ua = String(input.userAgentClass || 'unknown').slice(0, 40);
	return sanitizeDocsVaData({
		ok: input.ok ? 'true' : 'false',
		statusClass,
		uaClass: ua,
	});
}

/**
 * Browser-side custom event (no-op when VA is absent).
 * @param {string} name
 * @param {Record<string, VaProp | undefined>} data
 * @returns {boolean}
 */
export function trackDocsVaClient(name, data) {
	if (typeof window === 'undefined') return false;
	const va = window.va;
	if (typeof va !== 'function') return false;
	const eventName = String(name || '').trim();
	if (!eventName) return false;
	try {
		va('event', { name: eventName, data: sanitizeDocsVaData(data) });
		return true;
	} catch {
		return false;
	}
}

/**
 * Server-side VA track is intentionally **not** used from docs handlers.
 *
 * `@vercel/analytics/server` attaches request URL / referer / cookie /
 * user-agent when given a Request. `/retrieve?q=…` would leak raw query
 * text into the analytics origin field. Prefer client `trackDocsVaClient`
 * with redacted builders only.
 *
 * @returns {Promise<false>}
 */
export async function trackDocsVaServer() {
	return false;
}
