export const STYLES = [
	{
		name: "vega",
		title: "Vega",
		description: "The classic shadcn/ui look. Clean, neutral, and familiar.",
	},
	{
		name: "nova",
		title: "Nova",
		description: "Reduced padding and margins for compact layouts.",
	},
	{
		name: "maia",
		title: "Maia",
		description: "Soft and rounded, with generous spacing.",
	},
	{
		name: "lyra",
		title: "Lyra",
		description: "Boxy and sharp. Pairs well with mono fonts.",
	},
	{
		name: "mira",
		title: "Mira",
		description: "Compact. Made for dense interfaces.",
	},
	{
		name: "luma",
		title: "Luma",
		description: "Rounded geometry. Soft elevation. Breathable layouts.",
	},
	{
		name: "sera",
		title: "Sera",
		description: "Editorial and typographic.",
	},
] as const;

export type Style = (typeof STYLES)[number]['name'];
