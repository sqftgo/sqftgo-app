import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ChevronDown, MapPin, SlidersHorizontal } from "@/components/ui/icons";

import { IconButton } from "@/components/ds/IconButton";
import { SearchField } from "@/components/ds/SearchField";
import { colors, radius, spacing, type } from "@/theme/tokens";

/** Figma Explore App header: white bar with the city picker as the title. */
export function ExploreCityHeader({ city, onPressCity }: { city: string; onPressCity: () => void }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.header, { paddingTop: insets.top }]}>
      <Pressable
        onPress={onPressCity}
        hitSlop={8}
        accessibilityRole="button"
        accessibilityLabel={`Change city, currently ${city}`}
        style={({ pressed }) => [styles.cityRow, pressed && { opacity: 0.75 }]}
      >
        <MapPin size={20} color={colors.accent} />
        <Text style={styles.city} numberOfLines={1} accessibilityRole="header">
          {city}
        </Text>
        <ChevronDown size={20} color={colors.ink} />
      </Pressable>
    </View>
  );
}

interface ExploreNavbarProps {
  city: string;
  query: string;
  onQueryChange: (query: string) => void;
  onPressCity: () => void;
  onPressFilters: () => void;
  activeFilterCount: number;
}

/** Figma Explore header: city row, then search + filter icon. */
export function ExploreNavbar({
  city,
  query,
  onQueryChange,
  onPressCity,
  onPressFilters,
  activeFilterCount,
}: ExploreNavbarProps) {
  return (
    <View style={styles.wrap}>
      <View style={styles.searchRow}>
        <View style={styles.search}>
          <SearchField
            value={query}
            onChangeText={onQueryChange}
            onClear={() => onQueryChange("")}
            placeholder="Search locality or keyword"
            returnKeyType="search"
          />
        </View>
        <View>
          <IconButton
            icon={SlidersHorizontal}
            onPress={onPressFilters}
            size={52}
            accessibilityLabel={
              activeFilterCount > 0 ? `Filters, ${activeFilterCount} active` : "Open filters and sort"
            }
            style={
              activeFilterCount > 0
                ? { backgroundColor: colors.accentSoft, borderColor: colors.accentBorder }
                : undefined
            }
          />
          {activeFilterCount > 0 ? (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{activeFilterCount > 9 ? "9+" : activeFilterCount}</Text>
            </View>
          ) : null}
        </View>
      </View>
    </View>
  );
}

interface ResultSummaryProps {
  city: string;
  /** Undefined while the first page loads; null when the search failed. */
  resultCount?: number | null;
  /** True when more pages may still load. */
  hasMore?: boolean;
  activeFilterCount: number;
  sortLabel: string;
  onPressSort: () => void;
}

/** "1 listing in Jaipur" + sort control (Figma result bar). */
export function ResultSummary({
  city,
  resultCount,
  hasMore,
  activeFilterCount,
  sortLabel,
  onPressSort,
}: ResultSummaryProps) {
  const resultLabel =
    resultCount === null
      ? "Couldn't load results"
      : resultCount === undefined
        ? "Searching listings…"
        : resultCount === 0
          ? `No matches in ${city}`
          : hasMore
            ? `${resultCount}+ listings in ${city}`
            : resultCount === 1
              ? `1 listing in ${city}`
              : `${resultCount} listings in ${city}`;

  return (
    <View style={styles.summary}>
      <Text style={styles.summaryLabel} numberOfLines={1}>
        {resultLabel}
        {activeFilterCount > 0 ? ` · ${activeFilterCount} filter${activeFilterCount === 1 ? "" : "s"}` : ""}
      </Text>
      <Pressable
        onPress={onPressSort}
        hitSlop={8}
        accessibilityRole="button"
        accessibilityLabel={`Sort: ${sortLabel}. Open filters to change.`}
        style={styles.sortBtn}
      >
        <Text style={styles.sortLabel}>{sortLabel}</Text>
        <ChevronDown size={16} color={colors.ink} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  wrap: { gap: spacing.md },
  cityRow: {
    alignSelf: "flex-start",
    height: 64,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: spacing.xl,
  },
  city: { ...type.title, color: colors.ink, flexShrink: 1 },
  searchRow: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  search: { flex: 1 },
  badge: {
    position: "absolute",
    top: -4,
    right: -4,
    minWidth: 18,
    height: 18,
    borderRadius: radius.xs,
    backgroundColor: colors.accent,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 4,
    borderWidth: 1.5,
    borderColor: colors.bg,
  },
  badgeText: { ...type.micro, color: colors.onAccent, fontWeight: "700" },
  summary: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: spacing.md,
  },
  summaryLabel: { ...type.caption, color: colors.inkMuted, flex: 1 },
  sortBtn: { flexDirection: "row", alignItems: "center", gap: 4 },
  sortLabel: { ...type.labelM, color: colors.ink },
});
