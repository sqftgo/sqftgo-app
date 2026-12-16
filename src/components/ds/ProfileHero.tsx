import { Image } from "expo-image";
import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { IconButton } from "@/components/ds/IconButton";
import { MapPin, NavArrowLeft, ShareIos } from "@/components/ui/icons";
import { initialsFromName } from "@/lib/format";
import { colors, radius, spacing, type } from "@/theme/tokens";

/**
 * Figma profile hero (Dealer profile / Service provider profile): navy block with
 * back + share, avatar, uppercase category, name, principal line, pills and city.
 */
export function ProfileHero({
  onBack,
  onShare,
  imageUri,
  name,
  eyebrow,
  subtitle,
  badges = [],
  location,
  avatar = "photo",
}: {
  onBack: () => void;
  onShare?: () => void;
  imageUri?: string | null;
  name: string;
  eyebrow?: string;
  subtitle?: string | null;
  badges?: string[];
  location?: string | null;
  /** "photo" = 96 rounded portrait (dealers); "tile" = 72 white initials tile (service partners). */
  avatar?: "photo" | "tile";
}) {
  const insets = useSafeAreaInsets();
  const tile = avatar === "tile";
  return (
    <View style={[styles.hero, { paddingTop: Math.max(insets.top, 47) + 6 }]}>
      <View style={styles.nav}>
        <IconButton icon={NavArrowLeft} onPress={onBack} accessibilityLabel="Go back" />
        {onShare ? (
          <IconButton icon={ShareIos} onPress={onShare} accessibilityLabel="Share profile" />
        ) : null}
      </View>
      <View style={styles.identity}>
        <View style={tile ? styles.tile : styles.photo}>
          {imageUri ? (
            <Image source={{ uri: imageUri }} style={StyleSheet.absoluteFill} contentFit="cover" />
          ) : (
            <Text style={[styles.initials, tile && { color: colors.primary }]}>
              {initialsFromName(name)}
            </Text>
          )}
        </View>
        {eyebrow ? <Text style={styles.eyebrow}>{eyebrow.toUpperCase()}</Text> : null}
        <Text style={styles.name}>{name}</Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
        {badges.length > 0 ? (
          <View style={styles.badges}>
            {badges.map((b) => (
              <View key={b} style={styles.badge}>
                <Text style={styles.badgeText}>{b}</Text>
              </View>
            ))}
          </View>
        ) : null}
        {location ? (
          <View style={styles.location}>
            <MapPin size={14} color={colors.onPrimary} />
            <Text style={styles.locationText}>{location}</Text>
          </View>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: {
    backgroundColor: colors.primary,
    paddingBottom: spacing.xxl,
    borderBottomLeftRadius: radius.xl,
    borderBottomRightRadius: radius.xl,
    borderCurve: "continuous",
  },
  nav: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: spacing.xl,
    paddingBottom: 6,
  },
  identity: { alignItems: "center", gap: 6, paddingHorizontal: spacing.xl },
  photo: {
    width: 96,
    height: 96,
    borderRadius: 36,
    borderCurve: "continuous",
    borderWidth: 3,
    borderColor: colors.surface,
    backgroundColor: colors.accent,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  tile: {
    width: 72,
    height: 72,
    borderRadius: radius.card,
    borderCurve: "continuous",
    backgroundColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    marginBottom: 2,
  },
  initials: { ...type.title, color: colors.onPrimary },
  eyebrow: { ...type.micro, color: colors.onPrimary },
  name: { ...type.title, color: colors.onPrimary, textAlign: "center" },
  subtitle: { ...type.label, color: colors.onPrimary },
  badges: { flexDirection: "row", gap: spacing.sm, paddingVertical: 4 },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
  },
  badgeText: { ...type.micro, color: colors.ink },
  location: { flexDirection: "row", alignItems: "center", gap: 6 },
  locationText: { ...type.caption, color: colors.onPrimary },
});
