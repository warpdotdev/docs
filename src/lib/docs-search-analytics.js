/**
 * Helpers for docs_search RudderStack events (Pagefind / Starlight UI).
 */

/**
 * Parse a completed Pagefind UI result total from DOM.
 * Prefers the summary message (includes true zero); falls back to result
 * row count only when a message is absent.
 *
 * @param {ParentNode | null | undefined} root
 * @returns {number} Non-negative integer; 0 when no matches after a completed query.
 */
export function parsePagefindResultCount(root) {
	const scope = root && typeof root.querySelector === 'function' ? root : null;
	if (!scope) return 0;

	const messageEl =
		scope.querySelector('.pagefind-ui__message') ||
		scope.querySelector('[data-pagefind-meta]') ||
		scope.querySelector('[class*="pagefind"][class*="message"]');
	const message = (messageEl?.textContent || '').replace(/\s+/g, ' ').trim();

	if (message) {
		if (/no results/i.test(message)) return 0;
		// "N results" / "N result for …" / "Found N results"
		const match = message.match(/\b(\d+)\s+results?\b/i);
		if (match) {
			const n = Number.parseInt(match[1], 10);
			return Number.isFinite(n) && n >= 0 ? n : 0;
		}
	}

	const rows = scope.querySelectorAll(
		'.pagefind-ui__result, [data-pagefind-result], [class*="pagefind-ui__result"]',
	);
	return rows.length;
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
