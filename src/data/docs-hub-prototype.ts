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

export const hubResources = [
	{ label: 'Guides', href: '/guides/', description: 'Follow a complete workflow' },
	{ label: 'API reference', href: '/api/', description: 'Look up endpoints and schemas' },
	{ label: 'Enterprise administration', href: '/enterprise/', description: 'Manage access and organization settings' },
	{ label: 'Plans and billing', href: '/support-and-community/plans-and-billing/', description: 'Find the billing guidance for your usage' },
	{ label: 'Support', href: '/support-and-community/', description: 'Troubleshoot a problem or get help' },
	{ label: 'Changelog', href: '/changelog/2026/', description: 'Read release notes' },
] as const;
