import { useQuery } from "@tanstack/react-query";
import * as Haptics from "expo-haptics";
import { useRouter, type Href } from "expo-router";
import React, { useMemo, useState } from "react";
import { FlatList, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button, DealerCardSkeleton, ErrorState, IconButton, SearchField, useRequireAuth } from "@/components/ds";
import {
  ServiceCategorySheet,
  type ServiceCategorySheetTarget,
} from "@/components/services/ServiceCategorySheet";
import CitySelectionModal from "@/components/ui/CitySelectionModal";
import { RemovableFilterChip } from "@/components/ui/chip";
import { ExpertCard } from "@/components/ui/expert-card";
import {
  Briefcase,
  Calendar,
  ChevronDown,
  ChevronRight,
  Compass,
  MapPin,
} from "@/components/ui/icons";
import { SectionHeader } from "@/components/ui/section-header";
import { ALL_SERVICES_ICON, ServiceTile, serviceIconFor } from "@/components/ui/service-card";
import { useApp } from "@/context/AppContext";
import type { DirectoryProfile } from "@/data/types";
import { useMyServiceProfile } from "@/hooks/use-my-service-profile";
import { useServiceTypes } from "@/hooks/use-service-types";
import { isApiMode } from "@/lib/api/config";
import { apiListServicePartners, type ServiceType } from "@/lib/api/services/services";
import { isDirectoryVerified, isServiceDirectoryCategory } from "@/lib/is-dealer-category";
import { colors, radius, spacing, type } from "@/theme/tokens";

/** Tiles shown before the grid collapses behind a "More" tile. */

/** Figma Category carousel: one horizontal row of 80pt tiles. */
function CategoryCarousel({ children }: { children: React.ReactNode[] }) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ gap: spacing.sm, paddingHorizontal: spacing.xl }}
      style={{ marginHorizontal: -spacing.xl, flexGrow: 0 }}
    >
      {children}
    </ScrollView>
  );
}

function matchesQuery(p: DirectoryProfile, q: string) {
  return (
    p.firmName.toLowerCase().includes(q) ||
    p.ownerName.toLowerCase().includes(q) ||
    p.category.toLowerCase().includes(q) ||
    (p.description ?? "").toLowerCase().includes(q) ||
    (p.servicesOffered ?? []).some((s) => s.toLowerCase().includes(q))
  );
}

function matchesType(p: DirectoryProfile, typeId: string, typeName: string) {
  return p.serviceTypeId === typeId || p.category === typeName;
}

