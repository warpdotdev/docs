const BODY = '# Page not found\n\n'
	+ 'The requested documentation page does not exist or has moved.\n\n'
	+ 'Find a current page in the [documentation index](https://docs.warp.dev/llms.txt) '
	+ 'or return to [Warp docs](https://docs.warp.dev/).\n';

function qualityFor(accept, mediaType, allowWildcards = false) {
	let specificity = -1;
	let quality = 0;
	for (const range of accept.toLowerCase().split(',')) {
		const [type, ...parameters] = range.split(';').map((part) => part.trim());
		const match = type === mediaType ? 2
			: allowWildcards && type === 'text/*' ? 1
			: allowWildcards && type === '*/*' ? 0 : -1;
		if (match === -1 || match < specificity) continue;
		const parameter = parameters.find((part) => /^q\s*=/.test(part));
		const value = parameter === undefined ? 1 : Number(parameter.split('=')[1]?.trim());
		const weight = Number.isFinite(value) && value >= 0 && value <= 1 ? value : 0;
		// An explicit exclusion overrides a broader wildcard's quality.
		quality = match > specificity ? weight : Math.max(quality, weight);
		specificity = match;
	}
	return quality;
}

/**
 * Final fallback only: the filesystem, redirects, and SSR routes must all get
 * a chance to resolve the URL before this middleware runs.
 * @param {Request} request
 */
export default function markdownNotFound(request) {
	if (!['GET', 'HEAD'].includes(request.method)) {
		return new Response(null, { headers: { 'x-middleware-next': '1' } });
	}
	const accept = request.headers.get('accept') ?? '';
	const markdownQuality = qualityFor(accept, 'text/markdown');
	const htmlQuality = qualityFor(accept, 'text/html', true);
	if (markdownQuality <= htmlQuality) {
		return new Response(null, { headers: { 'x-middleware-next': '1', vary: 'Accept' } });
	}
	return new Response(request.method === 'HEAD' ? null : BODY, {
		status: 404,
		headers: {
			'content-type': 'text/markdown; charset=utf-8',
			'cache-control': 'no-store',
			vary: 'Accept',
		},
	});
}
