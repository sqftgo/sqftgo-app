import React from "react";
import { StyleSheet, Text, View } from "react-native";

import { colors, radius, type } from "@/theme/tokens";

/**
 * Figma 05 · Badge tones: Info (navy tint), Warning, Success, Brand (solid terracotta),
 * Neutral (white — `light`, for use over photos). `neutral` is the on-surface grey variant,
 * `danger` and `accent` cover states the library doesn't draw.
 */
export type BadgeTone = "neutral" | "light" | "info" | "success" | "warning" | "danger" | "accent" | "brand";

const TONES: Record<BadgeTone, { bg: string; fg: string }> = {
  neutral: { bg: colors.surfaceSubtle, fg: colors.inkSecondary },
  light: { bg: colors.surface, fg: colors.ink },
  info: { bg: colors.primarySoft, fg: colors.primary },
  brand: { bg: colors.accent, fg: colors.onAccent },
  success: { bg: colors.successSoft, fg: colors.success },
  warning: { bg: colors.warningSoft, fg: colors.warning },
  danger: { bg: colors.dangerSoft, fg: colors.danger },
  accent: { bg: colors.accentSoft, fg: colors.accent },
};

/** Maps any status string used across listings, visits, inquiries, KYC and bookings to a tone. */
export function toneForStatus(status: string): BadgeTone {
  const s = status.toLowerCase();
  if (["active", "approved", "confirmed", "completed", "verified", "paid"].includes(s)) return "success";
  if (["pending", "pending review", "pending approval", "submitted", "new"].includes(s)) return "warning";
  if (["rejected", "cancelled", "suspended", "failed", "expired"].includes(s)) return "danger";
  if (["sold", "rented"].includes(s)) return "info";
  return "neutral";
}

export function StatusBadge({ label, tone }: { label: string; tone?: BadgeTone }) {
  const t = TONES[tone ?? toneForStatus(label)];
  return (
    <View style={[styles.badge, { backgroundColor: t.bg }]} accessibilityLabel={`Status: ${label}`}>
      <Text style={[styles.text, { color: t.fg }]} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.full,
  },
  text: { ...type.micro },
});
