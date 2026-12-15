import * as Haptics from "expo-haptics";
import React from "react";
import { Platform, Pressable, StyleSheet } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";

import { colors } from "@/theme/tokens";

const TRACK_W = 46;
const TRACK_H = 28;
const KNOB = 22;
const PAD = 3;

/** Figma Toggle — On/Off switch used in provider services & availability. */
export function Toggle({
  value,
  onChange,
  disabled = false,
  accessibilityLabel,
}: {
  value: boolean;
  onChange: (next: boolean) => void;
  disabled?: boolean;
  accessibilityLabel?: string;
}) {
  const offset = useSharedValue(value ? TRACK_W - KNOB - PAD * 2 : 0);

  React.useEffect(() => {
    offset.value = withTiming(value ? TRACK_W - KNOB - PAD * 2 : 0, { duration: 160 });
  }, [value, offset]);

  const knobStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: offset.value }],
  }));

  return (
    <Pressable
      disabled={disabled}
      onPress={() => {
        if (Platform.OS !== "web") Haptics.selectionAsync().catch(() => {});
        onChange(!value);
      }}
      accessibilityRole="switch"
      accessibilityState={{ checked: value, disabled }}
      accessibilityLabel={accessibilityLabel}
      style={[styles.track, value && styles.trackOn, disabled && styles.disabled]}
      hitSlop={6}
    >
      <Animated.View style={[styles.knob, knobStyle]} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  track: {
    width: TRACK_W,
    height: TRACK_H,
    borderRadius: TRACK_H / 2,
    backgroundColor: colors.borderStrong,
    padding: PAD,
    justifyContent: "center",
  },
  trackOn: { backgroundColor: colors.accent },
  knob: {
    width: KNOB,
    height: KNOB,
    borderRadius: KNOB / 2,
    backgroundColor: colors.surface,
  },
  disabled: { opacity: 0.5 },
});
