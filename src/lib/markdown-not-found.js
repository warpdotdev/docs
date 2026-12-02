const BODY = '# Page not found\n\n'
	+ 'The requested documentation page does not exist or has moved.\n\n'
	+ 'Find a current page in the [documentation index](https://docs.warp.dev/llms.txt) '
	+ 'or return to [Warp docs](https://docs.warp.dev/).\n';

/**
 * Final fallback only: the filesystem, redirects, and SSR routes must all get
 * a chance to resolve the URL before this middleware runs.
 * @param {Request} request
 */
export default function markdownNotFound(request) {
	const acceptsMarkdown = (request.headers.get('accept') ?? '').split(',').some((range) => {
		const [type, ...parameters] = range.trim().toLowerCase().split(';');
		if (type.trim() !== 'text/markdown') return false;
		const quality = parameters.find((parameter) => parameter.trim().startsWith('q='));
		return quality === undefined || Number(quality.trim().slice(2)) > 0;
	});
	if (!['GET', 'HEAD'].includes(request.method) || !acceptsMarkdown) {
		return new Response(null, { headers: { 'x-middleware-next': '1' } });
	}
	return new Response(request.method === 'HEAD' ? null : BODY, {
		status: 404,
		headers: {
			'content-type': 'text/markdown; charset=utf-8',
			'cache-control': 'no-store',
		},
	});
}
