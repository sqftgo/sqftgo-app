import { useQuery } from "@tanstack/react-query";
import * as Haptics from "expo-haptics";
import { useRouter, type Href } from "expo-router";
import React, { useMemo, useState } from "react";
import { FlatList, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useRequireAuth } from "@/components/ds/AuthGate";
import { ErrorState } from "@/components/ds/ErrorState";
import { CategoryStrip, type CategoryShortcut } from "@/components/ui/category-strip";
import CitySelectionModal from "@/components/ui/CitySelectionModal";
import { EmptyState } from "@/components/ui/empty-state";
import { ExpertCard } from "@/components/ui/expert-card";
import {
  Bell,
  Building2,
  Community,
  Home as HomeIcon,
  KeyRound,
  Leaf,
  MapPin,
  Plus,
  Shop,
} from "@/components/ui/icons";
import { NotificationsSheet, useNotifications } from "@/components/ui/notifications-sheet";
import { ProjectCard } from "@/components/ui/project-card";
import { PropertyCard } from "@/components/ui/property-card";
import { ScreenNavbar } from "@/components/ui/screen-navbar";
import { SearchEntry } from "@/components/ui/search-entry";
import { DestinationCard } from "@/components/destinations/destination-card";
import { SectionHeader } from "@/components/ui/section-header";
import { useApp } from "@/context/AppContext";
import { DESTINATIONS } from "@/data/destinations";
import { apiListProjects } from "@/lib/api/services/projects";
import type { PurposeFilter } from "@/lib/filters";
import { displayNameFromEmail, greetingForHour } from "@/lib/format";
import { isDealerCategory } from "@/lib/is-dealer-category";
import { colors, layout, radius, shadow, spacing, type } from "@/theme/tokens";

type BrowseIntent = PurposeFilter | "commercial" | "plot";

function isAllIndia(city: string) {
  return !city || city.toLowerCase() === "all india";
}

function matchesCity(city: string, selected: string) {
  return isAllIndia(selected) || city.trim().toLowerCase() === selected.trim().toLowerCase();
}

