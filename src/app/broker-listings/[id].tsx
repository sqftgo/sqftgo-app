import { useQuery } from "@tanstack/react-query";
import { useLocalSearchParams, type Href } from "expo-router";
import React, { useMemo } from "react";
import { FlatList, StyleSheet } from "react-native";

import { Screen } from "@/components/ds/Screen";
import { HomePropertyPick } from "@/components/home/HomePropertyPick";
import { EmptyState } from "@/components/ui/empty-state";
import { Building2 } from "@/components/ui/icons";
import { useApp } from "@/context/AppContext";
import { isApiMode } from "@/lib/api/config";
import { apiGetDealer } from "@/lib/api/services/dealers";
import { filterDealerListings } from "@/lib/ownership";
import { spacing } from "@/theme/tokens";

/** Figma "Dealer listings" — every active listing from one dealer. */
export default function DealerListingsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { directoryProfiles, properties } = useApp();

  const cached = useMemo(() => directoryProfiles.find((d) => d.id === id), [directoryProfiles, id]);
  const remote = useQuery({
    queryKey: ["dealer", id],
    queryFn: () => apiGetDealer(id),
    enabled: isApiMode && Boolean(id),
  });
  const broker = remote.data ?? cached;
  const listings = useMemo(
    () => (broker ? filterDealerListings(properties, broker) : []),
    [properties, broker],
  );
  const firm = (broker?.firmName || broker?.ownerName || "Listings").trim();

  return (
    <Screen
      title={firm}
      subtitle={`${listings.length} listing${listings.length === 1 ? "" : "s"}`}
      scroll={false}
      fallbackHref={(id ? `/broker/${id}` : "/brokers") as Href}
    >
      <FlatList
        data={listings}
        keyExtractor={(p) => p.id}
        renderItem={({ item }) => <HomePropertyPick property={item} showSave />}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <EmptyState
            icon={Building2}
            title="No active listings"
            message="This dealer has no listings right now."
          />
        }
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xxl,
    gap: spacing.lg,
  },
});
