import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ChevronLeft } from "@/components/ui/icons";
import { colors, fonts, spacing, touchTarget, type } from "@/theme/tokens";

export type AppHeaderType = "brand" | "title" | "back" | "step" | "home";

/**
 * Figma App header variants used across onboarding & auth.
 * Prefer ScreenNavbar for in-app tab screens; use this for branded flows.
 */
export function AppHeader({
  type = "title",
  title,
  subtitle,
  stepLabel,
  onBack,
  right,
  transparent,
  light,
}: {
  type?: AppHeaderType;
  title?: string;
  subtitle?: string;
  stepLabel?: string;
  onBack?: () => void;
  right?: React.ReactNode;
  transparent?: boolean;
  /** Light text for photo backgrounds. */
  light?: boolean;
}) {
  const insets = useSafeAreaInsets();
  const fg = light ? colors.onPrimary : colors.ink;
  const muted = light ? colors.onPrimaryMuted : colors.inkMuted;

  return (
    <View
      style={[
        styles.wrap,
        { paddingTop: Math.max(insets.top, spacing.sm) },
        !transparent && styles.solid,
      ]}
    >
      <View style={styles.row}>
        {type === "brand" || (type === "home" && !onBack) ? (
          <Text style={[styles.brand, { color: fg }]}>SqftGo</Text>
        ) : onBack || type === "back" || type === "step" || type === "title" ? (
          <Pressable
            onPress={onBack}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="Go back"
            style={styles.backBtn}
          >
            <ChevronLeft size={20} color={fg} />
          </Pressable>
        ) : (
          <View style={styles.backBtn} />
        )}

        <View style={styles.center}>
          {type === "step" && stepLabel ? (
            <Text style={[styles.step, { color: muted }]}>{stepLabel}</Text>
          ) : null}
          {title && type !== "brand" ? (
            <Text style={[styles.title, { color: fg }]} numberOfLines={1}>
              {title}
            </Text>
          ) : null}
          {subtitle ? (
            <Text style={[styles.subtitle, { color: muted }]} numberOfLines={1}>
              {subtitle}
            </Text>
          ) : null}
        </View>

        <View style={styles.right}>{right ?? <View style={styles.backBtn} />}</View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingHorizontal: spacing.lg, paddingBottom: spacing.sm },
  solid: { backgroundColor: colors.bg },
  row: { flexDirection: "row", alignItems: "center", minHeight: touchTarget },
  backBtn: {
    width: touchTarget,
    height: touchTarget,
    alignItems: "center",
    justifyContent: "center",
  },
  brand: { fontFamily: fonts.logo, fontSize: 22, fontWeight: "600" },
  center: { flex: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: spacing.sm },
  title: { ...type.heading, textAlign: "center" },
  subtitle: { ...type.caption, textAlign: "center" },
  step: { ...type.micro, textAlign: "center", marginBottom: 2 },
  right: { minWidth: touchTarget, alignItems: "flex-end" },
});
