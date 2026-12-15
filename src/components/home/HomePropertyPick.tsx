import { Image } from "expo-image";
import { useRouter } from "expo-router";
import React, { memo, useCallback, useMemo } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { Bed, MapPin, Maximize2, ShieldCheck } from "@/components/ui/icons";
import type { Property } from "@/data/types";
import { formatIndianPrice, formatSize, purposeLabel } from "@/lib/format";
import { colors, radius, shadow, spacing, type } from "@/theme/tokens";

/** Figma Top picks card — large media with price overlay + specs row. */
function HomePropertyPickBase({ property }: { property: Property }) {
  const router = useRouter();
  const cover = property.images?.[0];
  const priceLabel = useMemo(() => formatIndianPrice(property.price), [property.price]);
  const sizeLabel = useMemo(() => formatSize(property.size), [property.size]);
  const purposeText = useMemo(() => purposeLabel(property.purpose), [property.purpose]);
  const showPerMonth = property.purpose === "rent" || property.purpose === "lease";

  const open = useCallback(() => {
    router.push({ pathname: "/property/[id]", params: { id: property.id } });
  }, [router, property.id]);

  return (
    <Pressable
      onPress={open}
      accessibilityRole="button"
      accessibilityLabel={`${property.title}, ${priceLabel}`}
      style={({ pressed }) => [styles.card, pressed && { opacity: 0.96 }]}
    >
      <View style={styles.media}>
        {cover ? (
          <Image
            source={{ uri: cover }}
            style={StyleSheet.absoluteFill}
            contentFit="cover"
            transition={200}
            recyclingKey={property.id}
          />
        ) : (
          <View style={[StyleSheet.absoluteFill, styles.mediaFallback]} />
        )}
        <View style={styles.mediaScrim} />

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

        <Text style={styles.price}>
          {priceLabel}
          {showPerMonth ? <Text style={styles.priceUnit}> /mo</Text> : null}
        </Text>
      </View>

      <View style={styles.body}>
        <Text style={styles.title} numberOfLines={1}>
          {property.title}
        </Text>
        <View style={styles.locRow}>
          <MapPin size={13} color={colors.inkMuted} />
          <Text style={styles.loc} numberOfLines={1}>
            {property.locality}, {property.city}
          </Text>
        </View>
        <View style={styles.specs}>
          {property.bhk != null ? (
            <View style={styles.spec}>
              <Bed size={14} color={colors.accent} />
              <Text style={styles.specText}>{property.bhk} BHK</Text>
            </View>
          ) : null}
          <View style={styles.specDivider} />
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
      </View>
    </Pressable>
  );
}

export const HomePropertyPick = memo(HomePropertyPickBase);

const styles = StyleSheet.create({
  card: {
    width: 300,
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderCurve: "continuous",
    borderWidth: 1,
    borderColor: colors.border,
    overflow: "hidden",
    boxShadow: shadow.card,
  },
  media: {
    height: 188,
    backgroundColor: colors.surfaceSubtle,
    justifyContent: "flex-end",
  },
  mediaFallback: { backgroundColor: colors.surfaceSubtle },
  mediaScrim: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(28, 37, 48, 0.28)",
  },
  badges: {
    position: "absolute",
    top: 12,
    left: 12,
    right: 12,
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  badgeLight: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.sm,
    backgroundColor: "rgba(255,255,255,0.95)",
  },
  badgeLightText: { ...type.micro, color: colors.ink },
  badgeAccent: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.sm,
    backgroundColor: colors.accent,
  },
  badgeAccentText: { ...type.micro, color: colors.onAccent },
  badgeRera: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radius.sm,
    backgroundColor: colors.successSoft,
  },
  badgeReraText: { ...type.micro, color: colors.success },
  price: {
    ...type.title,
    color: colors.onPrimary,
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.sm,
  },
  priceUnit: { ...type.caption, color: colors.onPrimaryMuted },
  body: { padding: spacing.md, gap: 6 },
  title: { ...type.emphasis, color: colors.ink },
  locRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  loc: { ...type.caption, color: colors.inkMuted, flex: 1 },
  specs: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    marginTop: 4,
    paddingTop: spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  spec: { flexDirection: "row", alignItems: "center", gap: 4 },
  specText: { ...type.caption, fontWeight: "500", color: colors.inkSecondary },
  specDivider: { width: 1, height: 14, backgroundColor: colors.border },
});
