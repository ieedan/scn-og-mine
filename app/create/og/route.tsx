import {
	getBaseColor,
	getDesignSystemFromParams,
	getFont,
	getRadius,
	getTheme,
	type FontValue,
} from "@/lib/design-system";
import { ImageResponse } from "next/og";

// for some reason Geist Mono doesn't work correctly for now we will just fallback to JetBrains Mono
function getGoogleFontName(fontTitle: string): string {
	switch (fontTitle) {
		case "Geist Mono":
			return "JetBrains Mono";
		default:
			return fontTitle;
	}
}

async function loadGoogleFont(font: string, text: string) {
	const googleFontName = getGoogleFontName(font);
	const url = `https://fonts.googleapis.com/css2?family=${googleFontName}&text=${encodeURIComponent(text)}`;
	const css = await (await fetch(url)).text();
	const resource = css.match(/src: url\((.+)\) format\('(opentype|truetype)'\)/);

	if (resource) {
		const response = await fetch(resource[1]);
		if (response.status == 200) {
			return await response.arrayBuffer();
		}
	}

	throw new Error("failed to load font data");
}

export async function GET(request: Request) {
	const { searchParams } = new URL(request.url);

	const title = searchParams.get("title") ?? "New Project";
	const description = searchParams.get("description") ?? "Built with shadcn-svelte";

	const config = getDesignSystemFromParams(searchParams);

	// Text content for font subsetting
	const displayText = `${title}${description}Aa`;

	const font = getFont(config.font);
	const baseColor = getBaseColor(config.baseColor);
	const theme = getTheme(config.theme);

	if (!font || !baseColor || !theme) {
		return new Response("Invalid design system configuration", { status: 400 });
	}

	const darkTheme: Partial<{
		primary: string;
		"primary-foreground": string;
		accent: string;
		"accent-foreground": string;
		secondary: string;
		"secondary-foreground": string;
		muted: string;
		"muted-foreground": string;
		card: string;
		"card-foreground": string;
		destructive: string;
		"destructive-foreground": string;
		background: string;
		foreground: string;
		radius: string;
		border: string;
	}> = {
		...baseColor?.cssVars.dark,
		...theme?.cssVars.dark,
	};

	// Get base radius from config.radius using RADII lookup
	const baseRadiusPx = getRadius(config.radius)?.px ?? 8;

	// Style-based horizontal padding (in pixels)
	const stylePadding: Record<string, number> = {
		vega: 24,
		nova: 16,
		mira: 16,
		maia: 24,
		lyra: 16,
	};
	const padding = stylePadding[config.style] ?? 24;

	// Radius scale - computed values matching CSS custom properties
	const radius =
		baseRadiusPx === 0
			? {
					sm: 0,
					md: 0,
					lg: 0,
					xl: 0,
					"2xl": 0,
					"3xl": 0,
					"4xl": 0,
			  }
			: {
					sm: Math.max(0, baseRadiusPx - 4),
					md: Math.max(0, baseRadiusPx - 2),
					lg: baseRadiusPx,
					xl: baseRadiusPx + 4,
					"2xl": baseRadiusPx + 8,
					"3xl": baseRadiusPx + 12,
					"4xl": baseRadiusPx + 16,
			  };

	// Style-based card styling
	const cardStyle = {
		vega: {
			borderRadius: radius["xl"],
			verticalPadding: 24,
			gap: 24,
			footerBg: darkTheme.card,
			footerBorderTop: false,
			headerGap: 4,
		},
		nova: {
			borderRadius: radius["xl"],
			verticalPadding: 16,
			gap: 16,
			footerBg: `${darkTheme.muted}7F`,
			footerBorderTop: true,
			headerGap: 4,
		},
		maia: {
			borderRadius: radius["2xl"],
			verticalPadding: 24,
			gap: 24,
			footerBg: darkTheme.card,
			footerBorderTop: false,
			headerGap: 8,
		},
		lyra: {
			borderRadius: 0,
			verticalPadding: 16,
			gap: 16,
			footerBg: darkTheme.card,
			footerBorderTop: true,
			headerGap: 4,
		},
		mira: {
			borderRadius: radius["lg"],
			verticalPadding: 16,
			gap: 16,
			footerBg: darkTheme.card,
			footerBorderTop: false,
			headerGap: 4,
		},
	}[config.style] ?? {
		borderRadius: radius["xl"],
		verticalPadding: 24,
		gap: 24,
		footerBg: darkTheme.card,
		footerBorderTop: false,
		headerGap: 4,
	};

	// Card dimensions and positioning
	const cardWidth = 320;
	const cardHeight = 420;
	const cardX = 1200 - 64 - 24 - cardWidth; // Right-align within border with margin
	const cardY = (628 - cardHeight) / 2; // Vertically center

	// Get the Google Font name (handles Geist -> Inter, Geist Mono -> JetBrains Mono)
	const googleFontName = getGoogleFontName(font.title);

	return new ImageResponse(
		(
			<div
				tw="flex h-full w-full text-white"
				style={{
					fontFamily: googleFontName,
					backgroundColor: darkTheme.background,
					color: darkTheme.foreground,
				}}
			>
				<div
					tw="absolute inset-y-0 left-16 w-[1px]"
					style={{
						borderLeft: `1px solid ${darkTheme.border}`,
					}}
				/>
				<div
					tw="absolute inset-y-0 right-16 w-[1px]"
					style={{
						borderRight: `1px solid ${darkTheme.border}`,
					}}
				/>
				<div
					tw="absolute inset-x-0 h-[1px] top-16"
					style={{
						borderTop: `1px solid ${darkTheme.border}`,
					}}
				/>
				<div
					tw="absolute inset-x-0 h-[1px] bottom-16"
					style={{
						borderBottom: `1px solid ${darkTheme.border}`,
					}}
				/>

				{/* Observability Card */}
				<div
					tw="absolute flex flex-col overflow-hidden"
					style={{
						left: cardX,
						top: cardY,
						width: cardWidth,
						height: cardHeight,
						backgroundColor: darkTheme.card,
						borderRadius: cardStyle.borderRadius,
						border: `1px solid ${darkTheme.border}`,
					}}
				>
					{/* Image container with overlay */}
					<div tw="relative flex" style={{ width: cardWidth, height: 160 }}>
						{/* eslint-disable-next-line @next/next/no-img-element */}
						<img
							src="https://images.unsplash.com/photo-1604076850742-4c7221f3101b?q=80&w=400&auto=format&fit=crop"
							alt=""
							tw="absolute"
							style={{
								width: cardWidth,
								height: 160,
								objectFit: "cover",
								filter: "grayscale(100%) brightness(0.6)",
								borderTopLeftRadius: cardStyle.borderRadius,
								borderTopRightRadius: cardStyle.borderRadius,
							}}
						/>
						{/* Primary color overlay */}
						<div
							tw="absolute"
							style={{
								width: cardWidth,
								height: 160,
								backgroundColor: darkTheme.primary,
								opacity: 0.5,
								mixBlendMode: "color",
								borderTopLeftRadius: cardStyle.borderRadius,
								borderTopRightRadius: cardStyle.borderRadius,
							}}
						/>
					</div>

					{/* Card Header */}
					<div tw="flex flex-col" style={{ padding: padding, paddingBottom: 0 }}>
						<div
							tw="flex"
							style={{
								fontSize: 18,
								fontWeight: 600,
								color: darkTheme["card-foreground"],
								lineHeight: 1.3,
							}}
						>
							Observability Plus is replacing Monitoring
						</div>
						<div
							tw="flex"
							style={{
								fontSize: 13,
								color: darkTheme["muted-foreground"],
								marginTop: cardStyle.headerGap,
								lineHeight: 1.5,
							}}
						>
							Switch to the improved way to explore your data, with natural language.
						</div>
					</div>

					{/* Card Footer */}
					<div
						tw="flex flex-row items-center"
						style={{
							padding: padding,
							marginTop: "auto",
							backgroundColor: cardStyle.footerBg,
							borderTop: cardStyle.footerBorderTop ? `1px solid ${darkTheme.border}` : "none",
							borderBottomLeftRadius: cardStyle.borderRadius,
							borderBottomRightRadius: cardStyle.borderRadius,
						}}
					>
						{/* Button */}
						<div
							tw="flex items-center justify-center"
							style={{
								backgroundColor: darkTheme.primary,
								color: darkTheme["primary-foreground"],
								borderRadius: radius["md"],
								padding: "8px 14px",
								fontSize: 13,
								fontWeight: 500,
							}}
						>
							Create Query
							{/* Plus icon */}
							{config.iconLibrary === "lucide" && (
								<svg
									xmlns="http://www.w3.org/2000/svg"
									width={16}
									height={16}
									style={{ marginLeft: 6 }}
									viewBox="0 0 24 24"
									fill="none"
									stroke="currentColor"
									stroke-width="2"
									stroke-linecap="round"
									stroke-linejoin="round"
								>
									<path d="M5 12h14"></path>
									<path d="M12 5v14"></path>
								</svg>
							)}
							{config.iconLibrary === "hugeicons" && (
								<svg
									xmlns="http://www.w3.org/2000/svg"
									viewBox="0 0 24 24"
									width={16}
									height={16}
									style={{ marginLeft: 6 }}
									color="currentColor"
									fill="none"
									stroke="currentColor"
									stroke-width="1.5"
									stroke-linecap="round"
									stroke-linejoin="round"
								>
									<path d="M12 4V20M20 12H4" />
								</svg>
							)}
							{config.iconLibrary === "tabler" && (
								<svg
									xmlns="http://www.w3.org/2000/svg"
									width={16}
									height={16}
									style={{ marginLeft: 6 }}
									viewBox="0 0 24 24"
									fill="none"
									stroke="currentColor"
									stroke-width="2"
									stroke-linecap="round"
									stroke-linejoin="round"
								>
									<path stroke="none" d="M0 0h24v24H0z" fill="none" />
									<path d="M12 5l0 14" />
									<path d="M5 12l14 0" />
								</svg>
							)}
							{config.iconLibrary === "phosphor" && (
								<svg
									xmlns="http://www.w3.org/2000/svg"
									width={16}
									height={16}
									style={{ marginLeft: 6 }}
									fill="currentColor"
									viewBox="0 0 256 256"
								>
									<path d="M224,128a8,8,0,0,1-8,8H136v80a8,8,0,0,1-16,0V136H40a8,8,0,0,1,0-16h80V40a8,8,0,0,1,16,0v80h80A8,8,0,0,1,224,128Z"></path>
								</svg>
							)}
							{config.iconLibrary === "remixicon" && (
								<svg xmlns="http://www.w3.org/2000/svg" width={16}
								height={16} viewBox="0 0 24 24" fill="currentColor" style={{ marginLeft: 6 }}><path d="M11 11V5H13V11H19V13H13V19H11V13H5V11H11Z"></path></svg>
							)}
						</div>

						{/* Badge */}
						<div
							tw="flex items-center justify-center"
							style={{
								backgroundColor: darkTheme.secondary,
								color: darkTheme["secondary-foreground"],
								borderRadius: radius["md"],
								padding: "4px 10px",
								fontSize: 12,
								fontWeight: 500,
								marginLeft: "auto",
							}}
						>
							Warning
						</div>
					</div>
				</div>

				{/* Logo in bottom right */}
				<div tw="flex absolute flex-row bottom-24 left-24 text-white">
					<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width={48} height={48}>
						<rect width="256" height="256" fill="none"></rect>
						<line
							x1="208"
							y1="128"
							x2="128"
							y2="208"
							fill="none"
							stroke="#EB4F27"
							stroke-linecap="round"
							stroke-linejoin="round"
							stroke-width="32"
						></line>
						<line
							x1="192"
							y1="40"
							x2="40"
							y2="192"
							fill="none"
							stroke="#EB4F27"
							stroke-linecap="round"
							stroke-linejoin="round"
							stroke-width="32"
						></line>
					</svg>
				</div>

				{/* Title and description content */}
				<div tw="flex flex-col absolute w-[700px] justify-center inset-32">
					<div
						tw="tracking-tight flex-grow-1 flex flex-col justify-center leading-[1.1]"
						style={{
							textWrap: "balance",
							fontWeight: 600,
							fontSize: title && title.length > 20 ? 64 : 80,
							letterSpacing: "-0.04em",
							color: darkTheme.foreground,
						}}
					>
						{title}
					</div>
					<div
						tw="text-[40px] leading-[1.5] flex-grow-1"
						style={{
							fontWeight: 500,
							textWrap: "balance",
							color: darkTheme["muted-foreground"],
						}}
					>
						{description}
					</div>
				</div>
			</div>
		),
		{
			width: 1200,
			height: 630,
			fonts: [
				{
					name: googleFontName,
					data: await loadGoogleFont(font.title, displayText),
					style: "normal",
				},
			],
		}
	);
}