export default function HomeScreen() {
  const router = useRouter();
  const {
    properties,
    selectedCity,
    userEmail,
    userName,
    profile,
    directoryProfiles,
    canPostListing,
    isApiMode,
    catalogLoadFailed,
    reloadCatalog,
  } = useApp();
  const [refreshing, setRefreshing] = useState(false);
  const requireAuth = useRequireAuth();

  const [cityModalVisible, setCityModalVisible] = useState(false);
  const [notificationsVisible, setNotificationsVisible] = useState(false);
  const { notifications, unreadCount, markRead, markAllRead } = useNotifications();

  const firstName = useMemo(() => {
    const raw = (userName || profile?.name || "").trim();
    if (raw && !/^user$/i.test(raw)) return raw.split(/\s+/)[0];
    const fromEmail = displayNameFromEmail(userEmail).split(/\s+/)[0];
    return fromEmail && !/^user$/i.test(fromEmail) ? fromEmail : "there";
  }, [userName, profile?.name, userEmail]);

  const allIndia = isAllIndia(selectedCity);

  const topPicks = useMemo(() => {
    const active = properties.filter((p) => p.status === "Active" && matchesCity(p.city, selectedCity));
    const featured = active.filter((p) => p.featured);
    return (featured.length > 0 ? featured : active).slice(0, 4);
  }, [properties, selectedCity]);

  const cityExperts = useMemo(
    () =>
      directoryProfiles
        .filter((d) => isDealerCategory(d.category) && matchesCity(d.city, selectedCity))
        .slice(0, 2),
    [directoryProfiles, selectedCity],
  );

  const projects = useQuery({
    queryKey: ["projects", "home", allIndia ? "all" : selectedCity],
    queryFn: async () =>
      (await apiListProjects({ city: allIndia ? undefined : selectedCity, limit: 10 })).filter(
        (p) => p.status === "Active" || !p.status,
      ),
    enabled: isApiMode,
    staleTime: 5 * 60_000,
  });
  const newProjects = projects.data ?? [];

  const onRefresh = async () => {
    setRefreshing(true);
    await Promise.all([reloadCatalog(), isApiMode ? projects.refetch() : null]);
    setRefreshing(false);
  };

  const goToExplore = (purpose?: BrowseIntent, typeParam?: string) => {
    const params: Record<string, string> = {};
    if (purpose === "commercial") params.type = "commercial";
    else if (purpose === "plot") params.type = "Industrial Plot";
    else if (purpose) params.purpose = purpose;
    if (typeParam) params.type = typeParam;
    router.push({ pathname: "/(tabs)/explore", params });
  };

  const openCategory = (purpose?: BrowseIntent, typeParam?: string) => {
    if (process.env.EXPO_OS === "ios") Haptics.selectionAsync();
    goToExplore(purpose, typeParam);
  };

  const categories: CategoryShortcut[] = [
    { id: "buy", label: "Buy", icon: HomeIcon, tint: colors.primary, accessibilityLabel: "Browse homes for sale", onPress: () => openCategory("buy") },
    { id: "rent", label: "Rent", icon: KeyRound, tint: colors.accent, accessibilityLabel: "Browse rentals", onPress: () => openCategory("rent") },
    { id: "plot", label: "Plots", icon: Community, tint: colors.success, accessibilityLabel: "Browse industrial plots", onPress: () => openCategory("plot") },
    { id: "commercial", label: "Shops", icon: Shop, tint: colors.info, accessibilityLabel: "Browse shops and offices", onPress: () => openCategory("commercial") },
    { id: "farm", label: "Farm", icon: Leaf, tint: colors.success, accessibilityLabel: "Browse agricultural land", onPress: () => openCategory(undefined, "Agricultural Land") },
  ];

  const listProperty = () =>
    requireAuth("Sign in to list your property and reach buyers in your city.", () =>
      router.push((canPostListing ? "/post-property" : "/my-listings") as Href),
    );

  return (
    <SafeAreaView edges={["top"]} style={styles.root}>
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scroll}
        refreshControl={isApiMode ? <RefreshControl refreshing={refreshing} onRefresh={onRefresh} /> : undefined}
      >
        <View style={[styles.pad, styles.top]}>
          <ScreenNavbar
            eyebrow={`${greetingForHour(new Date().getHours())}, ${firstName}`}
            title={selectedCity}
            onPressTitle={() => setCityModalVisible(true)}
            actions={[
              { icon: Bell, label: "Notifications", badge: unreadCount > 0, onPress: () => setNotificationsVisible(true) },
            ]}
          />
          <SearchEntry label="Search locality or keyword" onPress={() => goToExplore()} />
          <CategoryStrip items={categories} />
        </View>

        <View style={{ gap: spacing.md }}>
          <View style={styles.pad}>
            <SectionHeader
              title={allIndia ? "Top picks" : `Top picks in ${selectedCity}`}
              actionLabel={topPicks.length > 0 ? "See all" : undefined}
              onAction={topPicks.length > 0 ? () => goToExplore() : undefined}
            />
          </View>
          {topPicks.length > 0 ? (
            <View style={[styles.pad, { gap: layout.itemGap }]}>
              {topPicks.map((item) => (
                <PropertyCard key={item.id} property={item} />
              ))}
            </View>
          ) : catalogLoadFailed ? (
            <View style={styles.pad} accessibilityLiveRegion="polite">
              <ErrorState
                offline
                title="Couldn't load listings"
                message="Check your connection and try again."
                onRetry={refreshing ? undefined : () => void onRefresh()}
              />
            </View>
          ) : (
            <View style={styles.pad}>
              <EmptyState
                compact
                icon={MapPin}
                title={`No listings in ${selectedCity} yet`}
                message="Try another city from the header, or be the first to list here."
                actionLabel="List a property"
                onAction={listProperty}
              />
            </View>
          )}
        </View>

        {newProjects.length > 0 ? (
          <View style={{ gap: spacing.md }}>
            <View style={styles.pad}>
              <SectionHeader title="New projects" actionLabel="See all" onAction={() => router.push("/projects" as Href)} />
            </View>
            <FlatList
              horizontal
              data={newProjects}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => <ProjectCard project={item} variant="compact" />}
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingHorizontal: spacing.lg, gap: spacing.md }}
            />
          </View>
        ) : null}

        <View style={{ gap: spacing.md }}>
          <View style={styles.pad}>
            <SectionHeader
              title="Cities on SqftGo"
              actionLabel="See all"
              onAction={() => router.push("/destinations" as Href)}
            />
          </View>
          <FlatList
            horizontal
            data={DESTINATIONS}
            keyExtractor={(item) => item.slug}
            renderItem={({ item }) => {
              const listingCount = properties.filter(
                (p) => p.status === "Active" && p.city.trim().toLowerCase() === item.name.toLowerCase(),
              ).length;
              return (
                <DestinationCard
                  destination={item}
                  variant="rail"
                  listingCount={listingCount}
                  browseHomes
                />
              );
            }}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: spacing.lg, gap: spacing.md }}
          />
        </View>

        {cityExperts.length > 0 ? (
          <View style={[styles.pad, { gap: spacing.md }]}>
            <SectionHeader title="Trusted dealers" actionLabel="View all" onAction={() => router.push("/brokers" as Href)} />
            <View style={{ gap: spacing.md }}>
              {cityExperts.map((expert) => (
                <ExpertCard key={expert.id} profile={expert} />
              ))}
            </View>
          </View>
        ) : null}

        <View style={styles.pad}>
          <Pressable
            onPress={listProperty}
            accessibilityRole="button"
            accessibilityLabel="List your property for free"
            style={({ pressed }) => [styles.sellCard, pressed && { opacity: 0.92 }]}
          >
            <View style={styles.sellIcon}>
              <Plus size={22} color={colors.onAccent} strokeWidth={2.5} />
            </View>
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={styles.sellTitle}>List your property free</Text>
              <Text style={styles.sellText}>
                Reach buyers and tenants in {allIndia ? "your city" : selectedCity}
              </Text>
            </View>
            <Building2 size={24} color={colors.onPrimaryMuted} />
          </Pressable>
        </View>
      </ScrollView>

      <CitySelectionModal visible={cityModalVisible} onClose={() => setCityModalVisible(false)} />
      <NotificationsSheet
        visible={notificationsVisible}
        onClose={() => setNotificationsVisible(false)}
        notifications={notifications}
        unreadCount={unreadCount}
        onMarkRead={markRead}
        onMarkAllRead={markAllRead}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  scroll: { paddingBottom: spacing.xxl + spacing.lg, gap: layout.sectionGap },
  pad: { paddingHorizontal: layout.gutter },
  top: { gap: spacing.lg, paddingTop: spacing.xs },
  sellCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    backgroundColor: colors.primary,
    borderRadius: radius.xl,
    borderCurve: "continuous",
    padding: spacing.lg,
    boxShadow: shadow.raised,
  },
  sellIcon: {
    width: 46,
    height: 46,
    borderRadius: radius.sm,
    borderCurve: "continuous",
    backgroundColor: colors.accent,
    alignItems: "center",
    justifyContent: "center",
  },
  sellTitle: { ...type.emphasis, color: colors.onPrimary },
  sellText: { ...type.caption, color: colors.onPrimaryMuted },
});
