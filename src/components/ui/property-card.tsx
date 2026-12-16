import { Bed, Heart, Home, MapPin, Maximize2, ShieldCheck } from "@/components/ui/icons";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import React, { memo, useCallback, useMemo } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { useShortlist } from "@/context/ShortlistContext";
import type { Property } from "@/data/types";
import { formatIndianPrice, formatSize, purposeLabel } from "@/lib/format";
import { colors, radius, shadow, spacing, type } from "@/theme/tokens";

interface PropertyCardProps {
  property: Property;
  /** `overlay` = Figma Card/Property v2 (Explore). `compact` = rail. `full` = legacy body layout. */
  variant?: "full" | "compact" | "overlay";
  /** Hide the shortlist heart (e.g. owner dashboards). */
  hideShortlist?: boolean;
}

export function ShortlistHeart({ propertyId, inline }: { propertyId: string; inline?: boolean }) {
  const { isShortlisted, toggleShortlist } = useShortlist();
  const saved = isShortlisted(propertyId);
  return (
    <Pressable
      onPress={(e) => {
        // Prevent opening the listing when tapping the heart.
        e?.stopPropagation?.();
        toggleShortlist(propertyId);
      }}
      accessibilityRole="button"
      accessibilityLabel={saved ? "Remove from shortlist" : "Save to shortlist"}
      hitSlop={8}
      style={[styles.heartBtn, inline && styles.heartInline]}
    >
      <Heart
        size={16}
        color={colors.accent}
        fill={saved ? colors.accent : "transparent"}
        strokeWidth={2}
      />
    </Pressable>
  );
}

function PropertyCardBase({ property, variant = "full", hideShortlist }: PropertyCardProps) {
  const router = useRouter();
  const compact = variant === "compact";
  const overlay = variant === "overlay";

  const handleOpen = useCallback(() => {
    router.push({ pathname: "/property/[id]", params: { id: property.id } });
  }, [router, property.id]);

  const priceLabel = useMemo(() => formatIndianPrice(property.price), [property.price]);
  const sizeLabel = useMemo(() => formatSize(property.size), [property.size]);
  const purposeText = useMemo(() => purposeLabel(property.purpose), [property.purpose]);
  const showPerMonth = property.purpose === "rent" || property.purpose === "lease";
  const cover = property.images?.[0];

  if (overlay) {
    return (
      <Pressable
        onPress={handleOpen}
        accessibilityRole="button"
        accessibilityLabel={`${property.title}, ${priceLabel}, ${property.locality}`}
        style={({ pressed }) => [styles.card, styles.cardFull, pressed && styles.pressed]}
      >
        <View style={styles.overlayMedia}>
          {cover ? (
            <Image
              source={{ uri: cover }}
              style={StyleSheet.absoluteFill}
              contentFit="cover"
              transition={200}
              cachePolicy="memory-disk"
              recyclingKey={property.id}
            />
          ) : (
            <View style={[StyleSheet.absoluteFill, styles.mediaFallback]}>
              <Home size={28} color={colors.inkMuted} />
            </View>
          )}
          <View style={styles.overlayScrim} />

          <View style={styles.badges}>
            <View style={styles.badgeLight}>
              <Text style={styles.badgeLightText}>{purposeText}</Text>
            </View>
            {property.featured ? (
              <View style={styles.badgeAccent}>
                <Text style={styles.badgeAccentText}>Featured</Text>
              </View>
            ) : null}
            {property.reraApproved ? (
              <View style={styles.badgeRera}>
                <ShieldCheck size={12} color={colors.success} strokeWidth={2.5} />
                <Text style={styles.badgeReraText}>RERA</Text>
              </View>
            ) : null}
          </View>
          {!hideShortlist ? <ShortlistHeart propertyId={property.id} /> : null}

          <View style={styles.overlayCopy}>
            <Text style={styles.overlayPrice}>
              {priceLabel}
              {showPerMonth ? <Text style={styles.overlayPriceUnit}> /mo</Text> : null}
            </Text>
            <Text style={styles.overlayTitle} numberOfLines={1}>
              {property.title}
            </Text>
            <View style={styles.locRow}>
              <MapPin size={13} color={colors.onPrimaryMuted} />
              <Text style={styles.overlayLoc} numberOfLines={1}>
                {property.locality}, {property.city}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.specsBar}>
          {property.bhk != null ? (
            <View style={styles.spec}>
              <Bed size={14} color={colors.accent} />
              <Text style={styles.specText}>{property.bhk} BHK</Text>
            </View>
          ) : null}
          {property.bhk != null ? <View style={styles.specDivider} /> : null}
          <View style={styles.spec}>
            <Maximize2 size={13} color={colors.accent} />
            <Text style={styles.specText}>{sizeLabel}</Text>
          </View>
          {property.furnished ? (
            <>
              <View style={styles.specDivider} />
              <Text style={styles.specText} numberOfLines={1}>
                {property.furnished}
              </Text>
            </>
          ) : null}
        </View>
      </Pressable>
    );
  }

  return (
    <Pressable
      onPress={handleOpen}
      accessibilityRole="button"
      accessibilityLabel={`${property.title}, ${priceLabel}, ${property.locality}`}
      style={({ pressed }) => [
        styles.card,
        compact ? styles.cardCompact : styles.cardFull,
        pressed && styles.pressed,
      ]}
    >
      <View style={[styles.media, compact && styles.mediaCompact]}>
        {cover ? (
          <Image
            source={{ uri: cover }}
            style={StyleSheet.absoluteFill}
            contentFit="cover"
            transition={200}
            cachePolicy="memory-disk"
            recyclingKey={property.id}
          />
        ) : (
          <View style={[StyleSheet.absoluteFill, styles.mediaFallback]}>
            <Home size={28} color={colors.inkMuted} />
          </View>
        )}

        <View style={styles.badges}>
          <View style={styles.badgeLight}>
            <Text style={styles.badgeLightText}>{purposeText}</Text>
          </View>
          {property.featured ? (
            <View style={styles.badgeAccent}>
              <Text style={styles.badgeAccentText}>Featured</Text>
            </View>
          ) : null}
        </View>
        {!hideShortlist ? <ShortlistHeart propertyId={property.id} /> : null}
      </View>

      <View style={{ padding: compact ? spacing.md : spacing.lg, gap: 5 }}>
        <View style={styles.priceRow}>
          <View style={{ flexDirection: "row", alignItems: "baseline", gap: 2 }}>
            <Text style={styles.priceAccent}>
              {priceLabel}
            </Text>
            {showPerMonth ? (
              <Text style={{ ...type.caption, color: colors.inkMuted }}> /mo</Text>
            ) : null}
          </View>
          {property.reraApproved ? (
            <View style={styles.badgeRera}>
              <ShieldCheck size={12} color={colors.success} strokeWidth={2.5} />
              <Text style={styles.badgeReraText}>RERA</Text>
            </View>
          ) : null}
        </View>

        <Text numberOfLines={1} style={{ ...type.emphasis, color: colors.ink }}>
          {property.title}
        </Text>

        <View style={styles.locRow}>
          <MapPin size={13} color={colors.inkMuted} />
          <Text numberOfLines={1} style={{ ...type.caption, color: colors.inkMuted, flex: 1 }}>
            {property.locality}, {property.city}
          </Text>
        </View>

        <View style={[styles.specsBar, { marginTop: 2 }]}>
          {property.bhk != null ? (
            <View style={styles.spec}>
              <Bed size={13} color={colors.inkSecondary} />
              <Text style={[styles.specText, { color: colors.inkSecondary }]}>{property.bhk} BHK</Text>
            </View>
          ) : null}
          <View style={styles.spec}>
            <Maximize2 size={12} color={colors.inkSecondary} />
            <Text style={[styles.specText, { color: colors.inkSecondary }]}>{sizeLabel}</Text>
          </View>
          {!compact && property.furnished ? (
            <Text style={{ ...type.caption, color: colors.inkMuted, marginLeft: "auto" }}>
              {property.furnished}
            </Text>
          ) : null}
        </View>
      </View>
    </Pressable>
  );
}

