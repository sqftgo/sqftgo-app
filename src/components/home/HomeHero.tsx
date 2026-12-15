import { Image } from "expo-image";
import * as Haptics from "expo-haptics";
import React from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button } from "@/components/ds/Button";
import type { IconComponent } from "@/components/ui/icons";
import { ChevronDown, Search } from "@/components/ui/icons";
import { figmaOnboarding } from "@/constants/figma-assets";
import { colors, fonts, radius, shadow, spacing, type } from "@/theme/tokens";

export type HomeCategory = {
  id: string;
  label: string;
  icon: IconComponent;
  onPress: () => void;
};

/** Figma Home/Hero and search — full-bleed photo, brand, city, categories, search CTA. */
export function HomeHero({
  city,
  categories,
  selectedCategoryId,
  onPressCity,
  onPressSearch,
  onFindProperties,
}: {
  city: string;
  categories: HomeCategory[];
  selectedCategoryId?: string;
  onPressCity: () => void;
  onPressSearch: () => void;
  onFindProperties: () => void;
}) {
  const insets = useSafeAreaInsets();
  const cityLabel = !city || city.toLowerCase() === "all india" ? "All India" : city;

  return (
    <View style={styles.wrap}>
      <View style={styles.media}>
        <Image source={figmaOnboarding.hero} style={StyleSheet.absoluteFill} contentFit="cover" />
        <View style={styles.mediaShade} />
        <View style={[styles.topBar, { paddingTop: Math.max(insets.top, spacing.sm) }]}>
          <Text style={styles.brand}>SqftGo</Text>
          <Pressable
            onPress={onPressCity}
            accessibilityRole="button"
            accessibilityLabel={`Change city, currently ${cityLabel}`}
            style={({ pressed }) => [styles.cityPill, pressed && { opacity: 0.85 }]}
          >
            <Text style={styles.cityText} numberOfLines={1}>
              {cityLabel}
            </Text>
            <ChevronDown size={16} color={colors.onPrimary} />
          </Pressable>
        </View>
        <View style={styles.headline}>
          <Text style={styles.headlineTitle}>Believe in finding it</Text>
          <Text style={styles.headlineSub}>Luxury and heritage homes in your city.</Text>
        </View>
      </View>

      <View style={styles.panel}>
        <View style={styles.categories}>
          {categories.map(({ id, label, icon: Icon, onPress }) => {
            const active = selectedCategoryId === id;
            return (
              <Pressable
                key={id}
                onPress={() => {
                  if (Platform.OS !== "web") Haptics.selectionAsync().catch(() => {});
                  onPress();
                }}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                accessibilityLabel={label}
                style={styles.catItem}
              >
                <View style={[styles.catIcon, active && styles.catIconActive]}>
                  <Icon size={22} color={active ? colors.onPrimary : colors.inkSecondary} strokeWidth={2} />
                </View>
                <Text style={[styles.catLabel, active && styles.catLabelActive]} numberOfLines={1}>
                  {label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Pressable
          onPress={onPressSearch}
          accessibilityRole="search"
          accessibilityLabel="Search locality or project"
          style={({ pressed }) => [styles.search, pressed && { backgroundColor: colors.surfaceSubtle }]}
        >
          <Search size={18} color={colors.inkMuted} />
          <Text style={styles.searchLabel} numberOfLines={1}>
            Search locality or project
          </Text>
        </Pressable>

        <Button label="Find properties" onPress={onFindProperties} fullWidth />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { backgroundColor: colors.bg },
  media: {
    height: 280,
    backgroundColor: colors.ink,
    overflow: "hidden",
  },
  mediaShade: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(28, 37, 48, 0.28)",
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.sm,
  },
  brand: {
    fontFamily: fonts.logo,
    fontSize: 22,
    color: colors.onPrimary,
  },
  cityPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    maxWidth: 160,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
    backgroundColor: "rgba(255,255,255,0.18)",
  },
  cityText: { ...type.label, color: colors.onPrimary },
  headline: {
    position: "absolute",
    left: spacing.lg,
    right: spacing.lg,
    bottom: spacing.xxl + spacing.md,
    gap: spacing.xs,
  },
  headlineTitle: {
    ...type.display,
    fontSize: 30,
    lineHeight: 36,
    color: colors.onPrimary,
  },
  headlineSub: {
    ...type.body,
    color: colors.onPrimaryMuted,
  },
  panel: {
    marginTop: -spacing.xxl,
    marginHorizontal: spacing.lg,
    padding: spacing.lg,
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderCurve: "continuous",
    borderWidth: 1,
    borderColor: colors.border,
    boxShadow: shadow.raised,
  },
  categories: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  catItem: { flex: 1, alignItems: "center", gap: spacing.xs },
  catIcon: {
    width: 52,
    height: 52,
    borderRadius: radius.lg,
    borderCurve: "continuous",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.surfaceSubtle,
  },
  catIconActive: { backgroundColor: colors.primary },
  catLabel: { ...type.caption, color: colors.inkMuted },
  catLabelActive: { color: colors.ink, fontFamily: fonts.sansSemiBold, fontWeight: "600" },
  search: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    minHeight: 48,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    borderCurve: "continuous",
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.surface,
  },
  searchLabel: { ...type.body, color: colors.inkMuted, flex: 1 },
});
