import { Image } from "expo-image";
import * as Haptics from "expo-haptics";
import React from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";

import { Check } from "@/components/ui/icons";
import { colors, radius, spacing, type } from "@/theme/tokens";

/** Figma City tile — image thumbnail with label + selected check. */
export function CityTile({
  name,
  image,
  selected,
  onPress,
  width = 111,
  height = 96,
}: {
  name: string;
  image?: string | number | null;
  selected: boolean;
  onPress: () => void;
  width?: number;
  height?: number;
}) {
  return (
    <Pressable
      onPress={() => {
        if (Platform.OS !== "web") Haptics.selectionAsync().catch(() => {});
        onPress();
      }}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={name}
      style={({ pressed }) => [
        styles.tile,
        { width, height },
        selected && styles.tileSelected,
        pressed && { opacity: 0.92 },
      ]}
    >
      {image ? (
        <Image
          source={typeof image === "number" ? image : { uri: image }}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
          transition={150}
        />
      ) : (
        <View style={[StyleSheet.absoluteFill, styles.fallback]} />
      )}
      <View style={styles.scrim} />
      {selected ? (
        <View style={styles.check}>
          <Check size={14} color={colors.onAccent} />
        </View>
      ) : null}
      <View style={styles.labelPill}>
        <Text style={styles.label} numberOfLines={1}>
          {name}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tile: {
    borderRadius: radius.md,
    borderCurve: "continuous",
    overflow: "hidden",
    borderWidth: 2,
    borderColor: "transparent",
  },
  tileSelected: { borderColor: colors.accent },
  fallback: { backgroundColor: colors.surfaceSubtle },
  scrim: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(28, 37, 48, 0.28)",
  },
  check: {
    position: "absolute",
    top: 8,
    right: 8,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: colors.accent,
    alignItems: "center",
    justifyContent: "center",
  },
  labelPill: {
    position: "absolute",
    left: 8,
    bottom: 8,
    right: 8,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radius.full,
    backgroundColor: "rgba(28, 37, 48, 0.72)",
    alignSelf: "flex-start",
  },
  label: { ...type.caption, color: colors.onPrimary, fontFamily: "Inter_600SemiBold", fontWeight: "600" },
});
