import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import type { IconComponent } from "@/components/ui/icons";
import { colors, radius, shadow, spacing, type } from "@/theme/tokens";

export interface CategoryShortcut {
  id: string;
  label: string;
  icon: IconComponent;
  /** Icon colour */
  tint: string;
  accessibilityLabel: string;
  onPress: () => void;
}

/** One row of equal-width shortcuts. Fits five on a 360pt screen. */
export function CategoryStrip({ items }: { items: CategoryShortcut[] }) {
  return (
    <View style={styles.row}>
      {items.map(({ id, label, icon: Icon, tint, accessibilityLabel, onPress }) => (
        <Pressable
          key={id}
          onPress={onPress}
          accessibilityRole="button"
          accessibilityLabel={accessibilityLabel}
          style={({ pressed }) => [styles.item, pressed && styles.pressed]}
        >
          <View style={styles.iconBox}>
            <Icon size={22} color={tint} strokeWidth={2} />
          </View>
          <Text style={styles.label} numberOfLines={1}>
            {label}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row" },
  item: { flex: 1, alignItems: "center", gap: spacing.xs + 2 },
  pressed: { opacity: 0.7 },
  iconBox: {
    width: 52,
    height: 52,
    borderRadius: radius.lg,
    borderCurve: "continuous",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    boxShadow: shadow.card,
  },
  label: { ...type.caption, color: colors.inkSecondary },
});
