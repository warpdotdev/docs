/**
 * Keep the original public API URL usable by cross-origin browsers. A native
 * slash redirect runs before the handler's CORS headers and rejects preflight.
 * Rewrite internally instead; the existing handler owns validation and CORS.
 * @param {Request} request
 */
export default function retrieveRouting(request) {
	const url = new URL(request.url);
	if (url.pathname !== '/retrieve' || !['GET', 'HEAD', 'OPTIONS'].includes(request.method)) {
		return new Response(null, { headers: { 'x-middleware-next': '1' } });
	}
	url.pathname = '/retrieve/';
	return new Response(null, {
		headers: { 'x-middleware-rewrite': url.toString() },
	});
}
