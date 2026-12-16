import { Image } from "expo-image";
import * as Haptics from "expo-haptics";
import React from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button } from "@/components/ds/Button";
import { VerticalGradient } from "@/components/ds/Gradient";
import type { IconComponent } from "@/components/ui/icons";
import { ChevronDown, Search } from "@/components/ui/icons";
import { figmaHome } from "@/constants/figma-assets";
import { colors, fonts, radius, spacing, type } from "@/theme/tokens";

export type HomeCategory = {
  id: string;
  label: string;
  icon: IconComponent;
  onPress: () => void;
};

const NIGHT = "#0A1429";
/** Height of the hero below the status bar (Figma: 380 − 47). */
const HERO_BODY = 333;

/** Figma Home/Hero and search — photo hero fading into the page, overlapping search card. */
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
  const top = Math.max(insets.top, spacing.md);
  const cityLabel = !city || city.toLowerCase() === "all india" ? "All India" : city;

  return (
    <View style={styles.wrap}>
      <View style={[styles.media, { height: top + HERO_BODY }]}>
        <Image source={figmaHome.hero} style={StyleSheet.absoluteFill} contentFit="cover" />
        <VerticalGradient
          style={StyleSheet.absoluteFill}
          stops={[
            { offset: 0, color: NIGHT, opacity: 0.55 },
            { offset: 0.4, color: NIGHT, opacity: 0.05 },
            { offset: 1, color: NIGHT, opacity: 0.85 },
          ]}
        />
        <VerticalGradient
          style={styles.bottomShade}
          stops={[
            { offset: 0, color: colors.bg, opacity: 0 },
            { offset: 0.3, color: colors.bg, opacity: 0.55 },
            { offset: 0.56, color: colors.bg, opacity: 1 },
            { offset: 1, color: colors.bg, opacity: 1 },
          ]}
        />

        <View style={[styles.topBar, { paddingTop: top + spacing.md }]}>
          <Text style={styles.brand}>SqftGo</Text>
          <Pressable
            onPress={onPressCity}
            accessibilityRole="button"
            accessibilityLabel={`Change city, currently ${cityLabel}`}
            hitSlop={6}
            style={({ pressed }) => [styles.cityPill, pressed && { opacity: 0.85 }]}
          >
            <Text style={styles.cityText} numberOfLines={1}>
              {cityLabel}
            </Text>
            <ChevronDown size={16} color={colors.onPrimary} />
          </Pressable>
        </View>

        <View style={styles.headline}>
          <Text style={styles.headlineTitle} accessibilityRole="header">
            Believe in finding it
          </Text>
          <Text style={styles.headlineSub}>Luxury and heritage homes in your City.</Text>
        </View>
      </View>

      <View style={styles.card}>
        <View style={styles.categories} accessibilityRole="tablist">
          {categories.map(({ id, label, icon: Icon, onPress }) => {
            const active = selectedCategoryId === id;
            return (
              <Pressable
                key={id}
                onPress={() => {
                  if (Platform.OS !== "web") Haptics.selectionAsync().catch(() => {});
                  onPress();
                }}
                accessibilityRole="tab"
                accessibilityState={{ selected: active }}
                accessibilityLabel={label}
                style={[styles.catItem, active && styles.catItemActive]}
              >
                <Icon size={20} color={active ? colors.onPrimary : colors.ink} />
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
          <Search size={20} color={colors.inkMuted} />
          <Text style={styles.searchLabel} numberOfLines={1}>
            Search locality or project
          </Text>
        </Pressable>

        <Button label="Find properties" size="lg" onPress={onFindProperties} fullWidth />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { backgroundColor: colors.bg },
  media: { overflow: "hidden", backgroundColor: colors.ink },
  bottomShade: { position: "absolute", left: 0, right: 0, bottom: 0, height: 179 },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.xl,
  },
  brand: { fontFamily: fonts.logo, fontSize: 22, fontWeight: "600", color: colors.onPrimary },
  cityPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    maxWidth: 170,
    paddingHorizontal: 14,
    paddingVertical: spacing.sm,
    borderRadius: 20,
    backgroundColor: colors.onPrimaryFillStrong,
  },
  cityText: { fontFamily: fonts.logo, fontSize: 14, fontWeight: "600", color: colors.onPrimary },
  headline: { position: "absolute", left: spacing.xl, right: spacing.xl, bottom: 63 },
  headlineTitle: { ...type.hero, fontSize: 32, lineHeight: 40, color: colors.ink },
  headlineSub: { ...type.body, color: colors.inkMuted },
  card: {
    marginTop: -48,
    marginHorizontal: spacing.lg,
    padding: spacing.lg,
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderCurve: "continuous",
    boxShadow: "0px 8px 24px rgba(10, 20, 41, 0.12)",
  },
  categories: {
    flexDirection: "row",
    gap: spacing.xs,
    padding: spacing.xs,
    borderRadius: radius.lg,
    borderCurve: "continuous",
    backgroundColor: colors.surfaceSubtle,
  },
  catItem: {
    flex: 1,
    alignItems: "center",
    gap: spacing.xs,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.md,
    borderCurve: "continuous",
  },
  catItemActive: { backgroundColor: colors.primary },
  catLabel: { fontFamily: fonts.sansSemiBold, fontSize: 12, fontWeight: "600", lineHeight: 18, color: colors.ink },
  catLabelActive: { color: colors.onPrimary },
  search: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    height: 48,
    paddingHorizontal: 14,
    borderRadius: 14,
    borderCurve: "continuous",
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  searchLabel: { fontFamily: fonts.sansRegular, fontSize: 15, color: colors.inkMuted, flex: 1 },
});
