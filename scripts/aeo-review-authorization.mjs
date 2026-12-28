export function latestDocsApprovals(reviews, headSha, allowedReviewers) {
	const allowed = new Set(allowedReviewers.map((login) => login.toLowerCase()));
	const latest = new Map();
	for (const review of [...reviews].sort((a, b) => a.id - b.id)) {
		const login = review.user?.login?.toLowerCase();
		if (!login || !allowed.has(login) || review.user.type !== 'User'
			|| login.endsWith('[bot]') || ['COMMENTED', 'PENDING'].includes(review.state)) continue;
		latest.set(login, review);
	}
	return [...latest.values()].filter((review) => review.state === 'APPROVED' && review.commit_id === headSha);
}

export function reviewOverrides(review) {
	const body = review.body ?? '';
	const ids = body.match(/^AEO experiment override:[ \t]*([A-Za-z0-9, \t-]+)$/m)?.[1]
		.split(',').map((id) => id.trim()).filter(Boolean) ?? [];
	const reason = body.match(/^Reason:[ \t]*(\S[^\r\n]*)$/m)?.[1]?.trim();
	return reason ? new Set(ids) : new Set();
}

export function applyDocsAuthority(failures, { approvals, policyChanged }) {
	const overrides = new Set(approvals.flatMap((review) => [...reviewOverrides(review)]));
	const remaining = failures.filter((failure) => failure.kind !== 'treatment' || !overrides.has(failure.experimentId));
	if (policyChanged && approvals.length === 0) {
		remaining.push({
			kind: 'authorization',
			message: 'AEO registry or guard policy changed. An authorized Docs human must approve the current head, then rerun CI. The trusted base reviewer list is authoritative.',
		});
	}
	return { remaining, overridden: failures.filter((failure) => !remaining.includes(failure)) };
}
