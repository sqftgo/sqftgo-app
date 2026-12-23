import { BlurView } from "expo-blur";
import React from "react";
import { Platform, Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";

import { NavArrowLeft, type IconComponent } from "@/components/ui/icons";
import { colors, radius } from "@/theme/tokens";

const SIZE = 34;
const ICON = 18;

export type GlassBackTone = "light" | "onNavy";

/**
 * Compact frosted icon control — matches back button styling on navy and light headers.
 */
export function GlassIconButton({
  icon: Icon,
  onPress,
  tone = "light",
  accessibilityLabel,
  style,
  iconSize = ICON,
}: {
  icon: IconComponent;
  onPress: () => void;
  tone?: GlassBackTone;
  accessibilityLabel: string;
  style?: StyleProp<ViewStyle>;
  iconSize?: number;
}) {
  const onNavy = tone === "onNavy";
  const iconColor = onNavy ? colors.onPrimary : colors.inkSecondary;

  return (
    <Pressable
      onPress={onPress}
      hitSlop={10}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      style={({ pressed }) => [styles.outer, style, pressed && styles.pressed]}
    >
      <BlurView
        intensity={Platform.OS === "ios" ? (onNavy ? 24 : 28) : 44}
        tint={onNavy ? "dark" : "light"}
        experimentalBlurMethod={Platform.OS === "android" ? "dimezisBlurView" : undefined}
        style={[styles.blur, onNavy ? styles.blurOnNavy : styles.blurLight]}
      >
        <View
          style={[styles.tint, onNavy ? styles.tintNavy : styles.tintLight]}
          pointerEvents="none"
        />
        <Icon size={iconSize} color={iconColor} strokeWidth={2} />
      </BlurView>
    </Pressable>
  );
}

/**
 * Compact frosted back control — used in Screen navy headers, ScreenNavbar, AppHeader.
 */
export function GlassBackButton({
  onPress,
  tone = "light",
  style,
}: {
  onPress: () => void;
  tone?: GlassBackTone;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <GlassIconButton
      icon={NavArrowLeft}
      onPress={onPress}
      tone={tone}
      accessibilityLabel="Go back"
      style={style}
    />
  );
}

const styles = StyleSheet.create({
  outer: {
    width: SIZE,
    height: SIZE,
  },
  blur: {
    flex: 1,
    borderRadius: radius.sm,
    borderCurve: "continuous",
    overflow: "hidden",
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: "center",
    justifyContent: "center",
  },
  blurLight: {
    borderColor: "rgba(15, 23, 42, 0.1)",
  },
  blurOnNavy: {
    borderColor: "rgba(255, 255, 255, 0.22)",
  },
  tint: {
    ...StyleSheet.absoluteFillObject,
  },
  tintLight: {
    backgroundColor: Platform.OS === "ios" ? "rgba(255, 255, 255, 0.28)" : "rgba(248, 250, 252, 0.65)",
  },
  tintNavy: {
    backgroundColor: "rgba(255, 255, 255, 0.12)",
  },
  pressed: { opacity: 0.88 },
});