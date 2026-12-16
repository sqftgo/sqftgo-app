import { useRouter } from "expo-router";
import React, { memo, useCallback, useMemo } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { PhotoBadge, PhotoPanel, TrustPill } from "@/components/home/HomeCards";
import { BedDouble, Home, MapPin, Ruler } from "@/components/ui/icons";
import { ShortlistHeart } from "@/components/ui/property-card";
import type { Property } from "@/data/types";
import { formatIndianPrice, formatSize, purposeLabel } from "@/lib/format";
import { colors, radius, spacing, type } from "@/theme/tokens";

/** Figma Card/Property v2 — tall photo with price + title overlay, three specs underneath. */
function HomePropertyPickBase({
  property,
  width,
  showSave,
}: {
  property: Property;
  /** Omit to fill the parent (lists). */
  width?: number;
  /** Show the shortlist heart beside the RERA pill. */
  showSave?: boolean;
}) {
  const router = useRouter();
  const priceLabel = useMemo(
    () => formatIndianPrice(property.price),
    [property.price],
  );
  const sizeLabel = useMemo(() => formatSize(property.size), [property.size]);
  const showPerMonth =
    property.purpose === "rent" || property.purpose === "lease";
  const place = [property.locality, property.city].filter(Boolean).join(", ");

  const specs = [
    property.bhk != null
      ? { key: "bhk", Icon: BedDouble, label: `${property.bhk} BHK` }
      : null,
    sizeLabel ? { key: "size", Icon: Ruler, label: sizeLabel } : null,
    {
      key: "type",
      Icon: Home,
      label: property.furnished || property.type || "—",
    },
  ].filter((s): s is NonNullable<typeof s> => s !== null);

  const open = useCallback(() => {
    router.push({ pathname: "/property/[id]", params: { id: property.id } });
  }, [router, property.id]);

  // The heart sits beside the card's button, not inside it: a button can't hold another button on web.
  return (
    <View style={[styles.card, width ? { width } : null]}>
      <Pressable
        onPress={open}
        accessibilityRole="button"
        accessibilityLabel={`${property.title}, ${priceLabel}${showPerMonth ? " per month" : ""}, ${place}`}
        style={({ pressed }) => pressed && { opacity: 0.94 }}
      >
        <PhotoPanel uri={property.images?.[0]} height={276}>
          <View style={styles.topRow}>
            <View style={styles.tags}>
              <PhotoBadge label={purposeLabel(property.purpose)} />
              {property.featured ? (
                <PhotoBadge label="Featured" tone="brand" />
              ) : null}
            </View>
            <View style={styles.trailing}>
              {property.reraApproved ? <TrustPill label="RERA" /> : null}
              {showSave ? <View style={styles.heartSlot} /> : null}
            </View>
          </View>
          <View style={styles.overlay}>
            <Text style={styles.price} numberOfLines={1}>
              {priceLabel}
              {showPerMonth ? <Text style={styles.unit}>/mo</Text> : null}
            </Text>
            <Text style={styles.title} numberOfLines={1}>
              {property.title}
            </Text>
            {place ? (
              <View style={styles.loc}>
                <MapPin size={14} color={colors.onPrimary} />
                <Text style={styles.locText} numberOfLines={1}>
                  {place}
                </Text>
              </View>
            ) : null}
          </View>
        </PhotoPanel>

        <View style={styles.specs}>
          {specs.map(({ key, Icon, label }, i) => (
            <View key={key} style={[styles.spec, i > 0 && styles.specDivider]}>
              <Icon size={22} color={colors.accent} />
              <Text style={styles.specText} numberOfLines={1}>
                {label}
              </Text>
            </View>
          ))}
        </View>
      </Pressable>
      {showSave ? (
        <View style={styles.heartOverlay}>
          <ShortlistHeart propertyId={property.id} inline />
        </View>
      ) : null}
    </View>
  );
}

export const HomePropertyPick = memo(HomePropertyPickBase);

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    borderCurve: "continuous",
    borderWidth: 1,
    borderColor: colors.border,
    overflow: "hidden",
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm,
  },
  tags: { flexDirection: "row", gap: spacing.sm, flexShrink: 1 },
  trailing: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  heartSlot: { width: 28, height: 28 },
  heartOverlay: { position: "absolute", top: spacing.lg, right: spacing.lg },
  overlay: { gap: spacing.xs },
  price: {
    ...type.hero,
    color: colors.onPrimary,
    fontVariant: ["tabular-nums"],
  },
  unit: { ...type.caption, color: colors.onPrimaryMuted },
  title: { ...type.emphasis, color: colors.onPrimary },
  loc: { flexDirection: "row", alignItems: "center", gap: 6 },
  locText: { ...type.caption, color: colors.onPrimary, flexShrink: 1 },
  specs: { flexDirection: "row", paddingVertical: 14 },
  spec: {
    flex: 1,
    alignItems: "center",
    gap: 6,
    paddingHorizontal: spacing.xs,
  },
  specDivider: { borderLeftWidth: 1, borderLeftColor: colors.border },
  specText: { ...type.labelM, color: colors.ink },
});