export const PropertyCard = memo(PropertyCardBase);

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderCurve: "continuous",
    borderWidth: 1,
    borderColor: colors.border,
    overflow: "hidden",
    boxShadow: shadow.card,
  },
  cardFull: { width: "100%" },
  cardCompact: { width: 260 },
  pressed: { opacity: 0.96, transform: [{ scale: 0.985 }] },
  media: {
    width: "100%",
    height: 196,
    backgroundColor: colors.surfaceSubtle,
    position: "relative",
  },
  mediaCompact: { height: 144 },
  heartBtn: {
    position: "absolute",
    top: spacing.md,
    right: spacing.md,
    zIndex: 2,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
    boxShadow: shadow.card,
  },
  heartInline: { position: "relative", top: 0, right: 0, width: 28, height: 28, boxShadow: undefined },
  mediaFallback: {
    backgroundColor: colors.surfaceSubtle,
    alignItems: "center",
    justifyContent: "center",
  },
  overlayMedia: {
    height: 240,
    backgroundColor: colors.surfaceSubtle,
    justifyContent: "flex-end",
    position: "relative",
  },
  overlayScrim: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(28, 37, 48, 0.32)",
  },
  badges: {
    position: "absolute",
    top: 12,
    left: 12,
    right: 12,
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    zIndex: 2,
  },
  badgeLight: {
    backgroundColor: "rgba(255, 255, 255, 0.95)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.sm,
  },
  badgeLightText: { ...type.micro, color: colors.ink },
  badgeAccent: {
    backgroundColor: colors.accent,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.sm,
  },
  badgeAccentText: { ...type.micro, color: colors.onAccent },
  badgeRera: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: colors.successSoft,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: radius.sm,
  },
  badgeReraText: { ...type.micro, color: colors.success },
  overlayCopy: {
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.md,
    gap: 4,
    zIndex: 2,
  },
  overlayPrice: { ...type.title, color: colors.onPrimary },
  overlayPriceUnit: { ...type.caption, color: colors.onPrimaryMuted },
  overlayTitle: { ...type.emphasis, color: colors.onPrimary },
  overlayLoc: { ...type.caption, color: colors.onPrimaryMuted, flex: 1 },
  locRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  priceRow: {
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "space-between",
    gap: spacing.sm,
  },
  priceAccent: { ...type.title, fontSize: 18, color: colors.accent },
  specsBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  spec: { flexDirection: "row", alignItems: "center", gap: 4, flexShrink: 1 },
  specText: { ...type.caption, fontWeight: "600", color: colors.ink },
  specDivider: { width: 1, height: 16, backgroundColor: colors.border },
});
