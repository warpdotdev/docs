import { hubPrototypesEnabled, isProductDirectoryPath } from './docs-hub-prototype.mjs';

export function hubTransitionEnabled(dev, flag, deploymentEnv, pathname) {
	return hubPrototypesEnabled(dev, flag, deploymentEnv) && isProductDirectoryPath(pathname);
}
