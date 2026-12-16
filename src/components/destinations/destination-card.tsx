import { useRouter, type Href } from "expo-router";
import React, { memo } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { PhotoBadge, PhotoPanel } from "@/components/home/HomeCards";
import { MapPin, NavArrowRight } from "@/components/ui/icons";
import type { DestinationHub } from "@/data/destinations";
import { colors, radius, spacing, type } from "@/theme/tokens";

export type DestinationCardVariant = "grid" | "featured";

function homesLabel(count?: number) {
  if (typeof count !== "number" || count <= 0) return "Browse homes";
  return `${count} home${count === 1 ? "" : "s"}`;
}

/**
 * Figma "Card/City featured" (full width, 260pt photo + description body) and
 * "Card/City v2" (2-up grid, 232pt photo with all text over the scrim).
 * Tapping opens the city guide (`/destinations/[slug]`).
 */
function DestinationCardBase({
  destination,
  variant = "grid",
  listingCount,
}: {
  destination: DestinationHub;
  variant?: DestinationCardVariant;
  listingCount?: number;
}) {
  const router = useRouter();
  const featured = variant === "featured";
  const label = homesLabel(listingCount);

  return (
    <Pressable
      onPress={() => router.push(`/destinations/${destination.slug}` as Href)}
      accessibilityRole="button"
      accessibilityLabel={`${destination.name}, ${destination.title}. ${label}`}
      style={({ pressed }) => [styles.card, featured ? styles.featured : styles.grid, pressed && styles.pressed]}
    >
      {featured ? (
        <>
          <PhotoPanel uri={destination.image} height={260}>
            <PhotoBadge label={destination.tag} />
            <View style={styles.overlay}>
              <Text style={styles.nameFeatured} numberOfLines={1}>
                {destination.name}
              </Text>
              <Text style={styles.titleFeatured} numberOfLines={1}>
                {destination.title}
              </Text>
            </View>
          </PhotoPanel>
          <View style={styles.body}>
            <Text style={styles.desc} numberOfLines={2}>
              {destination.desc}
            </Text>
            <View style={styles.footer}>
              <View style={styles.locality}>
                <MapPin size={14} color={colors.inkMuted} />
                <Text style={styles.localityText} numberOfLines={1}>
                  {destination.vibe}
                </Text>
              </View>
              <View style={styles.countChip}>
                <Text style={styles.countChipText}>{label}</Text>
                <NavArrowRight size={16} color={colors.onAccent} />
              </View>
            </View>
          </View>
        </>
      ) : (
        <PhotoPanel uri={destination.image} height={232} padding={spacing.md}>
          <PhotoBadge label={destination.tag} />
          <View style={styles.overlay}>
            <Text style={styles.nameGrid} numberOfLines={1}>
              {destination.name}
            </Text>
            <Text style={styles.titleGrid} numberOfLines={1}>
              {destination.title}
            </Text>
            <View style={styles.locality}>
              <MapPin size={12} color={colors.onPrimary} />
              <Text style={styles.localityOnPhoto} numberOfLines={1}>
                {destination.vibe}
              </Text>
            </View>
            <View style={styles.gridFooter}>
              <Text style={styles.gridCount} numberOfLines={1}>
                {label}
              </Text>
              <View style={styles.go}>
                <NavArrowRight size={16} color={colors.onAccent} />
              </View>
            </View>
          </View>
        </PhotoPanel>
      )}
    </Pressable>
  );
}

export const DestinationCard = memo(DestinationCardBase);

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    borderCurve: "continuous",
    borderWidth: 1,
    borderColor: colors.border,
    overflow: "hidden",
  },
  /** Pair with hub FlatList `numColumns={2}` + row gap. */
  grid: { flex: 1, maxWidth: "48.5%" },
  featured: { width: "100%" },
  pressed: { opacity: 0.92, transform: [{ scale: 0.985 }] },
  overlay: { alignSelf: "stretch", gap: spacing.xs },
  nameFeatured: { ...type.hero, color: colors.onPrimary },
  titleFeatured: { ...type.label, color: colors.onPrimary },
  nameGrid: { ...type.title, color: colors.onPrimary },
  titleGrid: { ...type.caption, color: colors.onPrimary },
  body: { padding: spacing.lg, gap: spacing.md },
  desc: { ...type.label, color: colors.inkSecondary },
  footer: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: spacing.sm },
  locality: { flexDirection: "row", alignItems: "center", gap: spacing.xs, flexShrink: 1 },
  localityText: { ...type.caption, color: colors.inkMuted, flexShrink: 1 },
  localityOnPhoto: { ...type.captionXS, color: colors.onPrimary, flexShrink: 1 },
  countChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
    backgroundColor: colors.accent,
  },
  countChipText: { ...type.labelM, color: colors.onAccent },
  gridFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.xs,
    paddingTop: 6,
  },
  gridCount: { ...type.labelM, color: colors.onPrimary, flexShrink: 1 },
  go: {
    width: 30,
    height: 30,
    borderRadius: radius.full,
    backgroundColor: colors.accent,
    alignItems: "center",
    justifyContent: "center",
  },
});
