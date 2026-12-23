import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { GlassBackButton } from "@/components/ds/GlassBackButton";
import { colors, fonts, radius, spacing, type } from "@/theme/tokens";

export type AppHeaderType = "brand" | "title" | "back" | "step" | "home";

/**
 * Figma "App header" (Navigation row, 56 tall under the status bar): white surface with a
 * bottom border, bordered 44pt back button, centered title / brand / step progress, and an
 * optional trailing text action (Skip, Sign in).
 */
export function AppHeader({
  type = "title",
  title,
  subtitle,
  onBack,
  progress,
  actionLabel,
  onAction,
  right,
  /** When true, no opaque bar — parent supplies GlassChrome / blur. */
  chromeless = false,
}: {
  type?: AppHeaderType;
  title?: string;
  subtitle?: string;
  onBack?: () => void;
  progress?: { step: number; total: number };
  actionLabel?: string;
  onAction?: () => void;
  right?: React.ReactNode;
  chromeless?: boolean;
}) {
  const insets = useSafeAreaInsets();
  const showBack = Boolean(onBack);
  const wrapStyle = chromeless ? styles.wrapChromeless : [styles.wrap, { paddingTop: insets.top }];

  if (type === "back") {
    return (
      <View style={wrapStyle}>
        <View style={styles.backRow}>
          {onBack ? <GlassBackButton onPress={onBack} /> : null}
          <View style={styles.backHeading}>
            {title ? (
              <Text style={styles.backTitle} numberOfLines={1} accessibilityRole="header">
                {title}
              </Text>
            ) : null}
            {subtitle ? <Text style={styles.backSubtitle}>{subtitle}</Text> : null}
          </View>
          {right ??
            (actionLabel ? (
              <Pressable onPress={onAction} hitSlop={8} accessibilityRole="button">
                <Text style={styles.action}>{actionLabel}</Text>
              </Pressable>
            ) : null)}
        </View>
      </View>
    );
  }

  return (
    <View style={wrapStyle}>
      <View style={styles.row}>
        <View style={styles.side}>
          {showBack ? (
            <GlassBackButton onPress={onBack!} />
          ) : type === "home" ? (
            <Text style={styles.brand}>SqftGo</Text>
          ) : null}
        </View>

        <View style={styles.center}>
          {type === "step" && progress ? (
            <View
              style={styles.progress}
              accessibilityRole="progressbar"
              accessibilityLabel={`Step ${progress.step} of ${progress.total}`}
            >
              {Array.from({ length: progress.total }).map((_, i) => (
                <View
                  key={i}
                  style={[styles.segment, i < progress.step && styles.segmentActive]}
                />
              ))}
            </View>
          ) : title ? (
            <>
              <Text style={styles.title} numberOfLines={1}>
                {title}
              </Text>
              {subtitle ? (
                <Text style={styles.subtitle} numberOfLines={1}>
                  {subtitle}
                </Text>
              ) : null}
            </>
          ) : type === "brand" ? (
            <Text style={styles.brand}>SqftGo</Text>
          ) : null}
        </View>

        <View style={[styles.side, styles.sideEnd]}>
          {right ??
            (actionLabel ? (
              <Pressable onPress={onAction} hitSlop={8} accessibilityRole="button">
                <Text style={styles.action}>{actionLabel}</Text>
              </Pressable>
            ) : null)}
        </View>
      </View>
    </View>
  );
}

const BACK_SLOT = 34;

const styles = StyleSheet.create({
  wrap: {
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  row: {
    height: 56,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
  },
  side: { width: 52, minHeight: BACK_SLOT, justifyContent: "center", alignItems: "flex-start" },
  sideEnd: { alignItems: "flex-end" },
  wrapChromeless: {
    backgroundColor: "transparent",
  },
  brand: { fontFamily: fonts.logo, fontSize: 22, fontWeight: "600", color: colors.primary },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  progress: { flexDirection: "row", gap: 4, height: 4, alignSelf: "stretch" },
  segment: { flex: 1, height: 4, borderRadius: 2, backgroundColor: colors.border },
  segmentActive: { backgroundColor: colors.primary },
  title: { ...type.heading, color: colors.ink, textAlign: "center" },
  subtitle: { ...type.captionXS, color: colors.inkMuted, textAlign: "center" },
  action: { ...type.labelStrong, color: colors.inkSecondary, textAlign: "right" },
  backRow: {
    height: 64,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    paddingHorizontal: spacing.xl,
  },
  backHeading: { flex: 1, gap: 1 },
  backTitle: { ...type.headingL, color: colors.ink },
  backSubtitle: { ...type.caption, color: colors.inkMuted },
});