import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseHTML } from 'linkedom';

const repo = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const output = resolve(repo, process.argv[2] ?? '.vercel/output/static');

function documentAt(route) {
	return parseHTML(readFileSync(join(output, route, 'index.html'), 'utf8')).document;
}

const entries = ['factories', 'quickstart', 'agents', 'platform/overview', 'changelog/2026',
	'support-and-community', 'enterprise', 'guides'];
const topicLinks = entries.map((route) => route ? `/${route}/` : '/');
let groups = 0;
const listedRoutes = new Map();
const billingRoute = 'support-and-community/plans-and-billing/usage-and-billing';
for (const route of entries) {
	const document = documentAt(route);
	const sidebar = document.querySelector('.sidebar-pane');
	assert.ok(sidebar, `missing sidebar: /${route}`);
	const topic = document.querySelector('.warp-topic-nav a[aria-current="page"]')?.getAttribute('href');
	assert.equal(topic, route ? `/${route}/` : '/', `wrong active tab: /${route}`);
	assert.equal(sidebar.querySelector('.starlight-sidebar-topics-current')?.getAttribute('href'), topic,
		`wrong mobile topic: /${route}`);
	for (const menu of ['.warp-topic-nav', '.starlight-sidebar-topics']) {
		const links = [...document.querySelectorAll(`${menu} a[href]`)];
		assert.deepEqual(links.map((a) => a.getAttribute('href')), topicLinks, `wrong ${menu} order: /${route}`);
		assert.deepEqual(links.slice(0, 4).map((a) => a.textContent.trim()),
			['Factories', 'Terminal', 'Agents', 'Automation Platform']);
	}
	assert.equal(sidebar.querySelectorAll('sl-sidebar-state-persist a[href="/"]').length, 0,
		`standalone homepage must not appear in topic sidebars: /${route}`);
	for (const link of sidebar.querySelectorAll('sl-sidebar-state-persist a[href]')) {
		const href = link.getAttribute('href');
		if (!href.startsWith('/') || href.startsWith('//')) continue;
		const path = href.split(/[?#]/)[0].replace(/^\/|\/$/g, '');
		// The Scalar API reference has its own shell, not a Starlight sidebar.
		if (path === 'api') continue;
		if (!listedRoutes.has(path)) {
			listedRoutes.set(path, path.startsWith('support-and-community/plans-and-billing/') ? '/support-and-community/' : topic);
		}
	}
	for (const group of sidebar.querySelectorAll('details')) {
		const nested = Boolean(group.parentElement.closest('details'));
		const active = Boolean(group.querySelector('a[aria-current="page"]'));
		assert.equal(group.hasAttribute('open'), !nested || active,
			`wrong expansion state on /${route}: ${group.querySelector('summary')?.textContent.trim()}`);
		groups++;
	}
}

for (const [route, topic] of listedRoutes) {
	const document = documentAt(route);
	const sidebar = document.querySelector('.sidebar-pane');
	assert.equal(document.querySelector('.warp-topic-nav a[aria-current="page"]')?.getAttribute('href'),
		topic, `wrong owning topic: /${route}`);
	const active = sidebar?.querySelector('a[aria-current="page"]');
	assert.ok(active, `listed page missing current sidebar link: /${route}`);
	assert.equal(active.getAttribute('href').replace(/^\/|\/$/g, ''), route,
		`wrong highlighted page: /${route}`);
	for (let group = active.closest('details'); group; group = group.parentElement.closest('details')) {
		assert.ok(group.hasAttribute('open'), `active ancestor closed: /${route}`);
	}
}

const factories = documentAt('factories');
const homeDoc = documentAt('');
assert.equal(homeDoc.querySelector('.sidebar-pane'), null, 'homepage must not render a sidebar');
assert.equal(homeDoc.querySelector('.warp-topic-nav a[aria-current="page"]'), null, 'homepage must not highlight a product tab');
assert.equal(homeDoc.querySelector('a.site-title')?.getAttribute('href'), '/', 'Warp logo must link to docs homepage');
{
	const links = [...factories.querySelectorAll('sl-sidebar-state-persist a[href]')];
	assert.deepEqual(links.slice(0, 2).map((link) => [link.textContent.trim(), link.getAttribute('href')]),
		[['Warp Factories', '/factories/'], ['How factories work', '/factories/how-factories-work/']]);
}
assert.equal(documentAt('quickstart').querySelector('sl-sidebar-state-persist a[href]')?.getAttribute('href'),
	'/quickstart/', 'Terminal must start with its quickstart');
for (const route of ['quickstart', 'agents', 'factories', 'platform/overview']) {
	const links = documentAt(route).querySelectorAll(
		`.sidebar-pane a[href^="/${billingRoute}/"]`);
	assert.equal(links.length, 0, `unexpected shared overview shortcut: /${route}`);
}
for (const route of ['agents/inference/model-choice', 'agents/cli/models-and-usage',
	'support-and-community/plans-and-billing/factory-billing', 'factories/infrastructure',
	'platform', 'platform/access-and-identity']) {
	assert.ok([...documentAt(route).querySelectorAll('main a[href]')].some((link) => {
		const url = new URL(link.getAttribute('href'), `https://docs.warp.dev/${route}/`);
		return url.origin === 'https://docs.warp.dev' && url.pathname === `/${billingRoute}/`;
	}), `missing contextual billing handoff: /${route}`);
}
assert.ok(documentAt('platform/overview').querySelector(
	'.sidebar-pane a[href="/platform/access-and-identity/"]'),
	'standalone access and identity must retain its existing entry point');
const billing = documentAt(billingRoute);
assert.equal(billing.querySelector('h1')?.id, '_top',
	'billing must retain its page-title anchor');
assert.equal(billing.querySelector('.warp-topic-nav a[aria-current="page"]')?.getAttribute('href'),
	'/support-and-community/', 'shared billing must keep Support ownership');
assert.equal(billing.querySelector(`.sidebar-pane a[href="/${billingRoute}/"]`)?.getAttribute('aria-current'),
	'page', 'shared billing must highlight its canonical Support entry');
const billingHeadings = [...billing.querySelectorAll('main h2')].map((heading) => heading.id);
assert.deepEqual(billingHeadings.slice(0, 2), ['what-youre-charged-for', 'example-cloud-run'],
	'charge summary and worked example must precede account administration');
for (const fragment of [
	'what-are-warp-credits', 'dollar-usage-and-credits', 'tracking-your-credit-usage',
	'tracking-usage', 'who-can-see-team-usage', 'charges-and-estimates',
	'credit-limits-and-billing', 'included-and-purchased-usage',
	'warp-terminal-and-local-agents', 'warp-terminal', 'warp-agent-plans', 'warp-factories',
	'purchased-balances-and-contract-pools', 'other-features-that-use-credits',
	'other-metered-features', 'how-are-warp-credits-calculated', '1-the-llm-model-used',
	'2-tool-calls-triggered-by-the-agent', '3-task-complexity-and-number-of-steps',
	'4-amount-of-context-passed-to-the-model', '5-prompt-caching-hits-and-misses',
	'how-usage-is-calculated', 'compute-credits', 'eligible-for-compute-credits',
	'not-eligible-for-compute-credits', 'compute-usage', 'hosted-compute-rates',
	'hosted-compute-pricing-and-examples', 'linux-and-windows', 'macos', 'compute-metering',
	'platform-credits', 'eligible-for-platform-credits', 'not-eligible-for-platform-credits',
	'platform-usage', 'example-cloud-run', 'cloud-agent-runs-on-team-plans', 'related-pages',
]) {
	assert.ok(billing.getElementById(fragment), `lost published billing fragment: ${fragment}`);
}
const chargeTable = billing.querySelector('main table');
for (const fragment of ['#how-usage-is-calculated', '#hosted-compute-rates', '#compute-metering']) {
	assert.ok(chargeTable.querySelector(`a[href="${fragment}"]`), `missing charge detail: ${fragment}`);
}
assert.ok(chargeTable.querySelector(
	'a[href="#platform-usage"]'), 'missing consolidated platform detail');
assert.equal(factories.querySelector('.sidebar-pane a[href="/support-and-community/plans-and-billing/factory-billing/"]')
	?.textContent.trim(), 'Plans and billing', 'factory account management must remain discoverable');
assert.ok(documentAt('enterprise').querySelector('.sidebar-pane a[href="/support-and-community/plans-and-billing/enterprise-billing/"]'),
	'Enterprise billing must open the dedicated guide without a fragment');
const supportBilling = [...documentAt('support-and-community').querySelectorAll('.sidebar-pane details')]
	.find(group => group.querySelector(':scope > summary')?.textContent.trim() === 'Plans & billing');
assert.deepEqual([...supportBilling.querySelectorAll('a[href]')].map(link => link.getAttribute('href')), [
	'/support-and-community/plans-and-billing/',
	'/support-and-community/plans-and-billing/usage-and-billing/',
	'/support-and-community/plans-and-billing/factory-billing/',
	'/support-and-community/plans-and-billing/enterprise-billing/',
	'/support-and-community/plans-and-billing/plans-and-funding/',
	'/support-and-community/plans-and-billing/purchasing-usage/',
	'/support-and-community/plans-and-billing/managing-billing/',
	'/support-and-community/plans-and-billing/pricing-faqs/',
], 'Support must expose the overview, dedicated guides, shared tasks, and FAQ');
const usageGroup = [...supportBilling.querySelectorAll('details')]
	.find(group => group.querySelector(':scope > summary')?.textContent.trim() === 'Usage and billing');
assert.ok(usageGroup, 'missing nested Usage and billing group');
assert.deepEqual([...usageGroup.querySelectorAll('a[href]')].map(link => link.textContent.trim()),
	['Overview', 'Factory billing', 'Enterprise billing']);
for (const slug of ['usage-and-billing', 'factory-billing', 'enterprise-billing']) {
	const page = documentAt(`support-and-community/plans-and-billing/${slug}`);
	const active = page.querySelector('.sidebar-pane a[aria-current="page"]');
	assert.equal(active.closest('details').querySelector(':scope > summary').textContent.trim(), 'Usage and billing');
	assert.ok(active.closest('details').hasAttribute('open'), `active billing group collapsed: ${slug}`);
}
function groupNamed(document, label) {
	return [...document.querySelectorAll('.sidebar-pane details')]
		.find((group) => group.querySelector(':scope > summary')?.textContent.trim() === label);
}
const configurationGroup = groupNamed(factories, 'Factory configuration');
assert.equal(factories.querySelector('.sidebar-pane a[href="/factories/factory-dashboard/"]')
	?.textContent.trim(), 'Metrics', 'metrics navigation must match the desktop web app');
for (const route of ['factories/factory-dashboard', 'factories/measure-and-improve']) {
	assert.ok(documentAt(route).getElementById('read-metrics-on-the-dashboard-page'),
		`lost published dashboard fragment: ${route}`);
	assert.ok(documentAt(route).getElementById('read-metrics-on-the-metrics-page'),
		`missing Metrics heading fragment: ${route}`);
}
const infrastructureGroup = groupNamed(factories, 'Infrastructure');
const hostingGroup = groupNamed(factories, 'Hosting');
assert.ok(infrastructureGroup?.hasAttribute('open'), 'Infrastructure must be expanded on entry');
assert.equal(infrastructureGroup.parentElement.closest('details'), null, 'Infrastructure must be first-level');
assert.ok(!hostingGroup.hasAttribute('open'), 'Hosting must be collapsed on entry');
assert.equal(hostingGroup.parentElement.closest('details'), infrastructureGroup);
for (const route of ['infrastructure', 'security', 'zero-data-retention']) {
	const links = factories.querySelectorAll(`.sidebar-pane sl-sidebar-state-persist a[href="/factories/${route}/"]`);
	assert.equal(links.length, 1, `duplicate infrastructure entry: ${route}`);
	assert.equal(links[0].closest('details'), infrastructureGroup, `security discovery hidden: ${route}`);
}
for (const route of ['warp-hosting', 'runners', 'self-hosting/security-and-networking']) {
	const links = factories.querySelectorAll(`.sidebar-pane sl-sidebar-state-persist a[href="/factories/${route}/"]`);
	assert.equal(links.length, 1, `duplicate hosting entry: ${route}`);
	assert.equal(links[0].closest('details'), hostingGroup, `wrong hosting owner: ${route}`);
}
assert.equal(groupNamed(factories, 'Environments').parentElement.closest('details'), hostingGroup);
assert.equal(groupNamed(factories, 'Managed self-hosting').parentElement.closest('details'), hostingGroup);
assert.equal(groupNamed(factories, 'Secrets').parentElement.closest('details'), infrastructureGroup);
assert.equal(factories.querySelector('.sidebar-pane a[href="/factories/mcp/"]').closest('details'),
	configurationGroup, 'MCP belongs with factory configuration');
const definitionGroup = groupNamed(factories, 'Definition as code');
assert.ok(definitionGroup, 'missing Definition as code group');
assert.ok(!definitionGroup.hasAttribute('open'), 'Definition as code must default to collapsed');
assert.equal(definitionGroup.parentElement.closest('details'), configurationGroup);
assert.equal(definitionGroup.querySelector('a[href]')?.getAttribute('href'), '/factories/factory-as-code/');
assert.equal(factories.querySelector('.sidebar-pane a[href="/factories/link-existing-definition/"]')
	.closest('details'), definitionGroup, 'existing-definition setup belongs under Definition as code');
for (const route of ['factories/factory-as-code', 'factories/link-existing-definition']) {
	assert.ok(groupNamed(documentAt(route), 'Definition as code').hasAttribute('open'),
		`active definition ancestor closed: ${route}`);
}
const managedGroup = groupNamed(factories, 'Managed self-hosting');
assert.equal(managedGroup.closest('li').nextElementSibling?.querySelector(':scope > a')?.getAttribute('href'),
	'/factories/self-hosting/security-and-networking/', 'Security and networking must follow Managed self-hosting');
const sectionLabels = [...factories.querySelectorAll('.sidebar-pane sl-sidebar-state-persist > ul > li > details > summary')]
	.map((summary) => summary.textContent.trim());
assert.ok(sectionLabels.indexOf('Integrations') >= 0);
assert.ok(sectionLabels.indexOf('Integrations') < sectionLabels.indexOf('Measure & improve'),
	'Integrations must precede Measure & improve');
const integrationsGroup = groupNamed(factories, 'Integrations');
const forgesGroup = groupNamed(factories, 'Code forges');
assert.equal(integrationsGroup.parentElement.closest('details'), null, 'Integrations must be first-level');
assert.ok(integrationsGroup.hasAttribute('open'), 'Integrations must be expanded on entry');
assert.equal(forgesGroup.parentElement.closest('details'), integrationsGroup, 'Code forges belongs under Integrations');
assert.ok(!forgesGroup.hasAttribute('open'), 'Code forges must default to collapsed');
assert.ok(!sectionLabels.includes('Code forges'), 'Code forges must not remain first-level');
const integrationGroups = [...factories.querySelectorAll('.sidebar-pane details')]
	.filter((group) => group.querySelector(':scope > summary')?.textContent.trim() === 'Integrations');
assert.equal(integrationGroups.length, 1, 'duplicate Integrations group');
assert.equal(integrationsGroup.querySelector('a[href="/factories/integrations/permissions/"]')
	?.textContent.trim(), 'Integration permissions', 'wrong integration permissions label');
const forgeRoutes = [
	'factories/integrations/github', 'factories/integrations/gitlab',
	'factories/integrations/azure-devops', 'factories/code-forges/other-code-forges',
];
const directIntegrationRoutes = [
	'factories/connect-your-factory', 'factories/integrations/permissions',
	'factories/integrations/slack', 'factories/integrations/teams',
	'factories/integrations/linear', 'factories/integrations/jira',
];
assert.deepEqual([...forgesGroup.querySelectorAll('a[href]')].map((link) => link.getAttribute('href')),
	forgeRoutes.map((route) => `/${route}/`), 'wrong code-forge order or contents');
assert.deepEqual([...integrationsGroup.querySelectorAll(':scope > ul > li')].map((item) =>
	item.querySelector(':scope > a')?.getAttribute('href') ??
	item.querySelector(':scope > details > summary')?.textContent.trim()),
	[
		'/factories/connect-your-factory/', '/factories/integrations/permissions/', 'Code forges',
		'/factories/integrations/slack/', '/factories/integrations/teams/',
		'/factories/integrations/linear/', '/factories/integrations/jira/',
	], 'wrong Integrations order or nesting');
for (const route of [...forgeRoutes, ...directIntegrationRoutes]) {
	const links = factories.querySelectorAll(`.sidebar-pane sl-sidebar-state-persist a[href="/${route}/"]`);
	assert.equal(links.length, 1, `duplicate or missing integration: ${route}`);
	assert.equal(links[0].closest('details'), forgeRoutes.includes(route) ? forgesGroup : integrationsGroup,
		`wrong integration owner: ${route}`);
}
for (const route of forgeRoutes) {
	const document = documentAt(route);
	const activeIntegrations = groupNamed(document, 'Integrations');
	const activeForges = groupNamed(document, 'Code forges');
	assert.equal(document.querySelector('.warp-topic-nav a[aria-current="page"]')?.getAttribute('href'),
		'/factories/', `forge left Factories topic: ${route}`);
	assert.ok(activeIntegrations.hasAttribute('open'), `active Integrations ancestor closed: ${route}`);
	assert.ok(activeForges.hasAttribute('open'), `active Code forges ancestor closed: ${route}`);
	assert.equal(activeForges.parentElement.closest('details'), activeIntegrations);
	assert.ok(activeForges.querySelector(`a[href="/${route}/"][aria-current="page"]`),
		`forge missing current link: ${route}`);
	assert.ok(!groupNamed(document, 'Hosting').hasAttribute('open'), `unrelated Hosting opened: ${route}`);
}
const automation = [...factories.querySelectorAll('.sidebar-pane details')]
	.find((group) => group.querySelector(':scope > summary')?.textContent.trim() === 'Automations');
assert.ok(automation?.querySelector('a[href="/factories/automations/"]'));
assert.ok(automation?.querySelector('a[href="/factories/automation-triggers/"]'));
assert.ok(!automation.hasAttribute('open'));
for (const route of ['factories/automations', 'factories/automation-triggers']) {
	const activeGroup = [...documentAt(route).querySelectorAll('.sidebar-pane details')]
		.find((group) => group.querySelector(':scope > summary')?.textContent.trim() === 'Automations');
	assert.ok(activeGroup?.hasAttribute('open'), `active automation ancestor closed: ${route}`);
}

for (const route of ['factories/developer-tools', 'factories/api-and-sdk']) {
	const body = documentAt(route).querySelector('main .sl-markdown-content');
	for (const sdk of ['python', 'typescript']) {
		assert.ok([...body.querySelectorAll('a[href]')].some((link) =>
			link.textContent.toLowerCase().includes(`${sdk} sdk`)), `missing ${sdk} SDK link: ${route}`);
	}
}
assert.ok(documentAt('factories/developer-tools').querySelector(
	'main a[href="/factories/api-and-sdk/demo-sentry-monitoring-with-sdk/"]'));
assert.ok(documentAt('factories/api-and-sdk/demo-sentry-monitoring-with-sdk').querySelector('h1'));
const hiddenTerminal = [
	'terminal/blocks', 'terminal/entry', 'terminal/command-completions',
	'terminal/windows', 'terminal/sessions', 'terminal/appearance',
	'terminal/more-features', 'terminal/warpify', 'terminal/sessions/launch-configurations',
];
for (const route of hiddenTerminal) {
	const document = documentAt(route);
	assert.ok(document.querySelector('h1'), `retained page missing: ${route}`);
	assert.equal(document.querySelector('.warp-topic-nav a[aria-current="page"]')?.getAttribute('href'), '/quickstart/',
		`retained page left Terminal topic: ${route}`);
	assert.ok(!document.querySelector(`.sidebar-pane a[href="/${route}/"]`),
		`hidden page still in sidebar: ${route}`);
	assert.ok(readFileSync(join(output, `${route}.md`), 'utf8').includes('# '), `missing Markdown: ${route}`);
}
const migrationHub = documentAt('getting-started/migrate-to-warp');
const migrationRoutes = ['claude-code', 'cursor', 'ghostty', 'iterm2', 'macos-terminal',
	'vs-code-terminal', 'windows-terminal']
	.map((name) => `getting-started/migrate-to-warp/migrate-to-warp-from-${name}`);
function migrationGroup(document) {
	return [...document.querySelectorAll('.sidebar-pane details')]
		.find((group) => group.querySelector(':scope > summary')?.textContent.trim() === 'Migrate to Warp');
}
const collapsedMigration = migrationGroup(documentAt('quickstart'));
assert.ok(collapsedMigration, 'missing migration subgroup');
assert.ok(!collapsedMigration.hasAttribute('open'), 'migration subgroup must default to collapsed');
assert.equal(collapsedMigration.querySelectorAll('a[href]').length, migrationRoutes.length + 1);
assert.equal(collapsedMigration.querySelector('a[href]')?.getAttribute('href'),
	'/getting-started/migrate-to-warp/');
for (const route of ['getting-started/migrate-to-warp', ...migrationRoutes]) {
	const document = documentAt(route);
	assert.ok(document.querySelector('h1'), `migration page missing: ${route}`);
	assert.equal(document.querySelector('.warp-topic-nav a[aria-current="page"]')?.getAttribute('href'), '/quickstart/',
		`migration page left Terminal topic: ${route}`);
	const group = migrationGroup(document);
	assert.ok(group?.hasAttribute('open'), `active migration subgroup closed: ${route}`);
	assert.ok(group.querySelector(`a[href="/${route}/"][aria-current="page"]`),
		`active migration guide missing: ${route}`);
	assert.ok(readFileSync(join(output, `${route}.md`), 'utf8').includes('# '),
		`missing migration Markdown: ${route}`);
}
for (const route of migrationRoutes) {
	assert.ok(migrationHub.querySelector(`main a[href="/${route}/"]`), `migration hub lost ${route}`);
}
for (const route of ['terminal/entry/command-history', 'terminal/blocks/find',
	'terminal/appearance/pane-dimming', 'terminal/more-features/audible-bell']) {
	const sidebar = documentAt(route).querySelector('.sidebar-pane');
	const link = sidebar.querySelector(`a[href="/${route}/"]`);
	assert.ok(link, `grouped feature missing: ${route}`);
	for (let group = link.closest('details'); group; group = group.parentElement.closest('details')) {
		assert.ok(group.hasAttribute('open'), `active Terminal ancestor closed: ${route}`);
	}
}
const platform = documentAt('platform/overview');
const platformForges = groupNamed(platform, 'Code forges');
assert.equal(platformForges.parentElement.closest('details'), groupNamed(platform, 'Agent configuration'),
	'standalone Code forges must remain under Agent configuration');
assert.ok(!platformForges.hasAttribute('open'), 'standalone Code forges must remain collapsed');
assert.deepEqual([...platformForges.querySelectorAll('a[href]')].map((link) => link.getAttribute('href')),
	['azure-devops', 'bitbucket', 'gitlab'].map((name) => `/platform/integrations/${name}/`),
	'standalone code-forge destinations changed');
const intake = [...platform.querySelectorAll('.sidebar-pane details')]
	.find((group) => group.querySelector(':scope > summary')?.textContent.trim() === 'Triggers & integrations');
assert.equal(intake.querySelector(':scope > ul > li > a')?.getAttribute('href'), '/platform/integrations/');
assert.equal(intake.querySelectorAll('a[href="/platform/integrations/"]').length, 1);
assert.ok(!platform.querySelector('.sidebar-pane a[href="/platform/triggers/"]'));
for (const name of ['azure-devops', 'bitbucket', 'gitlab']) {
	const link = platform.querySelector(`.sidebar-pane a[href="/platform/integrations/${name}/"]`);
	assert.equal(link.closest('details').querySelector(':scope > summary').textContent.trim(), 'Code forges');
}
const hub = documentAt('platform/integrations');
assert.ok(hub.getElementById('available-trigger-types'), 'lost trigger overview fragment');
assert.ok(hub.getElementById('get-started'), 'lost integrations overview fragment');
for (const route of ['platform/triggers/scheduled-agents', 'platform/triggers/scheduled-agents-quickstart',
	'platform/integrations/github', 'platform/integrations/github-actions']) {
	assert.ok(hub.querySelector(`main a[href="/${route}/"]`), `hub lost ${route}`);
	assert.ok(documentAt(route).querySelector('h1'), `lost setup/reference page: ${route}`);
}
const { redirects } = JSON.parse(readFileSync(join(repo, 'vercel.json'), 'utf8'));
for (const [source, destination] of [
	['/platform/triggers(/?)', '/platform/integrations/'],
	['/platform/triggers.md', '/platform/integrations.md'],
]) {
	const matches = redirects.filter((rule) => rule.source === source);
	assert.equal(matches.length, 1, `missing or duplicate redirect: ${source}`);
	assert.equal(matches[0].destination, destination);
	assert.equal(matches[0].statusCode, 308);
}
const security = documentAt('factories/security');
assert.equal(security.querySelector('h1').textContent.trim(), 'Factory security');
assert.ok(security.querySelector('.sidebar-pane a[href="/factories/security/"]'));
assert.equal(security.querySelector('link[rel="canonical"]')?.getAttribute('href'),
	'https://docs.warp.dev/factories/security/');
assert.ok(!existsSync(join(output, 'factories/infrastructure-and-security/index.html')));
assert.ok(!existsSync(join(output, 'factories/infrastructure-and-security.md')));
assert.ok(readFileSync(join(output, 'factories/security.md'), 'utf8').includes('# Factory security'));
for (const [source, destination] of [
	['/factories/infrastructure-and-security(/?)', '/factories/security/'],
	['/factories/infrastructure-and-security.md', '/factories/security.md'],
]) {
	const matches = redirects.filter((rule) => rule.source === source);
	assert.equal(matches.length, 1, `missing or duplicate security redirect: ${source}`);
	assert.equal(matches[0].destination, destination);
	assert.equal(matches[0].statusCode, 308);
	assert.ok(!destination.includes('#'), 'security redirect must preserve the incoming fragment');
}
assert.ok(!redirects.some((rule) => rule.destination.includes('/factories/infrastructure-and-security')),
	'legacy security redirect chain');
const selfHosted = documentAt('factories/self-hosting/security-and-networking');
assert.equal(selfHosted.querySelector('h1').textContent.trim(), 'Security and networking');
assert.equal(security.querySelector('.sidebar-pane a[href="/factories/self-hosting/security-and-networking/"]')
	?.textContent.trim(), 'Security and networking');
assert.ok(security.querySelector('main a[href="/factories/self-hosting/security-and-networking/"]'));
assert.ok(selfHosted.querySelector('main a[href="/factories/security/"]'));
for (const id of ['control-plane-and-execution-plane', 'network-controls', 'runners',
	'choose-an-execution-host', 'managed-self-hosting-structures', 'choose-inference-independently',
	'inference-options-for-factory-runs', 'zero-data-retention-zdr-for-factory-inference',
	'provider-retention', 'choose-inference-covered-by-provider-zdr', 'understand-collection-and-storage',
	'configure-your-factory', 'networking-for-byo-inference-endpoints', 'credential-boundaries',
	'factory-roles-and-permissions', 'metering', 'deployment-checklist', 'related-pages']) {
	assert.ok(security.getElementById(id), `lost original security fragment: ${id}`);
}
const infrastructure = documentAt('factories/infrastructure');
for (const id of ['choose-an-execution-model', 'warp-hosted-execution', 'what-it-looks-like',
	'send-work-to-a-factory', 'managed-self-hosting', 'related-pages']) {
	assert.ok(infrastructure.getElementById(id), `lost deployment fragment: ${id}`);
}
assert.ok(infrastructure.querySelector('main img[src*="cloud-agents-infra"]'), 'lost hosted diagram');
assert.ok(security.querySelector('main a[href="/factories/infrastructure/"]'));
assert.ok(infrastructure.querySelector('main a[href="/factories/security/"]'));
for (const prefix of ['/factories', '/platform', '/agent-platform/platform', '/agent-platform/cloud-agents']) {
	for (const [suffix, destination] of [
		['(/?)', '/factories/infrastructure/'], ['.md', '/factories/infrastructure.md'],
	]) {
		const source = `${prefix}/deployment-patterns${suffix}`;
		const matches = redirects.filter((rule) => rule.source === source);
		assert.equal(matches.length, 1, `missing or duplicate deployment redirect: ${source}`);
		assert.equal(matches[0].destination, destination);
		assert.equal(matches[0].statusCode, 308);
	}
}
assert.ok(!redirects.some((rule) => rule.destination.replace(/\/$/, '') === '/factories/deployment-patterns'),
	'legacy deployment redirect chain');
console.log(`Sidebar OK: ${entries.length} tabs, ${groups} groups, ${listedRoutes.size} active paths, ${hiddenTerminal.length} retained Terminal URLs, security fragments, and deployment redirects.`);
