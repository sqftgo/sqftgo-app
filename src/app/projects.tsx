import { useQuery } from "@tanstack/react-query";
import { useRouter, type Href } from "expo-router";
import React from "react";
import { FlatList, RefreshControl, StyleSheet, Text, View } from "react-native";

import { Button, ErrorState, PropertyCardSkeleton, Screen } from "@/components/ds";
import { HomeProjectCard } from "@/components/home/HomeCards";
import { EmptyState } from "@/components/ui/empty-state";
import { Building2, Calendar } from "@/components/ui/icons";
import { useApp } from "@/context/AppContext";
import { isApiMode } from "@/lib/api/config";
import { apiListProjects } from "@/lib/api/services/projects";
import { colors, radius, spacing, type } from "@/theme/tokens";

export default function ProjectsBrowseScreen() {
  const router = useRouter();
  const { selectedCity } = useApp();
  const city = selectedCity && selectedCity.toLowerCase() !== "all india" ? selectedCity : undefined;
  const query = useQuery({
    queryKey: ["projects", "browse", city ?? "all"],
    queryFn: async () => (await apiListProjects({ city, limit: 50 })).filter((p) => p.status === "Active" || !p.status),
    enabled: isApiMode,
  });

  return (
    <Screen title="Projects" subtitle={city ? `Projects from our partners in ${city}` : "Projects from our partners"} scroll={false} contentStyle={{ paddingHorizontal: spacing.xl }} fallbackHref={"/" as Href}>
      {query.isPending && isApiMode ? (
        <View style={{ gap: spacing.md }}>
          <PropertyCardSkeleton />
          <PropertyCardSkeleton />
        </View>
      ) : query.isError ? (
        <ErrorState message="Check your connection and try again." onRetry={() => void query.refetch()} />
      ) : (
        <FlatList
          data={query.data ?? []}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <HomeProjectCard project={item} />}
          refreshControl={
            isApiMode ? (
              <RefreshControl refreshing={query.isRefetching} onRefresh={() => void query.refetch()} tintColor={colors.accent} />
            ) : undefined
          }
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ gap: spacing.lg, flexGrow: 1, paddingTop: spacing.lg, paddingBottom: spacing.xxl }}
          ListFooterComponent={
            <View style={styles.builder}>
              <View style={styles.builderIcon}>
                <Calendar size={32} color={colors.accent} />
              </View>
              <Text style={styles.builderTitle}>Are you a builder?</Text>
              <Text style={styles.builderBody}>List your project to reach buyers in your city.</Text>
              <Button
                label="Post a project"
                onPress={() => router.push("/post-project" as Href)}
                style={styles.builderBtn}
              />
            </View>
          }
          ListEmptyComponent={
            <EmptyState
              icon={Building2}
              title={isApiMode ? (city ? `No projects in ${city} yet` : "No active projects") : "Needs a connection"}
              message={isApiMode ? "New launches appear here as soon as they're approved." : "Connect the app to SqftGo to see live projects."}
            />
          }
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  builder: {
    alignItems: "center",
    gap: spacing.md,
    paddingHorizontal: spacing.xxl,
    paddingVertical: 36,
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    borderCurve: "continuous",
    borderWidth: 1,
    borderColor: colors.border,
  },
  builderIcon: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.accentSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  builderTitle: { ...type.heading, color: colors.ink, textAlign: "center" },
  builderBody: { ...type.label, color: colors.inkMuted, textAlign: "center" },
  builderBtn: { height: 44, paddingHorizontal: spacing.md, borderRadius: radius.md },
});
