import { DOCS_ANALYTICS_EVENTS } from './docs-site-analytics.js';
import {
	DOCS_VA_EVENTS,
	buildDocsVaSearchData,
	trackDocsVaClient,
} from './docs-vercel-analytics.js';

const DEBOUNCE_MS = 800;
const MAX_WAIT_MS = 15000;
const MIN_QUERY_LEN = 2;
const SEARCH_INPUT_SELECTOR =
	'input.pagefind-ui__search-input, dialog input[type="search"], [data-pagefind-root] input[type="search"], input[aria-label*="Search" i]';

function normalizeSearchTerm(value) {
	return String(value || '')
		.replace(/\s+/g, ' ')
		.trim()
		.replace(/\.+$/, '')
		.trim()
		.replace(/^["'“”‘’]+|["'“”‘’]+$/g, '')
		.trim()
		.toLowerCase();
}

function readPagefindSummaryText(scope) {
	const messageEl =
		scope.querySelector('.pagefind-ui__message') ||
		scope.querySelector('[data-pagefind-meta]') ||
		scope.querySelector('[class*="pagefind"][class*="message"]');
	return (messageEl?.textContent || '').replace(/\s+/g, ' ').trim();
}

/**
 * Parse a Pagefind UI summary message into a structured completion state.
 * @param {string} message
 * @returns {{ status: 'loading' } | { status: 'complete', count: number, term: string | null } | { status: 'unknown' }}
 */
function parsePagefindSummaryMessage(message) {
	if (!message) return { status: 'unknown' };
	if (/^(?:searching|loading)\b/i.test(message)) {
		return { status: 'loading' };
	}

	// Prefer leading counts so query text like "no results" cannot zero out
	// a real total (e.g. "12 results for no results").
	const countMatch = message.match(/^(?:found\s+)?([\d,]+)\s+results?\b(?:\s+for\s+(.+))?$/i);
	if (countMatch) {
		const n = Number.parseInt(countMatch[1].replace(/,/g, ''), 10);
		return {
			status: 'complete',
			count: Number.isFinite(n) && n >= 0 ? n : 0,
			term: countMatch[2] ? countMatch[2].trim() : null,
		};
	}

	// Strip alternate-search / suggestion suffixes before checking the leading zero-results clause.
	const zeroClause = message.replace(/\.\s+(?:showing results|try one of)\b.*$/i, '');
	const zeroMatch = zeroClause.match(/^no results\b(?:\s+for\s+(.+))?$/i);
	if (zeroMatch) {
		return {
			status: 'complete',
			count: 0,
			term: zeroMatch[1] ? zeroMatch[1].trim() : null,
		};
	}

	return { status: 'unknown' };
}

/**
 * Parse a completed Pagefind UI result total from DOM.
 * Prefers the summary message (includes true zero); falls back to result
 * row count only when a summary message is absent.
 *
 * @param {ParentNode | null | undefined} root
 * @returns {number} Non-negative integer; 0 when no matches after a completed query.
 */
export function parsePagefindResultCount(root) {
	const scope = root && typeof root.querySelector === 'function' ? root : null;
	if (!scope) return 0;

	const message = readPagefindSummaryText(scope);
	if (message) {
		const parsed = parsePagefindSummaryMessage(message);
		if (parsed.status === 'complete') return parsed.count;
		if (parsed.status === 'loading') return 0;
	}

	// Top-level result rows only — never child title/excerpt classes that
	// contain the substring pagefind-ui__result.
	const rows = scope.querySelectorAll('.pagefind-ui__result, [data-pagefind-result]');
	return rows.length;
}

/**
 * Read a completed Pagefind result count for `query`, or `null` while Pagefind
 * is still loading or still showing results for a different query.
 *
 * @param {ParentNode | null | undefined} root
 * @param {string} query
 * @param {{ previousSummary?: string }} [state]
 * @returns {number | null}
 */
export function readPagefindCompletion(root, query, state = {}) {
	const scope = root && typeof root.querySelector === 'function' ? root : null;
	if (!scope) return null;

	const message = readPagefindSummaryText(scope);
	if (!message) return null;

	const parsed = parsePagefindSummaryMessage(message);
	if (parsed.status !== 'complete') return null;

	if (parsed.term !== null) {
		if (normalizeSearchTerm(parsed.term) !== normalizeSearchTerm(query)) {
			return null;
		}
		return parsed.count;
	}

	// When the summary omits "for <query>", require that it changed since the
	// user entered the new query so a prior query's count is not reused.
	if (state.previousSummary && message === state.previousSummary) {
		return null;
	}
	return parsed.count;
}

/**
 * Build docs_search properties. Always uses a numeric result_count (including 0).
 * @param {{ query: string, result_count: number, page_path?: string, source?: string }} input
 */
export function buildDocsSearchProperties(input) {
	const query = String(input.query || '')
		.trim()
		.slice(0, 200);
	const rawCount = Number(input.result_count);
	const result_count =
		Number.isFinite(rawCount) && rawCount >= 0 ? Math.floor(rawCount) : 0;
	return {
		query,
		query_length: query.length,
		result_count,
		source: input.source || 'pagefind',
		page_path: typeof input.page_path === 'string' ? input.page_path : '',
	};
}

/**
 * Attach Pagefind search tracking to search inputs in the document.
 * Waits for Pagefind to finish rendering results for the current query before
 * emitting `docs_search`, and cancels any pending wait when the query changes.
 *
 * @returns {() => void} Cleanup function that disconnects observers and timers.
 */
export function installDocsSearchTracking() {
	if (typeof document === 'undefined' || typeof window === 'undefined') {
		return () => {};
	}

	let lastSentKey = '';
	let debounceTimer = null;
	let maxWaitTimer = null;
	let pendingObserver = null;
	let searchSeq = 0;
	let disposed = false;

	function cancelPending() {
		searchSeq += 1;
		if (debounceTimer !== null) {
			clearTimeout(debounceTimer);
			debounceTimer = null;
		}
		if (maxWaitTimer !== null) {
			clearTimeout(maxWaitTimer);
			maxWaitTimer = null;
		}
		if (pendingObserver) {
			pendingObserver.disconnect();
			pendingObserver = null;
		}
	}

	function resolveSearchScope(input) {
		if (input && typeof input.closest === 'function') {
			return (
				input.closest('.pagefind-ui, dialog, [data-pagefind-root]') ||
				document
			);
		}
		return document;
	}

	function emitSearch(query, resultCount) {
		const props = buildDocsSearchProperties({
			query,
			result_count: resultCount,
			page_path: window.location?.pathname || '',
		});
		const key = `${props.query}\0${props.result_count}`;
		if (key === lastSentKey) return;
		lastSentKey = key;

		if (
			window.rudderanalytics &&
			typeof window.rudderanalytics.track === 'function'
		) {
			window.rudderanalytics.track(DOCS_ANALYTICS_EVENTS.SEARCH, props);
		}

		// Vercel VA for agent loops — no query text.
		trackDocsVaClient(
			DOCS_VA_EVENTS.SEARCH,
			buildDocsVaSearchData({
				resultCount: props.result_count,
				queryLength: props.query_length,
				pagePath: props.page_path,
			}),
		);
	}

	function waitForCompletion(input, query, seq, previousSummary) {
		const scope = resolveSearchScope(input);

		const tryEmit = () => {
			if (disposed || seq !== searchSeq) return true;
			const currentQuery = String(input?.value || '').trim();
			if (currentQuery !== query) return true;

			const count = readPagefindCompletion(scope, query, { previousSummary });
			if (count === null) return false;

			if (maxWaitTimer !== null) {
				clearTimeout(maxWaitTimer);
				maxWaitTimer = null;
			}
			if (pendingObserver) {
				pendingObserver.disconnect();
				pendingObserver = null;
			}
			emitSearch(query, count);
			return true;
		};

		if (tryEmit()) return;

		if (typeof MutationObserver === 'function') {
			const target = scope === document ? document.documentElement : scope;
			if (target) {
				pendingObserver = new MutationObserver(() => {
					tryEmit();
				});
				try {
					pendingObserver.observe(target, {
						childList: true,
						subtree: true,
						characterData: true,
					});
				} catch {
					pendingObserver = null;
				}
			}
		}

		maxWaitTimer = setTimeout(() => {
			if (seq !== searchSeq) return;
			maxWaitTimer = null;
			if (pendingObserver) {
				pendingObserver.disconnect();
				pendingObserver = null;
			}
		}, MAX_WAIT_MS);
	}

	function onQueryChange(input) {
		cancelPending();
		const q = String(input?.value || '').trim();
		if (q.length < MIN_QUERY_LEN) return;

		const seq = searchSeq;
		const scope = resolveSearchScope(input);
		const previousSummary = readPagefindSummaryText(scope);

		debounceTimer = setTimeout(() => {
			debounceTimer = null;
			if (seq !== searchSeq) return;
			waitForCompletion(input, q, seq, previousSummary);
		}, DEBOUNCE_MS);
	}

	function bindInput(input) {
		if (!input || input.dataset?.docsSearchTracked === '1') return;
		if (input.dataset) input.dataset.docsSearchTracked = '1';
		input.addEventListener('input', () => {
			onQueryChange(input);
		});
		input.addEventListener('change', () => {
			onQueryChange(input);
		});
	}

	function scan() {
		const nodes = document.querySelectorAll(SEARCH_INPUT_SELECTOR);
		for (let i = 0; i < nodes.length; i++) bindInput(nodes[i]);
	}

	scan();
	let rootObserver = null;
	if (typeof MutationObserver === 'function' && document.documentElement) {
		try {
			rootObserver = new MutationObserver(() => {
				if (disposed) return;
				scan();
			});
			rootObserver.observe(document.documentElement, {
				childList: true,
				subtree: true,
			});
		} catch {
			rootObserver = null;
		}
	}

	return () => {
		disposed = true;
		cancelPending();
		if (rootObserver) {
			rootObserver.disconnect();
			rootObserver = null;
		}
	};
}
