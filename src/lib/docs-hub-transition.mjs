import { HUB_PROTOTYPE_PREFIX, hubPrototypesEnabled, hubVisualTreatments, isHubPrototypePath, isProductDirectoryPath } from './docs-hub-prototype.mjs';

export const HUB_TREATMENT_STORAGE_KEY = 'docs-hub-treatment';
const installedDocuments = new WeakSet();

export function hubTransitionEnabled(dev, flag, deploymentEnv, pathname) {
	return hubPrototypesEnabled(dev, flag, deploymentEnv)
		&& (!isHubPrototypePath(pathname) || isProductDirectoryPath(pathname));
}

export function hubTreatmentForPath(pathname) {
	if (!isProductDirectoryPath(pathname)) return undefined;
	return pathname.slice(HUB_PROTOTYPE_PREFIX.length).replace(/\/$/, '');
}

export function hubHomePath(treatment) {
	const variant = hubVisualTreatments.some((item) => item.variant === treatment) ? treatment : 'products';
	return `${HUB_PROTOTYPE_PREFIX}${variant}/`;
}

export function syncHubHomeLinks(document, view) {
	let treatment = hubTreatmentForPath(view.location.pathname);
	try {
		if (treatment) view.sessionStorage.setItem(HUB_TREATMENT_STORAGE_KEY, treatment);
		else treatment = view.sessionStorage.getItem(HUB_TREATMENT_STORAGE_KEY);
	} catch {
		// Storage is optional; direct links still have an allowlisted fallback.
	}
	const href = hubHomePath(treatment);
	document.querySelectorAll('[data-hub-home]').forEach((link) => link.setAttribute('href', href));
	return href;
}

export function installHubHomeLinks(document, view) {
	if (!document.querySelector('[data-hub-home]') || installedDocuments.has(document)) return;
	installedDocuments.add(document);
	const sync = () => syncHubHomeLinks(document, view);
	sync();
	view.addEventListener('pageshow', sync);
}
