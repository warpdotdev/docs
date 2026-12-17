/** Keep old billing links useful after their sections move to shared Support owners. */
export function installBillingNavigation(config, doc = document, win = window) {
	const reveal = () => {
		let fragment;
		try {
			fragment = decodeURIComponent(win.location.hash.slice(1));
		} catch {
			return;
		}
		const destination = Object.hasOwn(config.anchors, fragment) ? config.anchors[fragment] : config.defaultHref;
		if (destination) {
			const target = new URL(destination, win.location.href);
			if (target.origin === win.location.origin && target.href !== win.location.href) {
				win.location.replace(target.href);
				return;
			}
		}
		const target = fragment && doc.getElementById(fragment);
		if (!target) return;
		const panel = target.closest('[role="tabpanel"]');
		if (panel) {
			const group = panel.closest('starlight-tabs');
			const index = [...group.querySelectorAll(':scope > [role="tabpanel"]')].indexOf(panel);
			const tab = group.querySelectorAll('[role="tab"]')[index];
			if (typeof group.switchTab !== 'function') return;
			group.switchTab(tab, index, false);
			if (group.dataset.syncKey) {
				for (const peer of doc.querySelectorAll('starlight-tabs')) {
					if (peer === group || peer.dataset.syncKey !== group.dataset.syncKey) continue;
					const tabs = [...peer.querySelectorAll('[role="tab"]')];
					const match = tabs.findIndex(item => item.textContent.trim() === tab.textContent.trim());
					if (match >= 0 && typeof peer.switchTab === 'function') {
						peer.switchTab(tabs[match], match, false);
					}
				}
			}
		}
		for (let details = target.closest('details'); details; details = details.parentElement?.closest('details')) {
			details.open = true;
		}
		win.requestAnimationFrame(() => target.scrollIntoView());
	};
	win.addEventListener('hashchange', reveal);
	if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', reveal, { once: true });
	else reveal();
	if (doc.querySelector('starlight-tabs')) win.customElements.whenDefined('starlight-tabs').then(reveal);
}
