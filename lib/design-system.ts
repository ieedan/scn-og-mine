// Adapted from https://github.com/shadcn-ui/ui/tree/main/apps/v4/registry/config.ts

import { iconLibraries, type IconLibrary, type IconLibraryName } from "./icon-libraries";
import { z } from "zod";

import { fonts } from "./fonts";
import { STYLES, type Style } from "./styles";
import { BASE_THEMES, convertCssVarsToHex, THEMES, type BaseTheme, type Theme } from "./themes";

const SHADCN_VERSION = "latest";

export type StyleName = Style;
export type ThemeName = Theme["name"];
export type BaseColorName = BaseTheme["name"];

// Derive font values from registry fonts (e.g., "font-inter" -> "inter").
const fontValues = fonts.map((f) => f.name.replace("font-", "")) as [string, ...string[]];

export type FontValue = (typeof fontValues)[number];

export const MENU_ACCENTS = [
	{ value: "subtle", label: "Subtle" },
	{ value: "bold", label: "Bold" },
] as const;

export type MenuAccent = (typeof MENU_ACCENTS)[number];
export type MenuAccentValue = MenuAccent["value"];

export const MENU_COLORS = [
	{ value: "default", label: "Default" },
	{ value: "inverted", label: "Inverted" },
] as const;

export type MenuColor = (typeof MENU_COLORS)[number];

export type MenuColorValue = MenuColor["value"];

export const RADII = [
	{ name: "default", label: "Default", value: "0.5rem", px: 8 },
	{ name: "none", label: "None", value: "0rem", px: 0 },
	{ name: "small", label: "Small", value: "0.45rem", px: 7.2 },
	{ name: "medium", label: "Medium", value: "0.625rem", px: 10 },
	{ name: "large", label: "Large", value: "0.875rem", px: 14 },
] as const;

export type Radius = (typeof RADII)[number];

export type RadiusValue = Radius["name"];

export const designSystemConfigSchema = z
	.object({
		style: z.enum(STYLES.map((s) => s.name)).default("vega"),
		iconLibrary: z.enum(Object.keys(iconLibraries) as [IconLibraryName, ...IconLibraryName[]]).default("lucide"),
		baseColor: z.enum(BASE_THEMES.map((c) => c.name)).default("neutral"),
		theme: z.enum(THEMES.map((t) => t.name)).default("neutral"),
		font: z.enum(fontValues).default("inter"),
		menuAccent: z
			.enum(MENU_ACCENTS.map((a) => a.value) as [MenuAccentValue, ...MenuAccentValue[]])
			.default("subtle"),
		menuColor: z.enum(MENU_COLORS.map((m) => m.value) as [MenuColorValue, ...MenuColorValue[]]).default("default"),
		radius: z.enum(RADII.map((r) => r.name) as [RadiusValue, ...RadiusValue[]]).default("default"),
	})
	.refine((data) => {
		const availableThemes = getThemesForBaseColor(data.baseColor);
		return availableThemes.some((t) => t.name === data.theme);
	})
	.refine((data) => ({
		message: `Theme "${data.theme}" is not available for base color "${data.baseColor}"`,
		path: ["theme"],
	}));

export type DesignSystemConfig = z.infer<typeof designSystemConfigSchema>;

export const DEFAULT_CONFIG: DesignSystemConfig = {
	style: "vega",
	baseColor: "neutral",
	theme: "neutral",
	iconLibrary: "lucide",
	font: "inter",
	menuAccent: "subtle",
	menuColor: "default",
	radius: "default",
};

export function getThemesForBaseColor(baseColorName: string) {
	const baseColorNames = BASE_THEMES.map((bc) => bc.name);

	return THEMES.filter((theme) => {
		if (theme.name === baseColorName) {
			return true;
		}
		return !baseColorNames.includes(theme.name as (typeof baseColorNames)[number]);
	});
}

export function getFont(name: FontValue) {
	return fonts.find((font) => font.name.replace("font-", "") === name);
}

export function getStyle(name: StyleName) {
	return STYLES.find((style) => style.name === name);
}

export function getTheme(name: ThemeName) {
	const theme = THEMES.find((theme) => theme.name === name);
	if (!theme) return undefined;
	return convertCssVarsToHex(theme);
}

export function getRadius(name: RadiusValue) {
	return RADII.find((r) => r.name === name);
}

export function getBaseColor(name: BaseColorName) {
    const baseColor = BASE_THEMES.find((color) => color.name === name);
    if (!baseColor) return undefined;
	return convertCssVarsToHex(baseColor);
}

export function getIconLibrary(name: IconLibraryName) {
	return iconLibraries[name];
}

export function getDesignSystemFromParams(params: URLSearchParams) {
	return designSystemConfigSchema.parse({
		style: params.get("style") ?? undefined,
		iconLibrary: params.get("iconLibrary") ?? undefined,
		baseColor: params.get("baseColor") ?? undefined,
		theme: params.get("theme") ?? undefined,
		font: params.get("font") ?? undefined,
		menuAccent: params.get("menuAccent") ?? undefined,
		menuColor: params.get("menuColor") ?? undefined,
		radius: params.get("radius") ?? undefined,
	});
}
