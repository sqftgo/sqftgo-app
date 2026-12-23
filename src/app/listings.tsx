import { useLocalSearchParams, type Href } from "expo-router";
import * as Haptics from "expo-haptics";
import React, { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, FlatList, Platform, Pressable, StyleSheet, Text, View } from "react-native";

import { ErrorState, PropertyCardSkeleton, Screen, SearchField } from "@/components/ds";
import { HomePropertyPick } from "@/components/home/HomePropertyPick";
import { EmptyState } from "@/components/ui/empty-state";
import { FilterSheet } from "@/components/ui/filter-sheet";
import { SearchX } from "@/components/ui/icons";
import { useApp } from "@/context/AppContext";
import { DESTINATIONS } from "@/data/destinations";
import { usePropertySearch } from "@/hooks/use-property-search";
import { useListingFilters } from "@/hooks/useListingFilters";
import { countActiveFilters, defaultFilters, filterProperties, type PropertyFilters } from "@/lib/filters";
import { colors, radius, spacing, type } from "@/theme/tokens";

const SORT_SUBTITLE: Record<PropertyFilters["sort"], string> = {
  latest: "Latest first",
  "price-asc": "Price low to high",
  "price-desc": "Price high to low",
  "size-desc": "Largest first",
};

/**
 * Figma 03 · Property listings · {city} — locality search, Filters / Buy / Rent / RERA only, and
 * Card/Property v2 results. Params: city (required), locality (optional pre-filled search area).
 */
export default function CityListingsScreen() {
  const params = useLocalSearchParams<{ city?: string; locality?: string }>();
  const { selectedCity, setSelectedCity, properties, isApiMode } = useApp();
  const { filters: listingFilters } = useListingFilters();
  const city = (typeof params.city === "string" && params.city.trim()) || selectedCity;

  const [filters, setFilters] = useState<PropertyFilters>(() => ({
    ...defaultFilters,
    locality: typeof params.locality === "string" ? params.locality.trim() : "",
  }));
  const [sheetVisible, setSheetVisible] = useState(false);

  // The search hook scopes results to the app-wide city.
  useEffect(() => {
    if (city && city !== selectedCity) setSelectedCity(city);
  }, [city, selectedCity, setSelectedCity]);

  const search = usePropertySearch(filters, listingFilters);
  const { results } = search;
  const total = isApiMode ? (search.total ?? results.length) : results.length;

  const countResults = useCallback(
    (draft: PropertyFilters) => (isApiMode ? null : filterProperties(properties, city, draft, listingFilters).length),
    [isApiMode, properties, city, listingFilters],
  );

  const activeCount = countActiveFilters(filters);
  const exampleLocality = DESTINATIONS.find((d) => d.name.toLowerCase() === city.toLowerCase())?.topLocalities[0];
  const searchText = filters.locality || filters.query;

  const toggle = (patch: Partial<PropertyFilters>) => {
    if (Platform.OS !== "web") Haptics.selectionAsync().catch(() => {});
    setFilters((f) => ({ ...f, ...patch }));
  };

  const pills = [
    {
      key: "buy",
      label: "Buy",
      active: filters.purpose === "buy",
      onPress: () => toggle({ purpose: filters.purpose === "buy" ? "all" : "buy" }),
    },
    {
      key: "rent",
      label: "Rent",
      active: filters.purpose === "rent",
      onPress: () => toggle({ purpose: filters.purpose === "rent" ? "all" : "rent" }),
    },
    {
      key: "rera",
      label: "RERA only",
      active: filters.reraApprovedOnly,
      onPress: () => toggle({ reraApprovedOnly: !filters.reraApprovedOnly }),
    },
  ];

  const subtitle = search.isLoading
    ? "Loading…"
    : `${total} propert${total === 1 ? "y" : "ies"} · ${SORT_SUBTITLE[filters.sort]}`;

  return (
    <Screen
      title={`Homes in ${city}`}
      subtitle={subtitle}
      fallbackHref={"/(tabs)/explore" as Href}
      scroll={false}
      contentStyle={styles.screen}
    >
      <FlatList
        data={search.isLoading ? [] : results}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <HomePropertyPick property={item} showSave />}
        onEndReached={search.loadMore}
        onEndReachedThreshold={0.6}
        refreshing={search.isRefreshing}
        onRefresh={isApiMode ? search.refresh : undefined}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <View style={styles.header}>
            <SearchField
              value={searchText}
              onChangeText={(text) => setFilters((f) => ({ ...f, locality: text, query: "" }))}
              placeholder={exampleLocality ? `Search locality, e.g. ${exampleLocality}` : "Search locality"}
            />
            <View style={styles.pills}>
              <Pressable
                onPress={() => setSheetVisible(true)}
                accessibilityRole="button"
                accessibilityLabel={activeCount ? `Filters, ${activeCount} active` : "Filters"}
                style={[styles.pill, styles.pillActive]}
              >
                <Text style={[styles.pillText, styles.pillTextActive]}>
                  {activeCount ? `Filters · ${activeCount}` : "Filters"}
                </Text>
              </Pressable>
              {pills.map((p) => (
                <Pressable
                  key={p.key}
                  onPress={p.onPress}
                  accessibilityRole="button"
                  accessibilityState={{ selected: p.active }}
                  style={[styles.pill, p.active && styles.pillActive]}
                >
                  <Text style={[styles.pillText, p.active && styles.pillTextActive]}>{p.label}</Text>
                </Pressable>
              ))}
            </View>
            {search.isLoading ? (
              <>
                <PropertyCardSkeleton />
                <PropertyCardSkeleton />
              </>
            ) : null}
          </View>
        }
        ListFooterComponent={
          search.isFetchingMore ? <ActivityIndicator color={colors.accent} style={styles.more} /> : undefined
        }
        ListEmptyComponent={
          search.isLoading ? undefined : search.isError ? (
            <ErrorState onRetry={search.refresh} />
          ) : (
            <EmptyState
              icon={SearchX}
              title={`No homes match in ${city}`}
              message="Try another locality or clear the filters."
              actionLabel="Clear filters"
              onAction={() => setFilters(defaultFilters)}
            />
          )
        }
      />

      <FilterSheet
        visible={sheetVisible}
        filters={filters}
        countResults={countResults}
        onApply={setFilters}
        onClose={() => setSheetVisible(false)}
        listingFilters={listingFilters}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, paddingHorizontal: 0, paddingTop: 0, paddingBottom: 0, gap: 0 },
  list: { padding: spacing.xl, gap: spacing.lg, flexGrow: 1 },
  header: { gap: spacing.lg },
  pills: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
  pill: {
    paddingHorizontal: spacing.lg,
    paddingVertical: 10,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  pillActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  pillText: { ...type.label, fontSize: 13, lineHeight: 16, color: colors.ink },
  pillTextActive: { color: colors.onPrimary },
  more: { marginVertical: spacing.lg },
});
