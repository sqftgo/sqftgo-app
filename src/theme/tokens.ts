/**
 * Design tokens — single source of truth for SqftGo's visual language.
 *
 * Palette: terracotta accent (#C95B3C) for primary actions and selection, navy (#1B3864)
 * for brand surfaces, warm off-white canvas (#FAF8F5), ink text (#1C2530).
 * Type: Inter, Figma "Text/" scale (28 / 22 / 18 / 17 / 16 / 15 / 14 / 13 / 11 / 10).
 * Source of truth: Figma file "Toba Tech" → Library (node 1362:5247).
 * Spacing on a 4pt grid; radii 10 / 16 / 24 / pill.
 */

export const fonts = {
  logo: "Fredoka_600SemiBold",
  sansRegular: "Inter_400Regular",
  sansMedium: "Inter_500Medium",
  sansSemiBold: "Inter_600SemiBold",
  sansBold: "Inter_700Bold",
} as const;

export const colors = {
  /** Warm off-white screen canvas */
  bg: "#FAF8F5",
  /** Cards and elevated surfaces */
  surface: "#FFFFFF",
  /** Recessed panels (input wells, info blocks) */
  surfaceSubtle: "#F3F0EB",

  ink: "#1C2530",
  inkSecondary: "#4A5563",
  inkMuted: "#6B7280",

  border: "#E8E3DC",
  borderStrong: "#D6CFC5",
  /** Row separators inside grouped lists */
  divider: "#EFEAE2",

  /** Brand navy — headers, secondary emphasis */
  primary: "#1B3864",
  primarySoft: "rgba(27, 56, 100, 0.07)",
  primaryBorder: "rgba(27, 56, 100, 0.20)",

  /** Terracotta — primary CTAs and active selection only */
  accent: "#C95B3C",
  accentPressed: "#B04D31",
  accentSoft: "rgba(201, 91, 60, 0.09)",
  accentBorder: "rgba(201, 91, 60, 0.28)",

  info: "#1B5E96",
  infoSoft: "rgba(27, 94, 150, 0.08)",
  success: "#467E54",
  successSoft: "rgba(70, 126, 84, 0.11)",
  danger: "#C2412D",
  dangerSoft: "rgba(194, 65, 45, 0.09)",
  warning: "#B45309",
  warningSoft: "#FDF0DC",
  warningBorder: "rgba(180, 83, 9, 0.28)",
  /** Gold — ratings, featured and premium highlights */
  star: "#DFAB34",
  gold: "#DFAB34",
  featuredSoft: "#F4E8C5",
  placeholder: "#9AA1AB",

  onPrimary: "#FFFFFF",
  onPrimaryMuted: "rgba(255, 255, 255, 0.75)",
  onAccent: "#FFFFFF",
  overlay: "rgba(28, 37, 48, 0.5)",
  /** Figma overlay/scrim — sheet and modal backdrops */
  scrim: "rgba(17, 24, 39, 0.35)",
  /** Translucent white fills used on navy surfaces (hero, highlight tiles) */
  onPrimaryFill: "rgba(255, 255, 255, 0.12)",
  onPrimaryFillStrong: "rgba(255, 255, 255, 0.18)",
  onPrimaryLine: "rgba(255, 255, 255, 0.18)",
  /** Figma profile hero: secondary text and highlight on navy */
  onPrimarySubtle: "#C3CFE4",
  onPrimaryHighlight: "#F0BE5A",
  /** Figma soft navy icon circle (Profile shortcuts) */
  primaryTint: "#EEF1F7",
} as const;

/**
 * Figma "SqftGo Color" variable names → code tokens. Use these names when reading a
 * Figma spec; the values are the same objects as `colors`.
 */
export const figmaColors = {
  "bg/app": colors.bg,
  "bg/surface": colors.surface,
  "bg/surface-alt": colors.surfaceSubtle,
  "border/default": colors.border,
  "border/strong": colors.borderStrong,
  "text/primary": colors.ink,
  "text/secondary": colors.inkSecondary,
  "text/muted": colors.inkMuted,
  "text/subtle": colors.placeholder,
  "text/on-brand": colors.onPrimary,
  "brand/primary": colors.accent,
  "brand/primary-tint": colors.accentSoft,
  "brand/navy": colors.primary,
  "brand/navy-tint": colors.primarySoft,
  "status/success": colors.success,
  "status/success-tint": colors.successSoft,
  "status/danger": colors.danger,
  "status/danger-tint": colors.dangerSoft,
  "status/warning": colors.warning,
  "status/warning-bg": colors.warningSoft,
  "overlay/scrim": colors.scrim,
} as const;

export const spacing = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  "3xl": 32,
  "4xl": 40,
} as const;

