import React from "react";
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import type { IconComponent } from "@/components/ui/icons";
import { colors, radius, spacing, type } from "@/theme/tokens";

/* Figma 10 · New blocks and 12 · Role headers and actions. */

/** Figma Block/Stat tile: dot + caption label, Title-sized value. */
export function StatTile({
  label,
  value,
  dotColor,
  hint,
  onPress,
  style,
}: {
  label: string;
  value: string | number;
  /** Status colour for the dot; omit to hide the dot. */
  dotColor?: string;
  /** Optional caption under the value. */
  hint?: string;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole={onPress ? "button" : undefined}
      accessibilityLabel={`${label}, ${value}${hint ? `, ${hint}` : ""}`}
      style={({ pressed }) => [styles.statTile, pressed && styles.pressedSurface, style]}
    >
      <View style={styles.statHead}>
        {dotColor ? <View style={[styles.dot, { backgroundColor: dotColor }]} /> : null}
        <Text style={styles.statLabel} numberOfLines={1}>
          {label}
        </Text>
      </View>
      <Text style={styles.statValue} numberOfLines={1} adjustsFontSizeToFit>
        {value}
      </Text>
      {hint ? <Text style={styles.statHint}>{hint}</Text> : null}
    </Pressable>
  );
}

/** Row of equal-width stat tiles; `wrap` lays them out two per row. */
export function StatTileRow({ children, wrap }: { children: React.ReactNode; wrap?: boolean }) {
  return <View style={[styles.statRow, wrap && styles.statWrap]}>{children}</View>;
}

/** Figma Block/Highlight tile — icon + label on a navy surface. */
export function HighlightTile({
  icon: Icon,
  label,
  onPress,
  style,
}: {
  icon: IconComponent;
  label: string;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole={onPress ? "button" : undefined}
      accessibilityLabel={label}
      style={({ pressed }) => [styles.highlight, pressed && { backgroundColor: colors.onPrimaryFillStrong }, style]}
    >
      <Icon size={20} color={colors.onPrimary} />
      <Text style={styles.highlightLabel} numberOfLines={1}>
        {label}
      </Text>
    </Pressable>
  );
}

/** Figma Block/Bottom action bar — sticky footer with one or two actions, safe-area aware. */
export function BottomActionBar({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.actionBar, { paddingBottom: Math.max(insets.bottom, spacing.md) }, style]}>{children}</View>
  );
}

/** Figma Quick action — 56 icon box with a caption below. */
export function QuickAction({
  icon: Icon,
  label,
  onPress,
  badge,
}: {
  icon: IconComponent;
  label: string;
  onPress: () => void;
  badge?: number;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={badge ? `${label}, ${badge} new` : label}
      style={styles.quick}
    >
      {({ pressed }) => (
        <>
          <View style={[styles.quickBox, pressed && styles.pressedSurface]}>
            <Icon size={24} color={colors.ink} />
            {badge ? (
              <View style={styles.quickBadge}>
                <Text style={styles.quickBadgeText}>{badge > 99 ? "99+" : badge}</Text>
              </View>
            ) : null}
          </View>
          <Text style={styles.quickLabel} numberOfLines={1}>
            {label}
          </Text>
        </>
      )}
    </Pressable>
  );
}

