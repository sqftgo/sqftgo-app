import { Image } from "expo-image";
import React, { useState } from "react";
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { VerticalGradient, type GradientStop } from "@/components/ds/Gradient";
import { IconButton } from "@/components/ds/IconButton";
import { NavArrowLeft } from "@/components/ui/icons";
import { colors, spacing, type } from "@/theme/tokens";

/** Figma "Shade" on detail heroes: navy 55% at the top, near-clear at 40%, 85% at the bottom. */
export const HERO_SHADE: GradientStop[] = [
  { offset: 0, color: "#0A1429", opacity: 0.55 },
  { offset: 0.4, color: "#0A1429", opacity: 0.05 },
  { offset: 1, color: "#0A1429", opacity: 0.85 },
];

/**
 * Figma "Photo hero" used by city, venue and profile detail screens: a full-bleed photo under the
 * status bar with a floating back button (Header/Back button) and a title block over the shade.
 * Height excludes the top safe-area inset, so the design's visible photo height is kept on all devices.
 */
export function PhotoHero({
  uri,
  height = 340,
  onBack,
  title,
  subtitle,
  topRight,
  children,
  onPressPhoto,
  style,
}: {
  uri?: string | null;
  height?: number;
  onBack: () => void;
  title?: string;
  subtitle?: string;
  /** Floating actions in the top-right corner (share, save, count). */
  topRight?: React.ReactNode;
  /** Replaces the default title block (badges, ratings). */
  children?: React.ReactNode;
  /** Makes the photo tappable (opens the photo viewer). */
  onPressPhoto?: () => void;
  style?: StyleProp<ViewStyle>;
}) {
  const insets = useSafeAreaInsets();
  const [failed, setFailed] = useState(false);
  return (
    <View style={[styles.hero, { height: height + Math.max(0, insets.top - 47) }, style]}>
      {uri && !failed ? (
        <Image
          source={{ uri }}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
          transition={200}
          onError={() => setFailed(true)}
        />
      ) : null}
      <VerticalGradient stops={HERO_SHADE} style={StyleSheet.absoluteFill} />
      {onPressPhoto ? (
        <Pressable
          onPress={onPressPhoto}
          accessibilityRole="button"
          accessibilityLabel="View photos"
          style={StyleSheet.absoluteFill}
        />
      ) : null}
      <View style={[styles.topRow, { top: Math.max(insets.top, 47) + 7 }]}>
        <IconButton icon={NavArrowLeft} onPress={onBack} accessibilityLabel="Go back" />
        {topRight ? <View style={styles.topRight}>{topRight}</View> : null}
      </View>
      <View style={styles.bottom}>
        {children ?? (
          <>
            {title ? (
              <Text style={styles.title} numberOfLines={2}>
                {title}
              </Text>
            ) : null}
            {subtitle ? (
              <Text style={styles.subtitle} numberOfLines={2}>
                {subtitle}
              </Text>
            ) : null}
          </>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: { width: "100%", backgroundColor: colors.primary, overflow: "hidden" },
  topRow: {
    position: "absolute",
    left: spacing.xl,
    right: spacing.xl,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    pointerEvents: "box-none",
  },
  topRight: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  bottom: { position: "absolute", left: spacing.xl, right: spacing.xl, bottom: 18, gap: 3, pointerEvents: "box-none" },
  title: { ...type.hero, fontSize: 32, lineHeight: 39, color: colors.onPrimary },
  subtitle: { fontFamily: type.body.fontFamily, fontSize: 15, lineHeight: 18, color: colors.onPrimary },
});
