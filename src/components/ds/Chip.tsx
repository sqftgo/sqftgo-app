import * as Haptics from "expo-haptics";
import React from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";

import { Check } from "@/components/ui/icons";
import { colors, radius, spacing, type } from "@/theme/tokens";

/** Selectable pill for single or multi choice (filters, amenities, property type). */
export function Chip({
  label,
  selected,
  onPress,
  showCheck,
  /** `solid` = Figma Chip State=Active (navy fill, default); `soft` = terracotta tint for multi-select. */
  emphasis = "solid",
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
  /** Show a check mark when selected (multi-select lists). */
  showCheck?: boolean;
  emphasis?: "soft" | "solid";
}) {
  const solid = emphasis === "solid";
  return (
    <Pressable
      onPress={() => {
        if (Platform.OS !== "web") Haptics.selectionAsync().catch(() => {});
        onPress();
      }}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      hitSlop={{ top: 4, bottom: 4 }}
      style={({ pressed }) => [
        styles.chip,
        selected && (solid ? styles.selectedSolid : styles.selected),
        pressed && styles.pressed,
      ]}
    >
      {showCheck && selected ? (
        <Check size={14} color={solid ? colors.onPrimary : colors.accent} />
      ) : null}
      <Text
        style={[
          styles.label,
          selected && (solid ? styles.labelSelectedSolid : styles.labelSelected),
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

export function ChipGroup<T extends string>({
  options,
  value,
  onChange,
  labelFor,
}: {
  options: readonly T[];
  value: T | null;
  onChange: (next: T) => void;
  labelFor?: (option: T) => string;
}) {
  return (
    <View style={styles.wrap} accessibilityRole="radiogroup">
      {options.map((o) => (
        <Chip key={o} label={labelFor ? labelFor(o) : o} selected={value === o} onPress={() => onChange(o)} />
      ))}
    </View>
  );
}

export function MultiChipGroup({
  options,
  value,
  onChange,
  max,
}: {
  options: readonly string[];
  value: string[];
  onChange: (next: string[]) => void;
  max?: number;
}) {
  const toggle = (o: string) => {
    if (value.includes(o)) onChange(value.filter((v) => v !== o));
    else if (!max || value.length < max) onChange([...value, o]);
  };
  return (
    <View style={styles.wrap}>
      {options.map((o) => (
        <Chip key={o} label={o} selected={value.includes(o)} onPress={() => toggle(o)} showCheck />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
  // Figma 05 · Chip: pill, 16×9 padding, Label M; idle = surface + border, active = navy.
  chip: {
    minHeight: 38,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    paddingHorizontal: spacing.lg,
    paddingVertical: 9,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  selected: { borderColor: colors.accentBorder, backgroundColor: colors.accentSoft },
  selectedSolid: { borderColor: colors.primary, backgroundColor: colors.primary },
  pressed: { opacity: 0.8 },
  label: { ...type.labelM, color: colors.inkSecondary },
  labelSelected: { color: colors.accent },
  labelSelectedSolid: { color: colors.onPrimary },
});
