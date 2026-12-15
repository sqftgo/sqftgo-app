import React from "react";
import { StyleSheet, View } from "react-native";

import { colors, radius } from "@/theme/tokens";

/** Figma onboarding progress — active elongated pill + idle dots. */
export function ProgressDots({
  total,
  index,
  activeColor = colors.onPrimary,
  idleColor = "rgba(255,255,255,0.35)",
}: {
  total: number;
  index: number;
  activeColor?: string;
  idleColor?: string;
}) {
  return (
    <View
      style={styles.row}
      accessibilityRole="progressbar"
      accessibilityLabel={`Step ${index + 1} of ${total}`}
    >
      {Array.from({ length: total }).map((_, i) => {
        const active = i === index;
        return (
          <View
            key={i}
            style={[
              styles.dot,
              active ? styles.active : styles.idle,
              { backgroundColor: active ? activeColor : idleColor },
            ]}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 6 },
  dot: { height: 6, borderRadius: radius.full },
  active: { width: 28 },
  idle: { width: 8 },
});
