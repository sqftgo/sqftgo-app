import { useQuery } from "@tanstack/react-query";
import * as Haptics from "expo-haptics";
import { useRouter, type Href } from "expo-router";
import React, { useMemo, useState } from "react";
import { FlatList, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import { Chip, DealerCardSkeleton, ErrorState, Screen, SearchField, useRequireAuth } from "@/components/ds";
import { HomeDealerCard } from "@/components/home/HomeCards";
import CitySelectionModal from "@/components/ui/CitySelectionModal";
import { EmptyState } from "@/components/ui/empty-state";
import { Briefcase, MapPin, NavArrowRight, Store } from "@/components/ui/icons";
import { HeaderPillButton } from "@/components/ui/screen-navbar";
import { useApp } from "@/context/AppContext";
import { directoryCategories } from "@/data/directory";
import type { DirectoryCategory, DirectoryProfile } from "@/data/types";
import { isApiMode } from "@/lib/api/config";
import { apiListDealerDirectory } from "@/lib/api/services/dealers";
import { isDealerCategory, isDirectoryVerified } from "@/lib/is-dealer-category";
import { colors, radius, spacing, type } from "@/theme/tokens";

type CategoryFilter = DirectoryCategory | "all";

function matchesQuery(p: DirectoryProfile, q: string) {
  return (
    p.firmName.toLowerCase().includes(q) ||
    p.ownerName.toLowerCase().includes(q) ||
    p.category.toLowerCase().includes(q) ||
    (p.description ?? "").toLowerCase().includes(q) ||
    (p.specialties ?? []).some((s) => s.toLowerCase().includes(q))
  );
}

export default function DealersDirectoryScreen() {
  const router = useRouter();
  const requireAuth = useRequireAuth();
  const { directoryProfiles, selectedCity, userRole, isLoggedIn } = useApp();

  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<CategoryFilter>("all");
  const [cityModalVisible, setCityModalVisible] = useState(false);

  const city = selectedCity && selectedCity.toLowerCase() !== "all india" ? selectedCity : undefined;
  const search = query.trim();
  const categoryLabel =
    category === "all" ? null : directoryCategories.find((c) => c.id === category)?.label ?? category;

  const dealersQuery = useQuery({
    queryKey: ["dealer-directory", city ?? "all", search, category],
    queryFn: () =>
      apiListDealerDirectory({
        city,
        search: search || undefined,
        category: category === "all" ? undefined : category,
        limit: 60,
      }),
    enabled: isApiMode,
  });

  const dealers = useMemo(() => {
    const base = isApiMode
      ? (dealersQuery.data ?? [])
      : directoryProfiles.filter((p) => isDealerCategory(p.category) && p.listingActive !== false);

    let list = base.filter((p) => isDealerCategory(p.category) && p.listingActive !== false);

    // Safety net when the API ignores category / city / search.
    if (city) {
      list = list.filter((p) => p.city.trim().toLowerCase() === city.toLowerCase());
    }
    if (category !== "all") {
      list = list.filter((p) => p.category === category);
    }
    const q = search.toLowerCase();
    if (q) list = list.filter((p) => matchesQuery(p, q));

    return [...list].sort(
      (a, b) => Number(isDirectoryVerified(b)) - Number(isDirectoryVerified(a)),
    );
  }, [dealersQuery.data, directoryProfiles, city, category, search]);

  const setCategoryFilter = (next: CategoryFilter) => {
    if (process.env.EXPO_OS === "ios") Haptics.selectionAsync();
    setCategory(next);
  };

  const clearFilters = () => {
    if (process.env.EXPO_OS === "ios") Haptics.selectionAsync();
    setCategory("all");
    setQuery("");
  };

  const hasActiveFilters = Boolean(search || category !== "all");
  const loading = isApiMode && dealersQuery.isLoading;

  const emptyMessage = (() => {
    if (search && categoryLabel) {
      return `No ${categoryLabel.toLowerCase()} match “${search}” in ${city ?? "India"}.`;
    }
    if (search) return `No dealers match “${search}” in ${city ?? "India"}.`;
    if (categoryLabel) {
      return `No ${categoryLabel.toLowerCase()} in ${city ?? "India"} yet. Try another category or city.`;
    }
    return `No dealers listed in ${city ?? "India"} yet. Try another city.`;
  })();

  const openRegister = () => {
    if (isLoggedIn) {
      router.push("/dealer-register" as Href);
      return;
    }
    requireAuth("Sign in to register as a dealer on SqftGo.", () => {
      router.push("/dealer-register" as Href);
    });
  };

  const subtitle = loading
    ? `Looking up dealers in ${selectedCity}…`
    : `${dealers.length} dealer${dealers.length === 1 ? "" : "s"} in ${selectedCity}`;

  // Figma 03 · Dealers: header with city pill, search, category chips, Card/Dealer v2 list, pro banner.
  return (
    <Screen
      title="Dealers"
      subtitle={subtitle}
      fallbackHref={"/" as Href}
      scroll={false}
      contentStyle={styles.screen}
      rightAction={
        <HeaderPillButton
          icon={MapPin}
          label={selectedCity}
          dropdown
          accessibilityLabel={`Change city, currently ${selectedCity}`}
          onPress={() => setCityModalVisible(true)}
        />
      }
    >
      <FlatList
        data={loading ? [] : dealers}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <HomeDealerCard profile={item} actions />}
        refreshing={dealersQuery.isRefetching}
        onRefresh={isApiMode ? () => void dealersQuery.refetch() : undefined}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <View style={styles.header}>
            <SearchField value={query} onChangeText={setQuery} placeholder="Search by name, firm, or specialty" />
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.chipsRail}
              contentContainerStyle={styles.chips}
            >
              <Chip label="All" selected={category === "all"} onPress={() => setCategoryFilter("all")} />
              {directoryCategories.map((cat) => (
                <Chip
                  key={cat.id}
                  label={cat.label}
                  selected={category === cat.id}
                  onPress={() => setCategoryFilter(category === cat.id ? "all" : cat.id)}
                />
              ))}
            </ScrollView>
            {!loading && dealers.length > 0 ? (
              <Text style={styles.caption}>
                {categoryLabel ?? "All dealers"} · verified partners shown first
              </Text>
            ) : null}
            {loading ? (
              <View style={{ gap: spacing.md }}>
                <DealerCardSkeleton />
                <DealerCardSkeleton />
              </View>
            ) : null}
          </View>
        }
        ListFooterComponent={
          userRole !== "broker" ? (
            <Pressable
              onPress={openRegister}
              accessibilityRole="button"
              accessibilityLabel="Are you a Real Estate Professional? Register as a dealer"
              style={({ pressed }) => [styles.banner, pressed && { opacity: 0.92 }]}
            >
              <View style={styles.bannerCopy}>
                <Text style={styles.bannerTitle}>Are you a Real Estate Professional?</Text>
                <Text style={styles.bannerBody}>Grow your business with SqftGo list properties and get verified.</Text>
              </View>
              <NavArrowRight size={20} color={colors.onPrimary} />
            </Pressable>
          ) : undefined
        }
        ListEmptyComponent={
          loading ? undefined : dealersQuery.isError ? (
            <ErrorState onRetry={() => void dealersQuery.refetch()} />
          ) : (
            <EmptyState
              icon={hasActiveFilters ? Briefcase : Store}
              title={hasActiveFilters ? "No matches" : "No dealers found"}
              message={emptyMessage}
              actionLabel={hasActiveFilters ? "Clear filters" : "Change city"}
              onAction={hasActiveFilters ? clearFilters : () => setCityModalVisible(true)}
            />
          )
        }
      />

      <CitySelectionModal visible={cityModalVisible} onClose={() => setCityModalVisible(false)} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, paddingHorizontal: 0, paddingTop: 0, paddingBottom: 0, gap: 0 },
  list: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xxl,
    gap: spacing.md,
    flexGrow: 1,
  },
  header: { gap: spacing.md },
  chipsRail: { marginHorizontal: -spacing.xl },
  chips: { gap: spacing.sm, paddingHorizontal: spacing.xl },
  caption: { ...type.caption, color: colors.inkMuted },
  banner: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.lg,
    borderCurve: "continuous",
    backgroundColor: colors.primary,
  },
  bannerCopy: { flex: 1, gap: spacing.xs },
  bannerTitle: { ...type.labelStrong, color: colors.onPrimary },
  bannerBody: { ...type.caption, color: colors.onPrimary },
});