export const radius = {
  xs: 6,
  /** Figma radius/sm */
  xxs: 8,
  /** Figma radius/md */
  sm: 10,
  /** Figma radius/lg */
  md: 12,
  /** Figma radius/xl — buttons, fields */
  lg: 16,
  /** Figma v2 cards and blocks */
  card: 20,
  xl: 24,
  full: 999,
} as const;

/** Screen-level spacing shared by every redesigned screen. */
export const layout = {
  /** Horizontal screen padding */
  gutter: spacing.lg,
  /** Vertical space between screen sections */
  sectionGap: spacing.xxl,
  /** Space between a section heading and its content, and between cards */
  itemGap: spacing.md,
} as const;

export const shadow = {
  card: "0 1px 2px rgba(28, 37, 48, 0.06)",
  raised: "0 8px 24px rgba(28, 37, 48, 0.12)",
  button: "0 2px 4px rgba(28, 37, 48, 0.08)",
  accent: "0 2px 4px rgba(28, 37, 48, 0.08)",
} as const;

/** Minimum touch target (iOS HIG). */
export const touchTarget = 44;

type TextStyleToken = {
  fontFamily?: string;
  fontSize: number;
  fontWeight: "400" | "500" | "600" | "700" | "800";
  letterSpacing?: number;
  lineHeight?: number;
};

export const type = {
  /** Brand wordmark logo font */
  logo: { fontFamily: fonts.logo, fontSize: 24, fontWeight: "600" },
  /** Large screen titles (iOS Large Title). Not in the Figma scale; prefer `hero`. */
  display: { fontFamily: fonts.sansBold, fontSize: 34, fontWeight: "700", letterSpacing: -0.6, lineHeight: 41 },
  /** Figma Text/Display · 28 — hero numbers, card prices */
  hero: { fontFamily: fonts.sansBold, fontSize: 28, fontWeight: "700", lineHeight: 34 },
  /** Figma Text/Title · 22 — screen and sheet titles */
  title: { fontFamily: fonts.sansBold, fontSize: 22, fontWeight: "700", lineHeight: 28 },
  /** Figma Text/Heading L · 18 — card titles, prices */
  headingL: { fontFamily: fonts.sansBold, fontSize: 18, fontWeight: "700", lineHeight: 24 },
  /** Figma Text/Heading · 17 — section headings */
  heading: { fontFamily: fonts.sansSemiBold, fontSize: 17, fontWeight: "600", lineHeight: 24 },
  /** Figma Text/Body L Strong · 16 — card titles, bold labels, large buttons */
  emphasis: { fontFamily: fonts.sansSemiBold, fontSize: 16, fontWeight: "600", lineHeight: 22 },
  /** Figma Text/Body L · 16 — regular body text, field values */
  body: { fontFamily: fonts.sansRegular, fontSize: 16, fontWeight: "400", lineHeight: 22 },
  /** Figma Text/Body M · 15 — secondary text */
  label: { fontFamily: fonts.sansMedium, fontSize: 15, fontWeight: "500", lineHeight: 20 },
  /** Figma Text/Body M Strong · 15 */
  labelStrong: { fontFamily: fonts.sansSemiBold, fontSize: 15, fontWeight: "600", lineHeight: 20 },
  /** Figma Text/Label M · 14 — field labels, chips, segments, small buttons */
  labelM: { fontFamily: fonts.sansSemiBold, fontSize: 14, fontWeight: "600", lineHeight: 20 },
  /** Figma Text/Label · 13 — dense semibold labels */
  labelS: { fontFamily: fonts.sansSemiBold, fontSize: 13, fontWeight: "600", lineHeight: 18 },
  /** Figma Text/Body S · 13 — captions, metadata */
  caption: { fontFamily: fonts.sansRegular, fontSize: 13, fontWeight: "400", lineHeight: 18 },
  /** Figma Text/Caption · 11 — stat labels, small meta */
  captionXS: { fontFamily: fonts.sansMedium, fontSize: 11, fontWeight: "500", lineHeight: 14 },
  /** Figma Text/Caption Strong · 11 — badges */
  micro: { fontFamily: fonts.sansSemiBold, fontSize: 11, fontWeight: "600", lineHeight: 14 },
  /** Figma Text/Micro · 10 — tab bar labels */
  tiny: { fontFamily: fonts.sansMedium, fontSize: 10, fontWeight: "500", lineHeight: 12 },
  /** Figma Text/Micro Strong · 10 */
  tinyStrong: { fontFamily: fonts.sansBold, fontSize: 10, fontWeight: "700", lineHeight: 12 },
} satisfies Record<string, TextStyleToken>;

export const hitSlop = { top: 8, bottom: 8, left: 8, right: 8 } as const;
