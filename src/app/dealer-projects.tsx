import { useQuery, useQueryClient } from "@tanstack/react-query";
import { handleClientError } from "@/lib/handle-client-error";
import { Image } from "expo-image";
import { useLocalSearchParams, useRouter, type Href } from "expo-router";
import React, { useMemo, useState } from "react";
import { FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from "react-native";

import {
  Button,
  ChipGroup,
  ErrorState,
  IconButton,
  ListingRowSkeleton,
  Screen,
  StatusBadge,
  SwipeRow,
  toast,
  toneForStatus,
  type SwipeAction,
} from "@/components/ds";
import { appAlert } from "@/components/ui/app-alert";
import { EmptyState } from "@/components/ui/empty-state";
import { Archive, Building2, Plus, Trash2 } from "@/components/ui/icons";
import { formatProjectPriceRange } from "@/components/ui/project-card";
import type { Project } from "@/data/project";
import { isApiMode } from "@/lib/api/config";
import { apiDeleteProject, apiListProjects, apiUpdateProject } from "@/lib/api/services/projects";
import { colors, radius, shadow, spacing, type } from "@/theme/tokens";

const MINE_KEY = ["projects", "mine"] as const;

type ProjectFilter = "All" | "Active" | "Pending Review" | "Draft" | "Rejected" | "Sold";
const FILTERS: ProjectFilter[] = ["All", "Active", "Pending Review", "Draft", "Rejected", "Sold"];

export default function DealerProjectsScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const params = useLocalSearchParams<{ status?: string }>();
  const query = useQuery({
    queryKey: MINE_KEY,
    queryFn: () => apiListProjects({ mine: true, limit: 100 }),
    enabled: isApiMode,
  });
  const [filter, setFilter] = useState<ProjectFilter>(
    FILTERS.includes(params.status as ProjectFilter) ? (params.status as ProjectFilter) : "All",
  );

  const filtered = useMemo(() => {
    const items = query.data ?? [];
    return filter === "All" ? items : items.filter((p) => p.status === filter);
  }, [query.data, filter]);

  const replace = (updated: Project) =>
    queryClient.setQueryData<Project[]>(MINE_KEY, (prev) => prev?.map((p) => (p.id === updated.id ? updated : p)));

  const handleDelete = (item: Project) => {
    appAlert("Delete project?", `"${item.title}" will be removed permanently.`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            await apiDeleteProject(item.id);
            queryClient.setQueryData<Project[]>(MINE_KEY, (prev) => prev?.filter((p) => p.id !== item.id));
            void queryClient.invalidateQueries({ queryKey: ["projects"] });
            toast("Project deleted");
          } catch (e) {
            handleClientError(e, { title: "Couldn't delete", fallback: "Please try again." });
          }
        },
      },
    ]);
  };

  const handleSubmit = async (item: Project) => {
    try {
      replace(await apiUpdateProject(item.id, { status: "Pending Review" }));
      toast("Sent for review");
    } catch (e) {
      handleClientError(e, { title: "Couldn't submit", fallback: "Add at least one photo, then try again." });
    }
  };

  const handleToDraft = async (item: Project) => {
    try {
      replace(await apiUpdateProject(item.id, { status: "Draft" }));
      toast("Moved to draft");
    } catch (e) {
      handleClientError(e, { title: "Couldn't update", fallback: "Please try again." });
    }
  };

  const addAction = { icon: Plus, label: "Add project", tone: "accent" as const, onPress: () => router.push("/post-project" as Href) };

  return (
    <Screen
      title="My projects"
      variant="navy"
      rightAction={
        <IconButton icon={Plus} variant="glass" accessibilityLabel={addAction.label} onPress={addAction.onPress} />
      }
      scroll={false}
      contentStyle={{ paddingHorizontal: spacing.xl }}
      fallbackHref={"/(dealer)" as Href}
    >
      {!isApiMode ? (
        <EmptyState icon={Building2} title="Needs a connection" message="Projects are saved on SqftGo servers. Connect the app to manage them." />
      ) : query.isPending ? (
        <View style={{ gap: spacing.md }}>
          <ListingRowSkeleton />
          <ListingRowSkeleton />
          <ListingRowSkeleton />
        </View>
      ) : query.isError ? (
        <ErrorState message="Check your connection and try again." onRetry={() => void query.refetch()} />
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={query.isRefetching} onRefresh={() => void query.refetch()} tintColor={colors.accent} />
          }
          contentContainerStyle={styles.list}
          ListHeaderComponent={
            <ChipGroup
              options={FILTERS}
              value={filter}
              onChange={setFilter}
              labelFor={(f) => f}
            />
          }
          ListEmptyComponent={
            <EmptyState
              icon={Building2}
              title={filter === "All" ? "No projects yet" : `No ${filter.toLowerCase()} projects`}
              message="Showcase a new launch with its unit types, price range and photos."
              actionLabel="Add project"
              onAction={addAction.onPress}
            />
          }
          renderItem={({ item }) => {
            const actions: SwipeAction[] =
              item.status === "Active" ? [] : [{ label: "Delete", icon: Trash2, tone: "danger", onPress: () => handleDelete(item) }];
            const cover = item.images?.[0];
            return (
              <SwipeRow actions={actions}>
                <Pressable
                  onPress={() => router.push({ pathname: "/edit-project/[id]", params: { id: item.id } })}
                  accessibilityRole="button"
                  accessibilityHint="Opens the project editor"
                  style={({ pressed }) => [styles.card, pressed && { backgroundColor: colors.surfaceSubtle }]}
                >
                  <View style={styles.cover}>
                    {cover ? (
                      <Image source={{ uri: cover }} style={StyleSheet.absoluteFill} contentFit="cover" />
                    ) : (
                      <Building2 size={28} color={colors.inkMuted} />
                    )}
                    <View style={styles.badge}>
                      <StatusBadge label={item.status} tone={toneForStatus(item.status)} />
                    </View>
                  </View>
                  <View style={styles.body}>
                    <Text style={styles.price}>{formatProjectPriceRange(item.priceFrom, item.priceTo)}</Text>
                    <Text style={styles.title} numberOfLines={2}>
                      {item.title}
                    </Text>
                    <Text style={styles.meta} numberOfLines={1}>
                      {[item.locality, item.city].filter(Boolean).join(", ")}
                    </Text>
                  </View>
                  {item.status === "Rejected" && item.rejectionReason ? (
                    <Text style={[styles.rejection, styles.inset]}>Not approved: {item.rejectionReason}</Text>
                  ) : null}
                  <View style={[styles.actions, styles.inset]}>
                    {item.status === "Draft" ? (
                      <Button label="Submit for review" size="sm" onPress={() => void handleSubmit(item)} />
                    ) : null}
                    {item.status === "Pending Review" || item.status === "Rejected" ? (
                      <Button
                        label="Move to draft"
                        icon={Archive}
                        size="sm"
                        variant="secondary"
                        onPress={() => void handleToDraft(item)}
                      />
                    ) : null}
                  </View>
                </Pressable>
              </SwipeRow>
            );
          }}
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { gap: spacing.md, flexGrow: 1, paddingTop: spacing.lg, paddingBottom: spacing["3xl"] },
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    borderCurve: "continuous",
    overflow: "hidden",
    boxShadow: shadow.card,
  },
  cover: { height: 140, backgroundColor: colors.surfaceSubtle, alignItems: "center", justifyContent: "center" },
  badge: { position: "absolute", top: spacing.md, left: spacing.md },
  body: { padding: spacing.lg, gap: 2 },
  inset: { paddingHorizontal: spacing.lg, paddingBottom: spacing.md },
  title: { ...type.heading, color: colors.ink },
  meta: { ...type.caption, color: colors.inkMuted },
  price: { ...type.heading, color: colors.accent, fontVariant: ["tabular-nums"] },
  rejection: { ...type.caption, color: colors.danger },
  actions: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
});
