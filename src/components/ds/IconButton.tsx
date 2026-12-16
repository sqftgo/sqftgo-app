import * as Haptics from "expo-haptics";
import React from "react";
import { Platform, Pressable, StyleSheet, type StyleProp, type ViewStyle } from "react-native";

import type { IconComponent } from "@/components/ui/icons";
import { colors, radius, touchTarget } from "@/theme/tokens";

type Variant = "surface" | "ghost" | "navy" | "accent" | "glass";

const VARIANTS: Record<Variant, { bg: string; bgPressed: string; fg: string; border?: string }> = {
  surface: { bg: colors.surface, bgPressed: colors.surfaceSubtle, fg: colors.ink, border: colors.border },
  ghost: { bg: "transparent", bgPressed: colors.surfaceSubtle, fg: colors.ink },
  navy: { bg: colors.primarySoft, bgPressed: colors.primaryBorder, fg: colors.primary },
  accent: { bg: colors.accentSoft, bgPressed: colors.accentBorder, fg: colors.accent },
  /** Translucent tile on the navy header. */
  glass: { bg: "rgba(255,255,255,0.14)", bgPressed: "rgba(255,255,255,0.24)", fg: colors.onPrimary },
};

/** Figma Button/Icon — square icon control for filters, close, notifications. */
export function IconButton({
  icon: Icon,
  onPress,
  variant = "surface",
  size = touchTarget,
  accessibilityLabel,
  style,
  disabled,
}: {
  icon: IconComponent;
  onPress?: () => void;
  variant?: Variant;
  size?: number;
  accessibilityLabel: string;
  style?: StyleProp<ViewStyle>;
  disabled?: boolean;
}) {
  const v = VARIANTS[variant];
  return (
    <Pressable
      onPress={() => {
        if (disabled) return;
        if (Platform.OS !== "web") Haptics.selectionAsync().catch(() => {});
        onPress?.();
      }}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      hitSlop={Math.max(0, (touchTarget - size) / 2)}
      style={({ pressed }) => [
        styles.base,
        {
          width: size,
          height: size,
          borderRadius: Math.min(radius.md, size / 3),
          backgroundColor: pressed ? v.bgPressed : v.bg,
          borderWidth: v.border ? 1 : 0,
          borderColor: v.border,
          opacity: disabled ? 0.5 : 1,
        },
        style,
      ]}
    >
      <Icon size={Math.round(size * 0.45)} color={v.fg} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: "center",
    justifyContent: "center",
    borderCurve: "continuous",
  },
});
