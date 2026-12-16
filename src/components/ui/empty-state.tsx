import React from "react";
import { StyleSheet, Text, View } from "react-native";
import type { LucideIcon } from "@/components/ui/icons";

import { Button } from "@/components/ds/Button";
import { colors, radius, spacing, type } from "@/theme/tokens";

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
  /** Tighter padding for embedding inside a section (e.g. home rails). */
  compact?: boolean;
  /** Draw the bordered surface from Figma Block/Empty state (for use inside scroll content). */
  card?: boolean;
}

/** Figma 10 · Block/Empty state — teaches the user what belongs here and how to fill it. */
export function EmptyState({ icon: Icon, title, message, actionLabel, onAction, compact, card }: EmptyStateProps) {
  return (
    <View
      style={[
        styles.wrap,
        { paddingVertical: card ? 36 : compact ? spacing.xl : spacing.xxl * 2 },
        card && styles.card,
      ]}
    >
      <View style={styles.tile}>
        <Icon size={32} color={colors.accent} />
      </View>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.message}>{message}</Text>
      {actionLabel && onAction ? <Button label={actionLabel} size="md" onPress={onAction} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: "center", paddingHorizontal: spacing.xxl, gap: spacing.md },
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.card,
    borderCurve: "continuous",
  },
  tile: {
    width: 72,
    height: 72,
    borderRadius: radius.full,
    backgroundColor: colors.accentSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  title: { ...type.heading, color: colors.ink, textAlign: "center" },
  message: { ...type.label, color: colors.inkMuted, textAlign: "center", maxWidth: 300 },
});
