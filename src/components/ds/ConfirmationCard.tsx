import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import type { IconComponent } from "@/components/ui/icons";
import { colors, radius, spacing, type } from "@/theme/tokens";

/**
 * Figma "Confirmation" card (Booking request sent / Venue enquiry sent): tinted icon tile,
 * heading, muted body and a compact primary action.
 */
export function ConfirmationCard({
  icon: Icon,
  title,
  message,
  actionLabel,
  onAction,
}: {
  icon: IconComponent;
  title: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <View style={styles.card}>
      <View style={styles.tile}>
        <Icon size={32} color={colors.accent} />
      </View>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.message}>{message}</Text>
      {actionLabel && onAction ? (
        <Pressable
          onPress={onAction}
          accessibilityRole="button"
          accessibilityLabel={actionLabel}
          style={({ pressed }) => [styles.action, pressed && styles.actionPressed]}
        >
          <Text style={styles.actionText} numberOfLines={1}>
            {actionLabel}
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    alignItems: "center",
    gap: spacing.md,
    paddingHorizontal: spacing.xxl,
    paddingVertical: 36,
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    borderCurve: "continuous",
    borderWidth: 1,
    borderColor: colors.border,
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
  message: { ...type.label, color: colors.inkMuted, textAlign: "center" },
  action: {
    height: 44,
    paddingHorizontal: spacing.md,
    borderRadius: radius.lg,
    borderCurve: "continuous",
    backgroundColor: colors.accent,
    alignItems: "center",
    justifyContent: "center",
  },
  actionPressed: { backgroundColor: colors.accentPressed },
  actionText: { ...type.labelM, color: colors.onAccent },
});
