import {
	getBaseColor,
	getDesignSystemFromParams,
	getFont,
	getRadius,
	getTheme,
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

	const ogCardText =
		"Contribution HistoryLast 6 months of activity+12% vs last monthDecJanFebMarAprMayUPCOMINGMay 25, 2024$1,000 scheduledAUTO-SAVE PLANAcceleratedRecurring weeklyView Full Report";
	const displayText = `${title}${description}${ogCardText}Aa0123456789%,$`;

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
		"chart-2": string;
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
		luma: 24,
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
		luma: {
			borderRadius: radius["2xl"],
			verticalPadding: 24,
			gap: 20,
			footerBg: darkTheme.card,
			footerBorderTop: false,
			headerGap: 6,
		},
	}[config.style] ?? {
		borderRadius: radius["xl"],
		verticalPadding: 24,
		gap: 24,
		footerBg: darkTheme.card,
		footerBorderTop: false,
		headerGap: 4,
	};

	// Card dimensions and positioning (contribution-history style preview)
	const cardWidth = 332;
	const cardHeight = 468;
	const cardX = 1200 - 64 - 24 - cardWidth; // Right-align within border with margin
	const cardY = (628 - cardHeight) / 2; // Vertically center

	const chartRows = [
		{ month: "Dec", amount: 800 },
		{ month: "Jan", amount: 1100 },
		{ month: "Feb", amount: 900 },
		{ month: "Mar", amount: 1300 },
		{ month: "Apr", amount: 750 },
		{ month: "May", amount: 1400 },
	] as const;
	const chartMax = Math.max(...chartRows.map((r) => r.amount));
	const chartAreaH = 108;
	const barMaxH = 96;
	const barFill = darkTheme["chart-2"] ?? darkTheme.primary ?? "#888888";
	const itemRadius = radius["md"];
	const barRadius = Math.min(6, Math.max(0, baseRadiusPx));
	// Pill controls (badge, full-width CTA): use largest theme radius so corners scale with preset
	const pillRadius = baseRadiusPx === 0 ? 0 : radius["4xl"];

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

				{/* Contribution history preview card (mirrors shadcn preview-02 block; bars are hard-coded for OG) */}
				<div
					tw="absolute flex flex-col"
					style={{
						left: cardX,
						top: cardY,
						width: cardWidth,
						height: cardHeight,
						backgroundColor: darkTheme.card,
						borderRadius: cardStyle.borderRadius,
						border: `1px solid ${darkTheme.border}`,
						padding,
						boxSizing: "border-box",
					}}
				>
					<div tw="flex flex-row items-start" style={{ gap: 12 }}>
						<div tw="flex flex-col" style={{ flex: 1, minWidth: 0 }}>
							<div
								style={{
									fontSize: 17,
									fontWeight: 600,
									color: darkTheme["card-foreground"],
									lineHeight: 1.25,
									letterSpacing: "-0.02em",
								}}
							>
								Contribution History
							</div>
							<div
								style={{
									fontSize: 12,
									color: darkTheme["muted-foreground"],
									marginTop: cardStyle.headerGap,
									lineHeight: 1.4,
								}}
							>
								Last 6 months of activity
							</div>
						</div>
						<div
							tw="flex items-center shrink-0"
							style={{
								backgroundColor: darkTheme.secondary,
								color: darkTheme["secondary-foreground"],
								borderRadius: pillRadius,
								padding: "5px 10px",
								fontSize: 11,
								fontWeight: 500,
								lineHeight: 1.2,
								whiteSpace: "nowrap",
							}}
						>
							+12% vs last month
						</div>
					</div>

					<div
						tw="flex flex-row items-end"
						style={{
							marginTop: cardStyle.gap,
							height: chartAreaH,
							width: "100%",
							gap: 6,
						}}
					>
						{chartRows.map((row) => {
							const h = Math.round((row.amount / chartMax) * barMaxH);
							return (
								<div
									key={row.month}
									tw="flex flex-col items-center"
									style={{ flex: 1, height: "100%", minWidth: 0 }}
								>
									<div
										tw="flex flex-col justify-end items-center"
										style={{
											width: "100%",
											flex: 1,
										}}
									>
										<div
											style={{
												width: "100%",
												maxWidth: 40,
												height: h,
												backgroundColor: barFill,
												borderTopLeftRadius: barRadius,
												borderTopRightRadius: barRadius,
											}}
										/>
									</div>
									<div
										style={{
											fontSize: 10,
											fontWeight: 500,
											color: darkTheme["muted-foreground"],
											marginTop: 8,
										}}
									>
										{row.month}
									</div>
								</div>
							);
						})}
					</div>

					<div tw="flex flex-row" style={{ marginTop: cardStyle.gap, gap: 12, width: "100%" }}>
						<div
							tw="flex flex-col"
							style={{
								flex: 1,
								backgroundColor: darkTheme.muted,
								borderRadius: itemRadius,
								padding: "12px 14px",
								minWidth: 0,
							}}
						>
							<div
								style={{
									fontSize: 10,
									fontWeight: 600,
									letterSpacing: "0.08em",
									color: darkTheme["muted-foreground"],
									textTransform: "uppercase",
									lineHeight: 1.2,
								}}
							>
								Upcoming
							</div>
							<div
								style={{
									fontSize: 16,
									fontWeight: 600,
									color: darkTheme["card-foreground"],
									marginTop: 6,
									lineHeight: 1.25,
								}}
							>
								May 25, 2024
							</div>
							<div
								style={{
									fontSize: 12,
									color: darkTheme["muted-foreground"],
									marginTop: 4,
									lineHeight: 1.35,
								}}
							>
								$1,000 scheduled
							</div>
						</div>
						<div
							tw="flex flex-col"
							style={{
								flex: 1,
								backgroundColor: darkTheme.muted,
								borderRadius: itemRadius,
								padding: "12px 14px",
								minWidth: 0,
							}}
						>
							<div
								style={{
									fontSize: 10,
									fontWeight: 600,
									letterSpacing: "0.08em",
									color: darkTheme["muted-foreground"],
									textTransform: "uppercase",
									lineHeight: 1.2,
								}}
							>
								Auto-Save Plan
							</div>
							<div
								style={{
									fontSize: 16,
									fontWeight: 600,
									color: darkTheme["card-foreground"],
									marginTop: 6,
									lineHeight: 1.25,
								}}
							>
								Accelerated
							</div>
							<div
								style={{
									fontSize: 12,
									color: darkTheme["muted-foreground"],
									marginTop: 4,
									lineHeight: 1.35,
								}}
							>
								Recurring weekly
							</div>
						</div>
					</div>

					<div tw="flex flex-col" style={{ marginTop: "auto", paddingTop: cardStyle.gap }}>
						<div
							tw="flex items-center justify-center w-full"
							style={{
								backgroundColor: darkTheme.primary,
								color: darkTheme["primary-foreground"],
								borderRadius: pillRadius,
								padding: "11px 16px",
								fontSize: 13,
								fontWeight: 500,
								lineHeight: 1.2,
							}}
						>
							View Full Report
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
