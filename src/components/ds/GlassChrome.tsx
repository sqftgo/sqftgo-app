import { BlurView } from "expo-blur";
import React from "react";
import { Platform, StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { colors } from "@/theme/tokens";

type Edge = "top" | "bottom";

/**
 * Frosted chrome (iOS-style material) for floating headers / footers.
 * Content scrolls underneath; blur + light tint keeps controls readable.
 */
export function GlassChrome({
  edge,
  children,
  style,
}: {
  edge: Edge;
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const insets = useSafeAreaInsets();
  const safePad =
    edge === "top"
      ? { paddingTop: insets.top }
      : { paddingBottom: Math.max(insets.bottom, 8) };

  return (
    <View
      pointerEvents="box-none"
      style={[styles.shell, edge === "top" ? styles.top : styles.bottom, style]}
    >
      <BlurView
        intensity={Platform.OS === "ios" ? 68 : 88}
        tint="light"
        experimentalBlurMethod={Platform.OS === "android" ? "dimezisBlurView" : undefined}
        style={StyleSheet.absoluteFill}
      />
      <View style={styles.frostTint} pointerEvents="none" />
      <View
        pointerEvents="none"
        style={[styles.hairline, edge === "top" ? styles.hairlineBottom : styles.hairlineTop]}
      />
      <View style={safePad}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  shell: {
    position: "absolute",
    left: 0,
    right: 0,
    zIndex: 20,
    overflow: "hidden",
    borderCurve: "continuous",
  },
  top: { top: 0 },
  bottom: { bottom: 0 },
  frostTint: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: Platform.OS === "ios" ? "rgba(255, 255, 255, 0.52)" : "rgba(255, 255, 255, 0.78)",
  },
  hairline: {
    position: "absolute",
    left: 0,
    right: 0,
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.border,
    opacity: 0.65,
  },
  hairlineBottom: { bottom: 0 },
  hairlineTop: { top: 0 },
});