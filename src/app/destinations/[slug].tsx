import { useQuery } from "@tanstack/react-query";
import { useLocalSearchParams, useRouter, type Href } from "expo-router";
import React, { useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import {
  Button,
  EmptyState,
  ErrorState,
  HeroScreen,
  ListRow,
  ListSection,
  PhotoHero,
  PropertyCardSkeleton,
  Screen,
  SegmentedControl,
  useBack,
} from "@/components/ds";
import { HomePropertyPick } from "@/components/home/HomePropertyPick";
import { Building2, MapPin, Sparkles, Store, Users } from "@/components/ui/icons";
import { useApp } from "@/context/AppContext";
import { getDestinationBySlug } from "@/data/destinations";
import { weddingCatalogFor } from "@/data/wedding-venues";
import { isApiMode } from "@/lib/api/config";
import { apiListPropertiesPage } from "@/lib/api/services/properties";
import { isDealerCategory } from "@/lib/is-dealer-category";
import { colors, radius, spacing, type } from "@/theme/tokens";

type Tab = "homes" | "dealers";

/** Figma 03 · City detail — photo hero, about card, Homes / Dealers tabs, localities, venues. */
export default function DestinationDetailScreen() {
  const router = useRouter();
  const back = useBack("/destinations" as Href);
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const { properties, directoryProfiles, setSelectedCity, mergeProperties } = useApp();
  const destination = useMemo(() => (slug ? getDestinationBySlug(slug) : undefined), [slug]);
  const [tab, setTab] = useState<Tab>("homes");

  const live = useQuery({
    queryKey: ["properties", "destination", destination?.name],
    queryFn: async () => {
      const page = await apiListPropertiesPage({
        city: destination!.name,
        status: "Active",
        limit: 12,
      });
      mergeProperties(page.items);
      return page;
    },
    enabled: isApiMode && Boolean(destination),
  });

  const dealers = useMemo(() => {
    if (!destination) return [];
    return directoryProfiles.filter(
      (d) =>
        isDealerCategory(d.category) &&
        d.listingActive !== false &&
        d.city.trim().toLowerCase() === destination.name.toLowerCase(),
    );
  }, [directoryProfiles, destination]);

  if (!destination) {
    return (
      <Screen title="City" fallbackHref={"/destinations" as Href}>
        <EmptyState
          icon={MapPin}
          title="City not found"
          message="Pick another market from the cities list."
          actionLabel="All cities"
          onAction={() => router.replace("/destinations" as Href)}
        />
      </Screen>
    );
  }

  const listings = isApiMode
    ? (live.data?.items ?? [])
    : properties.filter(
        (p) => p.status === "Active" && p.city.trim().toLowerCase() === destination.name.toLowerCase(),
      );
  const listingTotal = isApiMode ? (live.data?.total ?? listings.length) : listings.length;

  const wedding = weddingCatalogFor(destination.name);
  const venueCount = wedding.venues.length;

  const browseCity = (locality?: string) => {
    setSelectedCity(destination.name);
    const params: Record<string, string> = { city: destination.name };
    if (locality) params.locality = locality;
    router.push({ pathname: "/listings", params } as Href);
  };

  const openDealers = () => {
    setSelectedCity(destination.name);
    router.push("/brokers" as Href);
  };

  const dealerRows = (limit?: number) =>
    (limit ? dealers.slice(0, limit) : dealers).map((d) => (
      <ListRow
        key={d.id}
        icon={Store}
        title={d.firmName}
        subtitle={d.ownerName ? `Agent · ${d.ownerName}` : d.category}
        onPress={() => router.push({ pathname: "/broker/[id]", params: { id: d.id } })}
      />
    ));

  return (
    <HeroScreen
      hero={
        <PhotoHero
          uri={destination.image}
          onBack={back}
          title={destination.name}
          subtitle={`${destination.tag} · ${destination.title}`}
        />
      }
      footer={
        <Button
          label={
            listingTotal > 0
              ? `Browse ${listingTotal} home${listingTotal === 1 ? "" : "s"}`
              : `Browse homes in ${destination.name}`
          }
          onPress={() => browseCity()}
          style={{ flex: 1 }}
        />
      }
    >
      <View style={styles.about}>
        <Text style={styles.aboutText}>{destination.desc}</Text>
      </View>

      <SegmentedControl<Tab>
        segments={[
          { value: "homes", label: "Homes" },
          { value: "dealers", label: "Dealers" },
        ]}
        value={tab}
        onChange={setTab}
      />

      {tab === "homes" ? (
        <>
          <View style={styles.section}>
            <View style={styles.head}>
              <Text style={styles.heading}>Homes for sale & rent</Text>
              <Text style={styles.meta}>
                {isApiMode && live.isLoading
                  ? "Loading…"
                  : listingTotal > 0
                    ? `${listingTotal} active`
                    : "None live yet"}
              </Text>
            </View>
            {isApiMode && live.isLoading ? (
              <PropertyCardSkeleton />
            ) : isApiMode && live.isError ? (
              <ErrorState onRetry={() => void live.refetch()} />
            ) : listings.length === 0 ? (
              <EmptyState
                compact
                icon={Building2}
                title={`No listings in ${destination.name}`}
                message="Open the listings to search buy, rent and plots."
                actionLabel="See listings"
                onAction={() => browseCity()}
              />
            ) : (
              listings.slice(0, 3).map((p) => <HomePropertyPick key={p.id} property={p} />)
            )}
          </View>

          <View style={styles.localities}>
            <Text style={styles.heading}>Popular localities</Text>
            <Text style={styles.meta}>Tap to search homes in that area</Text>
            <View style={styles.chips}>
              {destination.topLocalities.map((locality) => (
                <Pressable
                  key={locality}
                  onPress={() => browseCity(locality)}
                  accessibilityRole="button"
                  accessibilityLabel={`Homes in ${locality}`}
                  style={({ pressed }) => [styles.chip, pressed && styles.chipPressed]}
                >
                  <Text style={styles.chipText}>{locality}</Text>
                </Pressable>
              ))}
            </View>
          </View>

          <ListSection title="Dealers here">
            {dealerRows(1)}
            <ListRow icon={Users} title="See all dealers" onPress={openDealers} />
          </ListSection>
        </>
      ) : dealers.length > 0 ? (
        <ListSection title={`${dealers.length} dealer${dealers.length === 1 ? "" : "s"} in ${destination.name}`}>
          {dealerRows()}
          <ListRow icon={Users} title="See all dealers" onPress={openDealers} />
        </ListSection>
      ) : (
        <EmptyState
          compact
          icon={Store}
          title={`No dealers in ${destination.name} yet`}
          message="Browse dealers across all cities."
          actionLabel="See all dealers"
          onAction={openDealers}
        />
      )}

      {venueCount > 0 ? (
        <ListSection>
          <ListRow
            icon={Sparkles}
            title="Wedding venues"
            subtitle={`${venueCount} venue${venueCount === 1 ? "" : "s"}`}
            onPress={() =>
              router.push({ pathname: "/wedding-venues/[slug]", params: { slug: destination.slug } } as Href)
            }
          />
        </ListSection>
      ) : null}
    </HeroScreen>
  );
}

const styles = StyleSheet.create({
  about: {
    padding: spacing.lg,
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    borderCurve: "continuous",
    borderWidth: 1,
    borderColor: colors.border,
  },
  aboutText: { ...type.label, color: colors.inkSecondary },
  section: { gap: spacing.md },
  head: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: spacing.md },
  heading: { ...type.headingL, color: colors.ink },
  meta: { ...type.caption, color: colors.inkMuted },
  localities: { gap: spacing.sm },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  chipPressed: { backgroundColor: colors.surfaceSubtle },
  chipText: { ...type.labelM, color: colors.inkSecondary },
});