export default function ServicesTabScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const requireAuth = useRequireAuth();
  const { selectedCity, directoryProfiles, serviceAccess } = useApp();
  const { types } = useServiceTypes();
  const myService = useMyServiceProfile();

  const [query, setQuery] = useState("");
  const [cityModalVisible, setCityModalVisible] = useState(false);
  const [activeType, setActiveType] = useState<string>("all");
  const [sheetTarget, setSheetTarget] = useState<ServiceCategorySheetTarget | null>(null);

  const city = selectedCity && selectedCity.toLowerCase() !== "all india" ? selectedCity : undefined;
  const search = query.trim();
  const activeTypeMeta = types.find((t) => t.id === activeType);
  const sheetType = sheetTarget?.kind === "category" ? sheetTarget.type : undefined;

  const partnersQuery = useQuery({
    queryKey: ["service-partners", city ?? "all", search, activeType],
    queryFn: () =>
      apiListServicePartners({
        city,
        search: search || undefined,
        serviceTypeId: activeTypeMeta?.id,
        category: activeTypeMeta?.name,
        limit: 60,
      }),
    enabled: isApiMode,
  });

  const partners = useMemo(() => {
    const base = isApiMode
      ? (partnersQuery.data ?? [])
      : directoryProfiles.filter(
          (p) =>
            isServiceDirectoryCategory(p.category) &&
            p.listingActive !== false &&
            (!city || p.city.trim().toLowerCase() === city.toLowerCase()),
        );
    const q = search.toLowerCase();
    let list = q && !isApiMode ? base.filter((p) => matchesQuery(p, q)) : base;
    // Safety net when the API ignores serviceTypeId / category.
    if (activeTypeMeta) {
      list = list.filter((p) => matchesType(p, activeTypeMeta.id, activeTypeMeta.name));
    }
    return [...list].sort(
      (a, b) => Number(isDirectoryVerified(b)) - Number(isDirectoryVerified(a)),
    );
  }, [partnersQuery.data, directoryProfiles, city, search, activeTypeMeta]);

  const handleSelectType = (id: string) => {
    if (process.env.EXPO_OS === "ios") Haptics.selectionAsync();
    setActiveType(id);
  };

  const openAllSheet = () => {
    if (process.env.EXPO_OS === "ios") Haptics.selectionAsync();
    setSheetTarget({ kind: "all" });
  };

  const openCategorySheet = (t: ServiceType) => {
    if (process.env.EXPO_OS === "ios") Haptics.selectionAsync();
    setSheetTarget({ kind: "category", type: t });
  };

  const closeSheet = () => setSheetTarget(null);

  const findPartners = (typeId: string) => {
    handleSelectType(typeId);
    closeSheet();
  };

  const sheetPartners = useMemo(() => {
    if (!sheetType) return [] as DirectoryProfile[];
    const base = isApiMode
      ? (partnersQuery.data ?? [])
      : directoryProfiles.filter(
          (p) =>
            isServiceDirectoryCategory(p.category) &&
            p.listingActive !== false &&
            (!city || p.city.trim().toLowerCase() === city.toLowerCase()),
        );
    return base.filter((p) => matchesType(p, sheetType.id, sheetType.name));
  }, [sheetType, isApiMode, partnersQuery.data, directoryProfiles, city]);

  const clearFilters = () => {
    if (process.env.EXPO_OS === "ios") Haptics.selectionAsync();
    setActiveType("all");
    setQuery("");
  };

  const openBookings = () => {
    requireAuth("Sign in to see the booking requests you sent to partners.", () => {
      router.push("/my-service-bookings");
    });
  };

  const hasServiceProfile = Boolean(myService.profile);
  const openListBusiness = () => {
    const href = (
      serviceAccess === "approved" ? "/services/dashboard" : hasServiceProfile ? "/services/manage" : "/services/register"
    ) as Href;
    if (hasServiceProfile) {
      router.push(href);
      return;
    }
    requireAuth("Sign in to list your service business on SqftGo.", () => {
      router.push(href);
    });
  };
  const listBusinessBanner = (
    <Pressable
      onPress={openListBusiness}
      accessibilityRole="button"
      style={({ pressed }) => [styles.banner, pressed && { opacity: 0.92 }]}
    >
      <View style={styles.bannerTile}>
        <Briefcase size={24} color={colors.onAccent} />
      </View>
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={styles.bannerTitle}>
          {hasServiceProfile ? "Manage your service profile" : "Are you a local service professional?"}
        </Text>
        <Text style={styles.bannerText}>
          {hasServiceProfile
            ? "Booking requests, details and verification."
            : "List your business and reach people moving to your city."}
        </Text>
      </View>
      <ChevronRight size={20} color={colors.onPrimary} />
    </Pressable>
  );

  const loading = isApiMode && partnersQuery.isLoading;
  const hasActiveFilters = Boolean(search || activeTypeMeta);

  const emptyMessage = search && activeTypeMeta
    ? `No ${activeTypeMeta.name.toLowerCase()} partners match “${search}”.`
    : search
      ? `No partners match “${search}”.`
      : activeTypeMeta
        ? `No ${activeTypeMeta.name.toLowerCase()} partners in ${city ?? "India"} yet.`
        : `No service partners in ${city ?? "India"} yet. Try another city.`;

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <View style={[styles.header, { paddingTop: insets.top }]}>
        <View style={styles.headerRow}>
          <Text style={styles.title} accessibilityRole="header">
            Services
          </Text>
          <Pressable
            onPress={() => setCityModalVisible(true)}
            accessibilityRole="button"
            accessibilityLabel={`Change city, currently ${selectedCity}`}
            hitSlop={4}
            style={({ pressed }) => [styles.cityPill, pressed && { opacity: 0.8 }]}
          >
            <MapPin size={16} color={colors.accent} />
            <Text style={styles.cityText} numberOfLines={1}>
              {selectedCity}
            </Text>
            <ChevronDown size={16} color={colors.inkMuted} />
          </Pressable>
          <IconButton icon={Calendar} onPress={openBookings} accessibilityLabel="My bookings" />
        </View>
      </View>

      <View style={styles.searchWrap}>
        <SearchField
          value={query}
          onChangeText={setQuery}
          onClear={() => setQuery("")}
          placeholder="Search architects, movers, vastu..."
          returnKeyType="search"
        />
        {hasActiveFilters ? (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: spacing.sm, paddingVertical: 2 }}
          >
            {activeTypeMeta ? (
              <RemovableFilterChip label={activeTypeMeta.name} onRemove={() => handleSelectType("all")} />
            ) : null}
            {search ? (
              <RemovableFilterChip label={`“${search}”`} onRemove={() => setQuery("")} />
            ) : null}
          </ScrollView>
        ) : null}
      </View>

      <FlatList
        data={loading ? [] : partners}
        keyExtractor={(item) => item.id}
        refreshing={partnersQuery.isRefetching}
        onRefresh={isApiMode ? () => void partnersQuery.refetch() : undefined}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        contentContainerStyle={{
          paddingHorizontal: spacing.xl,
          paddingTop: spacing.xs,
          paddingBottom: spacing.xxl,
          gap: spacing.md,
          flexGrow: 1,
        }}
        ListHeaderComponent={
          <View style={{ gap: spacing.xl, marginBottom: spacing.xs }}>
            {types.length > 0 ? (
              <View style={{ gap: spacing.md }}>
                <SectionHeader title="Browse by category" />
                <CategoryCarousel>
                  {[
                    <ServiceTile
                      key="all"
                      label="All"
                      icon={ALL_SERVICES_ICON}
                      selected={activeType === "all"}
                      onPress={openAllSheet}
                    />,
                    ...types.map((t) => (
                      <ServiceTile
                        key={t.id}
                        label={t.name}
                        icon={serviceIconFor(t.name, t.icon)}
                        selected={activeType === t.id}
                        onPress={() => openCategorySheet(t)}
                      />
                    )),
                  ]}
                </CategoryCarousel>
              </View>
            ) : null}

            <View style={styles.partnersHeader}>
              <SectionHeader title={activeTypeMeta?.name ?? "All partners"} />
              {!loading ? (
                <Text style={styles.partnersCount} numberOfLines={1}>
                  {partners.length === 0
                    ? `No partners in ${city ?? "India"}`
                    : partners.length === 1
                      ? `1 partner in ${city ?? "India"}`
                      : `${partners.length} partners in ${city ?? "India"}`}
                </Text>
              ) : null}
            </View>
            {loading ? (
              <View style={{ gap: spacing.md }}>
                <DealerCardSkeleton />
                <DealerCardSkeleton />
              </View>
            ) : null}
          </View>
        }
        ListFooterComponent={partners.length > 0 ? listBusinessBanner : undefined}
        ListEmptyComponent={
          loading ? undefined : partnersQuery.isError ? (
            <ErrorState onRetry={() => void partnersQuery.refetch()} />
          ) : (
            <View style={{ gap: spacing.xl }}>
              <View style={styles.empty}>
                <View style={styles.emptyIcon}>
                  <Compass size={28} color={colors.accent} />
                </View>
                <Text style={styles.emptyTitle}>{hasActiveFilters ? "No matches" : "No partners found"}</Text>
                <Text style={styles.emptyText}>{emptyMessage}</Text>
                <Button
                  label={hasActiveFilters ? "Clear filters" : "Change city"}
                  variant="tinted"
                  size="sm"
                  onPress={hasActiveFilters ? clearFilters : () => setCityModalVisible(true)}
                  style={{ width: 160 }}
                />
              </View>
              {listBusinessBanner}
            </View>
          )
        }
        renderItem={({ item }) => <ExpertCard profile={item} />}
      />
      <CitySelectionModal visible={cityModalVisible} onClose={() => setCityModalVisible(false)} />
      <ServiceCategorySheet
        visible={sheetTarget != null}
        target={sheetTarget}
        city={city}
        partnerCount={sheetPartners.length}
        samplePartnerName={sheetPartners[0]?.firmName}
        types={types}
        onClose={closeSheet}
        onFindPartners={findPartners}
        onSelectCategory={openCategorySheet}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  header: { backgroundColor: colors.surface, borderBottomWidth: 1, borderBottomColor: colors.border },
  headerRow: {
    minHeight: 64,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    paddingHorizontal: spacing.xl,
  },
  title: { ...type.hero, color: colors.ink, flex: 1 },
  cityPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    maxWidth: 160,
    height: 40,
    paddingHorizontal: spacing.md,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  cityText: { ...type.labelM, color: colors.ink, flexShrink: 1 },
  searchWrap: { paddingHorizontal: spacing.xl, paddingTop: spacing.lg, paddingBottom: spacing.md, gap: spacing.sm },
  partnersHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: spacing.md },
  partnersCount: { ...type.caption, color: colors.inkMuted, flexShrink: 1, textAlign: "right" },
  empty: {
    alignItems: "center",
    gap: spacing.sm,
    paddingVertical: 33,
    paddingHorizontal: spacing.xxl,
    borderRadius: radius.card,
    borderCurve: "continuous",
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  emptyIcon: {
    width: 64,
    height: 64,
    borderRadius: radius.full,
    backgroundColor: colors.accentSoft,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.xs,
  },
  emptyTitle: { ...type.headingL, color: colors.ink, textAlign: "center" },
  emptyText: { ...type.body, color: colors.inkMuted, textAlign: "center", marginBottom: spacing.sm },
  banner: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    padding: spacing.lg,
    marginTop: spacing.sm,
    borderRadius: radius.lg,
    borderCurve: "continuous",
    backgroundColor: colors.primary,
  },
  bannerTile: {
    width: 48,
    height: 48,
    borderRadius: radius.md,
    borderCurve: "continuous",
    backgroundColor: colors.accent,
    alignItems: "center",
    justifyContent: "center",
  },
  bannerTitle: { ...type.emphasis, color: colors.onPrimary },
  bannerText: { ...type.caption, color: colors.onPrimary },
});
