import React, { useId } from "react";
import { StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";
import Svg, { Defs, LinearGradient, Rect, Stop } from "react-native-svg";

export type GradientStop = { offset: number; color: string; opacity?: number };

/** Top-to-bottom linear gradient (Figma shades and scrims). Fills its box; pointer events pass through. */
export function VerticalGradient({
  stops,
  style,
}: {
  stops: GradientStop[];
  style?: StyleProp<ViewStyle>;
}) {
  const id = `g${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  return (
    <View style={[styles.passThrough, style]}>
      <Svg width="100%" height="100%" preserveAspectRatio="none" style={StyleSheet.absoluteFill}>
        <Defs>
          <LinearGradient id={id} x1="0" y1="0" x2="0" y2="1">
            {stops.map((s, i) => (
              <Stop key={i} offset={s.offset} stopColor={s.color} stopOpacity={s.opacity ?? 1} />
            ))}
          </LinearGradient>
        </Defs>
        <Rect x="0" y="0" width="100%" height="100%" fill={`url(#${id})`} />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({ passThrough: { pointerEvents: "none" } });

/** Figma city/photo tile scrim: transparent until 30%, then ink at 80%. */
export const PHOTO_SCRIM: GradientStop[] = [
  { offset: 0.3, color: "#121726", opacity: 0 },
  { offset: 1, color: "#121726", opacity: 0.8 },
];