/** Figma Hero/Overview — navy role dashboard header with a summary card and three stats. */
export function HeroOverview({
  eyebrow,
  title,
  headerAction,
  cardLabel,
  bigValue,
  actionLabel,
  onAction,
  helper,
  progress,
  stats,
  topInset = 0,
}: {
  eyebrow?: string;
  title: string;
  /** Usually an IconButton (notifications). */
  headerAction?: React.ReactNode;
  cardLabel: string;
  bigValue: string | number;
  actionLabel?: string;
  onAction?: () => void;
  helper?: string;
  /** 0–1; shows the progress bar when set. */
  progress?: number;
  stats?: { label: string; value: string | number }[];
  /** Safe-area top inset when the hero runs under the status bar. */
  topInset?: number;
}) {
  return (
    <View style={[styles.hero, { paddingTop: topInset + spacing.md }]}>
      <View style={styles.heroGreeting}>
        <View style={{ flex: 1, minWidth: 0 }}>
          {eyebrow ? (
            <Text style={styles.heroEyebrow} numberOfLines={1}>
              {eyebrow}
            </Text>
          ) : null}
          <Text style={styles.heroTitle} numberOfLines={1} accessibilityRole="header">
            {title}
          </Text>
        </View>
        {headerAction}
      </View>
      <View style={styles.heroCard}>
        <View style={styles.heroCardTop}>
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text style={styles.heroCardLabel}>{cardLabel}</Text>
            <Text style={styles.heroBig} numberOfLines={1} adjustsFontSizeToFit>
              {bigValue}
            </Text>
          </View>
          {actionLabel && onAction ? (
            <Pressable
              onPress={onAction}
              accessibilityRole="button"
              style={({ pressed }) => [styles.heroAction, pressed && { backgroundColor: colors.accentPressed }]}
            >
              <Text style={styles.heroActionText}>{actionLabel}</Text>
            </Pressable>
          ) : null}
        </View>
        {progress != null ? (
          <View style={styles.heroTrack}>
            <View style={[styles.heroFill, { width: `${Math.round(Math.min(1, Math.max(0, progress)) * 100)}%` }]} />
          </View>
        ) : null}
        {helper ? <Text style={styles.heroHelper}>{helper}</Text> : null}
        {stats?.length ? (
          <View style={styles.heroStats}>
            {stats.map((s) => (
              <View key={s.label} style={styles.heroStat}>
                <Text style={styles.heroStatValue} numberOfLines={1}>
                  {s.value}
                </Text>
                <Text style={styles.heroStatLabel} numberOfLines={1}>
                  {s.label}
                </Text>
              </View>
            ))}
          </View>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  pressedSurface: { backgroundColor: colors.surfaceSubtle },

  statRow: { flexDirection: "row", gap: spacing.sm },
  statWrap: { flexWrap: "wrap" },
  statTile: {
    flexGrow: 1,
    flexBasis: 0,
    minWidth: "45%",
    gap: spacing.xs,
    padding: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: 14,
    borderCurve: "continuous",
    borderWidth: 1,
    borderColor: colors.border,
  },
  statHead: { flexDirection: "row", alignItems: "center", gap: 6 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  statLabel: { ...type.captionXS, color: colors.inkMuted, flexShrink: 1 },
  statValue: { ...type.title, color: colors.ink, fontVariant: ["tabular-nums"] },
  statHint: { ...type.captionXS, color: colors.inkSecondary },

  highlight: {
    flex: 1,
    alignItems: "center",
    gap: spacing.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.md,
    borderRadius: radius.md,
    borderCurve: "continuous",
    backgroundColor: colors.onPrimaryFill,
  },
  highlightLabel: { ...type.labelS, color: colors.onPrimary, textAlign: "center" },

  actionBar: {
    flexDirection: "row",
    gap: spacing.sm,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },

  quick: { alignItems: "center", gap: spacing.sm, minWidth: 64 },
  quickBox: {
    width: 56,
    height: 56,
    borderRadius: 18,
    borderCurve: "continuous",
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  quickBadge: {
    position: "absolute",
    top: -4,
    right: -4,
    minWidth: 18,
    height: 18,
    paddingHorizontal: 4,
    borderRadius: 9,
    backgroundColor: colors.accent,
    alignItems: "center",
    justifyContent: "center",
  },
  quickBadgeText: { ...type.tinyStrong, color: colors.onAccent },
  quickLabel: { ...type.captionXS, fontSize: 12, lineHeight: 16, color: colors.ink },

  hero: {
    gap: 14,
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.xxl,
    backgroundColor: colors.primary,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    borderCurve: "continuous",
  },
  heroGreeting: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  heroEyebrow: { ...type.captionXS, fontSize: 12, lineHeight: 16, color: colors.onPrimaryMuted },
  heroTitle: { ...type.title, fontSize: 26, lineHeight: 32, color: colors.onPrimary },
  heroCard: {
    gap: 14,
    padding: 18,
    borderRadius: 22,
    borderCurve: "continuous",
    borderWidth: 1,
    borderColor: colors.onPrimaryLine,
    backgroundColor: colors.onPrimaryFill,
  },
  heroCardTop: { flexDirection: "row", alignItems: "flex-end", gap: spacing.sm },
  heroCardLabel: { ...type.labelS, fontFamily: "Inter_500Medium", fontWeight: "500", color: colors.onPrimaryMuted },
  heroBig: { fontFamily: "Inter_700Bold", fontWeight: "700", fontSize: 56, lineHeight: 64, color: colors.onPrimary },
  heroAction: {
    paddingHorizontal: 14,
    paddingVertical: spacing.sm,
    borderRadius: 20,
    backgroundColor: colors.accent,
  },
  heroActionText: { ...type.labelS, color: colors.onAccent },
  heroTrack: { height: 8, borderRadius: 4, backgroundColor: "rgba(255, 255, 255, 0.2)", overflow: "hidden" },
  heroFill: { height: 8, borderRadius: 4, backgroundColor: colors.accent },
  heroHelper: { ...type.caption, fontSize: 12, lineHeight: 16, color: colors.onPrimaryMuted },
  heroStats: { flexDirection: "row", gap: 10 },
  heroStat: { flex: 1, gap: 1, padding: 10, borderRadius: 14, backgroundColor: "rgba(255, 255, 255, 0.1)" },
  heroStatValue: { ...type.headingL, color: colors.onPrimary },
  heroStatLabel: { ...type.captionXS, fontFamily: "Inter_400Regular", fontWeight: "400", color: colors.onPrimaryMuted },
});
