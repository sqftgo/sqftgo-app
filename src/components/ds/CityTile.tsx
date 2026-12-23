import { Image, type ImageProps } from "expo-image";
import * as Haptics from "expo-haptics";
import React, { useMemo } from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";

import { PHOTO_SCRIM, VerticalGradient } from "@/components/ds/Gradient";
import { CheckDouble } from "@/components/ui/icons";
import { toExpoImageSource } from "@/lib/image-source";
import { colors, radius, type } from "@/theme/tokens";

/**
 * Figma City tile (111×96): photo with a bottom scrim and an 11pt label. Selected adds a 3pt
 * terracotta border and a double-tick badge. Cities without a photo show navy.
 * `cropTop` reproduces Figma's zoomed top crop for photos that need it.
 */
export function CityTile({
  name,
  image,
  selected,
  onPress,
  width = 111,
  height = 96,
  cropTop = false,
}: {
  name: string;
  image?: string | number | null;
  selected: boolean;
  onPress: () => void;
  width?: number;
  height?: number;
  cropTop?: boolean;
}) {
  const source = useMemo(() => toExpoImageSource(image), [image]);

  return (
    <Pressable
      onPress={() => {
        if (Platform.OS !== "web") Haptics.selectionAsync().catch(() => {});
        onPress();
      }}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={name}
      style={({ pressed }) => [styles.tile, { width, height }, pressed && styles.pressed]}
    >
      {source ? (
        <Image
          source={source as ImageProps["source"]}
          style={cropTop ? styles.cropTop : StyleSheet.absoluteFill}
          contentFit="cover"
          transition={150}
        />
      ) : null}
      <VerticalGradient stops={PHOTO_SCRIM} style={StyleSheet.absoluteFill} />
      <Text style={[styles.label, selected && styles.labelSelected]} numberOfLines={1}>
        {name}
      </Text>
      {selected ? (
        <>
          <View style={styles.selectedRing} />
          <View style={styles.check}>
            <CheckDouble size={20} color={colors.onAccent} />
          </View>
        </>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tile: {
    borderRadius: radius.lg,
    borderCurve: "continuous",
    overflow: "hidden",
    backgroundColor: colors.primary,
  },
  pressed: { opacity: 0.92 },
  cropTop: {
    position: "absolute",
    top: 0,
    left: "-34.02%",
    width: "168.04%",
    height: "181.82%",
  },
  selectedRing: {
    ...StyleSheet.absoluteFill,
    pointerEvents: "none",
    borderRadius: radius.lg,
    borderCurve: "continuous",
    borderWidth: 3,
    borderColor: colors.accent,
  },
  label: {
    ...type.micro,
    lineHeight: 20,
    color: colors.onPrimary,
    position: "absolute",
    left: 10,
    right: 6,
    bottom: 10,
  },
  labelSelected: { left: 7, right: 36 },
  check: {
    position: "absolute",
    right: 11,
    bottom: 9,
    width: 22,
    height: 22,
    borderRadius: radius.xxs,
    backgroundColor: colors.accent,
    alignItems: "center",
    justifyContent: "center",
  },
});
