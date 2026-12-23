import { VARS } from './vars';

export const hubProducts = [
	{
		id: 'factories',
		name: 'Warp Factories',
		summary: 'Infrastructure for building, running, and improving your software-development workflows.',
		href: '/factories/',
		links: [
			{ label: 'Create a factory', href: '/factories/quickstart/', group: 'Getting started' },
			{ label: 'Define a factory as code', href: '/factories/factory-as-code/', group: 'Configuration' },
			{ label: VARS.WARP_AUTOMATION_PLATFORM, href: '/platform/overview/', group: 'Cloud workflows' },
			{ label: 'Manage a standalone schedule', href: '/platform/triggers/scheduled-agents/', group: 'Cloud workflows' },
		],
	},
	{
		id: 'terminal',
		name: VARS.WARP_TERMINAL,
		summary: 'The desktop terminal for running commands, editing code, and working with coding agents.',
		href: '/terminal/editor/',
		links: [
			{ label: 'Install Warp Terminal', href: '/getting-started/quickstart/installation-and-setup/', group: 'Getting started' },
			{ label: 'Customize your terminal theme', href: '/terminal/appearance/themes/', group: 'Customization' },
			{ label: 'Work with tabs', href: '/terminal/windows/tabs/', group: 'Terminal features' },
			{ label: 'Edit and review code', href: '/code/overview/', group: 'Code' },
		],
	},
	{
		id: 'agent',
		name: 'Warp Agent',
		summary: "Warp's built-in coding agent. Explore its capabilities or use it in another terminal with the CLI.",
		href: '/agents/',
		links: [
			{ label: `Install the ${VARS.WARP_CLI}`, href: '/agents/cli/quickstart/', group: 'Agent CLI' },
			{ label: 'Browse the CLI documentation', href: '/agents/cli/', group: 'Agent CLI' },
			{ label: 'Use skills for agents', href: '/agents/capabilities/skills/', group: 'Capabilities' },
			{ label: 'Choose an agent model', href: '/agents/inference/model-choice/', group: 'Inference' },
		],
	},
] as const;

export const productDirectoryProducts = [
	{
		...hubProducts[0],
		summary: 'Open, flexible infrastructure for building your own software factory. Define development workflows as code, connect your tools, and measure the results.',
		entryLabel: 'Explore Warp Factories',
		links: [
			{ label: 'Define a factory as code', href: '/factories/factory-as-code/', group: 'Configuration' },
			{ label: `Explore the ${VARS.WARP_AUTOMATION_PLATFORM}`, href: '/platform/overview/', group: 'Cloud workflows' },
			{ label: 'Manage standalone cloud-agent schedules', href: '/platform/triggers/scheduled-agents/', group: 'Cloud workflows' },
		],
	},
	{
		...hubProducts[1],
		summary: 'A modern terminal for working alongside coding agents, with built-in command input and code review.',
		href: '/quickstart/',
		entryLabel: `Explore ${VARS.WARP_TERMINAL}`,
		links: [
			{ label: 'Edit commands', href: '/terminal/editor/', group: 'Terminal features' },
			{ label: 'Customize your terminal theme', href: '/terminal/appearance/themes/', group: 'Customization' },
			{ label: 'Edit and review code', href: '/code/overview/', group: 'Code' },
		],
	},
	{
		...hubProducts[2],
		summary: 'Warp’s built-in agent for writing code, investigating bugs, and working directly with your terminal tools.',
		entryLabel: 'Explore the Warp Agent',
		links: [
			{ label: 'Explore agent capabilities', href: '/agents/capabilities/', group: 'Capabilities' },
			{ label: 'Work with interactive terminal apps', href: '/agents/capabilities/full-terminal-use/', group: 'Capabilities' },
			{ label: 'Control agent permissions', href: '/agents/capabilities/agent-profiles-permissions/', group: 'Configuration' },
			{ label: `Use the ${VARS.WARP_CLI}`, href: '/agents/cli/', group: 'Agent CLI' },
		],
	},
] as const;

export const directoryStarters = [
	{
		title: 'Create your first factory',
		description: 'Connect your repositories, send a small request, and review the pull request your factory returns.',
		href: '/factories/quickstart/',
	},
	{
		title: 'Run your first commands in Warp',
		description: 'Install Warp, edit multiline commands, and learn how Blocks organize command output.',
		href: '/quickstart/',
	},
	{
		title: 'Start a conversation with the Warp Agent',
		description: 'Ask a question about your project, then use follow-up prompts to investigate an issue or make a change.',
		href: '/quickstart/#5-ask-your-first-agent-question',
	},
] as const;

export const directoryStartingAlternatives = [
	{ label: `Install ${VARS.WARP_TERMINAL}`, href: '/getting-started/quickstart/installation-and-setup/' },
	{ label: 'Use the Warp Agent in another terminal', href: '/agents/cli/quickstart/' },
] as const;

export const directoryNextSteps = [
	{
		title: 'Use Claude Code or Codex in Warp',
		description: 'Run a supported coding agent inside Warp and configure the features available for it.',
		href: '/agents/cli-agents/overview/',
	},
	{
		title: 'Connect tools with MCP',
		description: 'Give local agents access to tools and data sources by configuring an MCP server.',
		href: '/agents/capabilities/mcp/',
	},
	{
		title: 'Run your first cloud agent',
		description: 'Choose an environment, send a task to a cloud agent, and inspect its commands and results.',
		href: '/platform/quickstart/',
	},
] as const;

export const hubResources = [
	{ label: 'Guides', href: '/guides/', description: 'Follow a complete workflow' },
	{ label: 'API reference', href: '/api/', description: 'Look up endpoints and schemas' },
	{ label: 'Enterprise administration', href: '/enterprise/', description: 'Manage access and organization settings' },
	{ label: 'Plans and billing', href: '/support-and-community/plans-and-billing/', description: 'Find the billing guidance for your usage' },
	{ label: 'Support', href: '/support-and-community/', description: 'Troubleshoot a problem or get help' },
	{ label: 'Changelog', href: '/changelog/2026/', description: 'Read release notes' },
] as const;
