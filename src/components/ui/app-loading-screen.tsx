import React, { useEffect } from "react";
import { StyleSheet, Text, View } from "react-native";
import { Image } from "expo-image";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";

import { colors, fonts, radius, spacing } from "@/theme/tokens";

const LOGO = require("../../../assets/images/appicon.original.png");

type AppLoadingScreenProps = {
  /** Status line under the brand mark */
  message?: string;
  /** Prefer custom fonts when the root layout has finished loading them */
  fontsReady?: boolean;
};

/**
 * In-app boot / session loading surface. Replaces a long-lived native splash:
 * keep the native splash to a brief color flash, then show this screen until
 * fonts + session hydration (and optional auth check) finish.
 */
export function AppLoadingScreen({
  message = "Getting things ready…",
  fontsReady = false,
}: AppLoadingScreenProps) {
  const reduced = useReducedMotion();
  const pulse = useSharedValue(1);
  const slide = useSharedValue(0);

  useEffect(() => {
    if (reduced) {
      pulse.value = 1;
      slide.value = 0.35;
      return;
    }
    pulse.value = withRepeat(
      withTiming(1.04, { duration: 1100, easing: Easing.inOut(Easing.ease) }),
      -1,
      true,
    );
    slide.value = withRepeat(
      withTiming(1, { duration: 1200, easing: Easing.inOut(Easing.cubic) }),
      -1,
      true,
    );
  }, [pulse, reduced, slide]);

  const logoMotion = useAnimatedStyle(() => ({
    transform: [{ scale: pulse.value }],
  }));

  const barMotion = useAnimatedStyle(() => ({
    transform: [{ translateX: slide.value * 140 }],
  }));

  return (
    <View
      style={styles.root}
      accessibilityRole="progressbar"
      accessibilityLabel={message}
      accessibilityState={{ busy: true }}
    >
      <View style={styles.center}>
        <Animated.View style={[styles.logoWrap, logoMotion]}>
          <Image source={LOGO} style={styles.logo} contentFit="contain" transition={0} />
        </Animated.View>

        <Text
          style={[
            styles.brand,
            fontsReady ? styles.brandFont : null,
          ]}
        >
          SqftGo
        </Text>
        <Text style={[styles.tagline, fontsReady ? styles.taglineFont : null]}>
          Find your next square foot
        </Text>

        <View style={styles.track} accessibilityElementsHidden>
          <Animated.View style={[styles.fill, barMotion]} />
        </View>
        <Text style={[styles.message, fontsReady ? styles.messageFont : null]}>{message}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bg,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing["3xl"],
  },
  center: {
    width: "100%",
    maxWidth: 320,
    alignItems: "center",
  },
  logoWrap: {
    width: 168,
    height: 168,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    marginBottom: spacing.xl,
  },
  logo: {
    width: 148,
    height: 148,
  },
  brand: {
    fontSize: 28,
    fontWeight: "700",
    color: colors.ink,
    letterSpacing: -0.4,
  },
  brandFont: {
    fontFamily: fonts.logo,
    fontWeight: "600",
  },
  tagline: {
    marginTop: spacing.xs,
    fontSize: 14,
    fontWeight: "500",
    color: colors.inkMuted,
    textAlign: "center",
  },
  taglineFont: {
    fontFamily: fonts.sansMedium,
    fontWeight: "500",
  },
  track: {
    marginTop: spacing["3xl"],
    width: 200,
    height: 4,
    borderRadius: radius.full,
    backgroundColor: colors.border,
    overflow: "hidden",
  },
  fill: {
    height: "100%",
    width: 60,
    borderRadius: radius.full,
    backgroundColor: colors.accent,
  },
  message: {
    marginTop: spacing.md,
    fontSize: 13,
    fontWeight: "500",
    color: colors.inkSecondary,
    textAlign: "center",
  },
  messageFont: {
    fontFamily: fonts.sansMedium,
  },
});
