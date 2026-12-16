import * as Haptics from "expo-haptics";
import React from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";

import { CheckDouble, type IconComponent } from "@/components/ui/icons";
import { colors, radius, spacing, type } from "@/theme/tokens";

/**
 * Figma Goal card — selectable role/intent row used in onboarding. Selected: terracotta
 * tint and border, filled icon tile and a double-tick check; idle: white with a square radio.
 */
export function GoalCard({
  title,
  description,
  icon: Icon,
  selected,
  onPress,
}: {
  title: string;
  description?: string;
  icon: IconComponent;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={() => {
        if (Platform.OS !== "web") Haptics.selectionAsync().catch(() => {});
        onPress();
      }}
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      accessibilityLabel={title}
      style={({ pressed }) => [styles.card, selected && styles.cardSelected, pressed && styles.pressed]}
    >
      <View style={[styles.iconTile, selected && styles.iconTileSelected]}>
        <Icon size={20} color={selected ? colors.onAccent : colors.primary} />
      </View>
      <View style={styles.copy}>
        <Text style={styles.title}>{title}</Text>
        {description ? <Text style={styles.desc}>{description}</Text> : null}
      </View>
      {selected ? (
        <View style={styles.radioSelected}>
          <CheckDouble size={20} color={colors.onAccent} />
        </View>
      ) : (
        <View style={styles.radio} />
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.lg,
    borderCurve: "continuous",
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  cardSelected: {
    borderWidth: 1.5,
    borderColor: colors.accent,
    backgroundColor: colors.accentSoft,
  },
  pressed: { opacity: 0.92 },
  iconTile: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    borderCurve: "continuous",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.surfaceSubtle,
  },
  iconTileSelected: { backgroundColor: colors.accent },
  copy: { flex: 1, gap: spacing.xs },
  title: { ...type.emphasis, color: colors.ink },
  desc: { ...type.caption, color: colors.inkMuted },
  radio: {
    width: 22,
    height: 22,
    borderRadius: radius.xxs,
    borderWidth: 1.5,
    borderColor: colors.borderStrong,
  },
  radioSelected: {
    width: 22,
    height: 22,
    borderRadius: radius.xxs,
    backgroundColor: colors.accent,
    alignItems: "center",
    justifyContent: "center",
  },
});
