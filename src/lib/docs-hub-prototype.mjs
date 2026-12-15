export const HUB_PROTOTYPE_PREFIX = '/prototypes/docs-hub/';

export const hubVariants = [
	{ id: 'products', label: 'A · Product directory', question: 'Are the product descriptions enough to choose a starting point?' },
	{ id: 'tasks', label: 'B · Task-led routes', question: 'Do explicit tasks make the right starting point clearer?' },
	{ id: 'directory', label: 'C · Browsable directory', question: 'Does a denser directory help you find a specific topic?' },
];

export function hubPrototypesEnabled(dev, previewFlag, deploymentEnv) {
	if (deploymentEnv === 'production') return false;
	return dev === true || previewFlag === '1' || deploymentEnv === 'preview';
}

export function isHubPrototypePath(pathname) {
	return pathname.startsWith(HUB_PROTOTYPE_PREFIX);
}
