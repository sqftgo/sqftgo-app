import * as Haptics from "expo-haptics";
import React from "react";
import {
  ActivityIndicator,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from "react-native";

import type { IconComponent } from "@/components/ui/icons";
import { colors, radius, spacing, touchTarget, type } from "@/theme/tokens";

/**
 * Figma 04 · Buttons:
 * - `primary`   → Button/Primary (terracotta fill)
 * - `secondary` → Button/Secondary, Button/Small Style=Outline
 * - `tinted`    → Button/Small Style=Tinted (terracotta tint)
 * - `tertiary`  → Button/Small Style=Ghost
 * - `destructive` → danger tint (not in the library; for irreversible actions)
 */
export type ButtonVariant = "primary" | "secondary" | "tinted" | "tertiary" | "destructive";
/** lg = 52 (Primary/Secondary), md = 44 (inline CTAs), sm = 40 (Button/Small). */
export type ButtonSize = "sm" | "md" | "lg";

const HEIGHT: Record<ButtonSize, number> = { sm: 40, md: touchTarget, lg: 52 };
const RADIUS: Record<ButtonSize, number> = { sm: radius.md, md: radius.lg, lg: radius.lg };

export interface ButtonProps {
  label: string;
  onPress?: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: IconComponent;
  /** Icon after the label, e.g. ArrowRight on Button/Secondary. */
  trailingIcon?: IconComponent;
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  style?: StyleProp<ViewStyle>;
  accessibilityHint?: string;
  /** Light impact haptic on press (default true for primary). */
  haptic?: boolean;
}

const VARIANTS: Record<
  ButtonVariant,
  { bg: string; bgPressed: string; fg: string; border: string }
> = {
  primary: { bg: colors.accent, bgPressed: colors.accentPressed, fg: colors.onAccent, border: colors.accent },
  secondary: { bg: colors.surface, bgPressed: colors.surfaceSubtle, fg: colors.ink, border: colors.borderStrong },
  tinted: { bg: colors.accentSoft, bgPressed: colors.accentBorder, fg: colors.accent, border: "transparent" },
  tertiary: { bg: "transparent", bgPressed: colors.accentSoft, fg: colors.accent, border: "transparent" },
  destructive: { bg: colors.dangerSoft, bgPressed: "rgba(194, 65, 45, 0.16)", fg: colors.danger, border: "transparent" },
};

export function Button({
  label,
  onPress,
  variant = "primary",
  size = "lg",
  icon: Icon,
  trailingIcon: TrailingIcon,
  loading = false,
  disabled = false,
  fullWidth = false,
  style,
  accessibilityHint,
  haptic,
}: ButtonProps) {
  const v = VARIANTS[variant];
  const inactive = disabled || loading;
  const height = HEIGHT[size];

  const handlePress = () => {
    if (inactive) return;
    if ((haptic ?? variant === "primary") && Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    }
    onPress?.();
  };

  return (
    <Pressable
      onPress={handlePress}
      disabled={inactive}
      hitSlop={size === "sm" ? (touchTarget - HEIGHT.sm) / 2 : undefined}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: inactive, busy: loading }}
      style={({ pressed }) => [
        styles.base,
        {
          height,
          backgroundColor: pressed ? v.bgPressed : v.bg,
          borderColor: v.border,
          opacity: disabled ? 0.45 : 1,
          paddingHorizontal: size === "lg" ? spacing.lg : spacing.md,
          borderRadius: RADIUS[size],
        },
        fullWidth && styles.full,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={v.fg} />
      ) : (
        <View style={styles.row}>
          {Icon ? <Icon size={size === "lg" ? 20 : 16} color={v.fg} strokeWidth={2} /> : null}
          <Text style={[size === "lg" ? type.emphasis : type.labelM, { color: v.fg }]} numberOfLines={1}>
            {label}
          </Text>
          {TrailingIcon ? <TrailingIcon size={size === "lg" ? 20 : 16} color={v.fg} strokeWidth={2} /> : null}
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: radius.lg,
    borderCurve: "continuous",
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  full: { alignSelf: "stretch" },
  row: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
});
