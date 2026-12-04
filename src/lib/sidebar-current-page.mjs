const installations = new WeakMap();

/** Reveal the article's current link without scrolling the article or changing unrelated groups. */
export function revealCurrentSidebarPage(doc = document, win = window) {
	const sidebar = doc.getElementById('starlight__sidebar');
	const active = sidebar?.querySelector(
		'.sidebar-content sl-sidebar-state-persist a[aria-current="page"]'
	);
	if (!sidebar || !active) return;

	for (
		let group = active.closest('details');
		group && sidebar.contains(group);
		group = group.parentElement?.closest('details')
	) {
		group.open = true;
	}

	if (
		!win.matchMedia('(min-width: 50em)').matches &&
		!doc.body.hasAttribute('data-mobile-menu-expanded')
	) return;
	if (sidebar.checkVisibility?.({ visibilityProperty: true }) === false) return;

	const bounds = sidebar.getBoundingClientRect();
	const top = Math.max(0, bounds.top);
	const bottom = Math.min(win.innerHeight, bounds.bottom);
	if (bounds.width <= 0 || bottom <= top) return;

	const link = active.getBoundingClientRect();
	if (link.height > 0 && (link.top < top || link.bottom > bottom)) {
		sidebar.scrollTop += link.top + link.height / 2 - (top + bottom) / 2;
	}
}

/** Wait until Starlight has restored saved state, and reveal again when the mobile drawer opens. */
export function installCurrentSidebarPage(doc = document, win = window) {
	if (installations.has(doc)) return installations.get(doc);
	let frame = 0;
	let observer;
	let started = false;

	const schedule = () => {
		if (frame) return;
		frame = win.requestAnimationFrame(() => {
			frame = 0;
			revealCurrentSidebarPage(doc, win);
		});
	};
	const start = () => {
		if (started) return;
		started = true;
		observer = new win.MutationObserver(() => {
			if (doc.body.hasAttribute('data-mobile-menu-expanded')) schedule();
		});
		observer.observe(doc.body, {
			attributes: true,
			attributeFilter: ['data-mobile-menu-expanded'],
		});
		schedule();
	};
	const cleanup = () => {
		doc.removeEventListener('DOMContentLoaded', start);
		win.removeEventListener('pageshow', schedule);
		if (frame) win.cancelAnimationFrame(frame);
		observer?.disconnect();
		installations.delete(doc);
	};
	installations.set(doc, cleanup);
	win.addEventListener('pageshow', schedule);
	if (doc.readyState === 'loading') {
		doc.addEventListener('DOMContentLoaded', start, { once: true });
	} else {
		start();
	}
	return cleanup;
}
