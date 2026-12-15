import React from "react";
import { Pressable, StyleSheet, Text } from "react-native";

import { Search } from "@/components/ui/icons";
import { colors, radius, shadow, spacing, type } from "@/theme/tokens";

/** Looks like the search bar, but opens the screen that does the searching. */
export function SearchEntry({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="search"
      accessibilityLabel={label}
      style={({ pressed }) => [styles.field, pressed && styles.pressed]}
    >
      <Search size={17} color={colors.inkMuted} />
      <Text style={styles.label} numberOfLines={1}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  field: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    height: 46,
    paddingHorizontal: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderCurve: "continuous",
    borderWidth: 1,
    borderColor: colors.borderStrong,
    boxShadow: shadow.card,
  },
  pressed: { backgroundColor: colors.surfaceSubtle },
  label: { ...type.body, color: colors.inkMuted, flex: 1 },
});
