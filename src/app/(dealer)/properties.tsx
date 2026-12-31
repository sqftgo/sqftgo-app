import { useQuery, useQueryClient } from "@tanstack/react-query";
import { handleClientError } from "@/lib/handle-client-error";
import { Image } from "expo-image";
import { useLocalSearchParams, useRouter, type Href } from "expo-router";
import React, { useEffect, useMemo, useState } from "react";
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";

import {
  Button,
  ChipGroup,
  HeroStats,
  ListingRowSkeleton,
  OptionSelect,
  SegmentedControl,
  StatusBadge,
  toast,
  toneForStatus,
} from "@/components/ds";
import { DealerHeader } from "@/features/dealer/DealerHeader";
import { appAlert } from "@/components/ui/app-alert";
import { EmptyState } from "@/components/ui/empty-state";
import { Archive, Building2, ClipboardList, Home, Pencil, Plus, Send, Trash2 } from "@/components/ui/icons";
import { useListings, usePlatform, useSession } from "@/hooks/domain";
import type { Property, PropertyStatus, PropertyType } from "@/data/types";
import { apiGetListingQuota } from "@/lib/api/services/listing-plans";
import { apiListMyProperties } from "@/lib/api/services/properties";
import { PROPERTY_TYPE_OPTIONS } from "@/lib/filters";
import { formatPriceWithPeriod } from "@/lib/format";
import { ownsProperty } from "@/lib/ownership";
import { PROPERTY_STATUS_LABEL } from "@/lib/status-labels";
import { colors, radius, spacing, type } from "@/theme/tokens";

type Filter = PropertyStatus | "All";
type TypeFilter = PropertyType | "All";
type SortKey = "newest" | "price-desc" | "price-asc";

const FILTERS: Filter[] = ["All", "Draft", "Pending Review", "Active", "Sold", "Rented", "Rejected"];
const TYPE_FILTERS: TypeFilter[] = ["All", ...PROPERTY_TYPE_OPTIONS];

export default function DealerPropertiesScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const params = useLocalSearchParams<{ status?: string }>();
  const { isApiMode } = usePlatform();
  const { userEmail, profile } = useSession();
  const { properties, deleteProperty, updateProperty, mergeProperties, getLastActionError } = useListings();

  const [filter, setFilter] = useState<Filter>(
    FILTERS.includes(params.status as Filter) ? (params.status as Filter) : "All",
  );
  const [typeFilter, setTypeFilter] = useState<TypeFilter>("All");
  const [sort, setSort] = useState<SortKey>("newest");

  const mineQuery = useQuery({
    queryKey: ["properties", "mine"],
    queryFn: () => apiListMyProperties(100),
    enabled: isApiMode,
  });
  const quotaQuery = useQuery({
    queryKey: ["dealer", "listing-quota"],
    queryFn: apiGetListingQuota,
    enabled: isApiMode,
  });

  useEffect(() => {
    if (mineQuery.data) mergeProperties(mineQuery.data);
  }, [mineQuery.data, mergeProperties]);

  const mine = useMemo(
    () => mineQuery.data ?? properties.filter((p) => ownsProperty(p, { userId: profile?.id, email: userEmail })),
    [mineQuery.data, properties, profile?.id, userEmail],
  );
  const counts = useMemo(() => {
    const map = new Map<Filter, number>([["All", mine.length]]);
    for (const p of mine) map.set(p.status, (map.get(p.status) ?? 0) + 1);
    return map;
  }, [mine]);
  const filtered = useMemo(() => {
    let rows = filter === "All" ? mine : mine.filter((p) => p.status === filter);
    if (typeFilter !== "All") rows = rows.filter((p) => p.type === typeFilter);
    const sorted = [...rows];
    if (sort === "price-desc") sorted.sort((a, b) => b.price - a.price);
    else if (sort === "price-asc") sorted.sort((a, b) => a.price - b.price);
    // "newest" keeps API / merge order (already newest-first from server)
    return sorted;
  }, [mine, filter, typeFilter, sort]);

  const quota = quotaQuery.data;
  const atCap = Boolean(quota?.atCap && !quota.unlimited);

  const refresh = () => {
    void queryClient.invalidateQueries({ queryKey: ["properties", "mine"] });
    void queryClient.invalidateQueries({ queryKey: ["dealer", "listing-quota"] });
  };

  const handleDelete = (item: Property) => {
    appAlert("Delete listing?", `"${item.title}" will be removed for good.`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          const ok = await deleteProperty(item.id);
          if (!ok) {
            handleClientError(getLastActionError() ?? "Please try again.", { title: "Couldn't delete" });
            return;
          }
          refresh();
          toast("Listing deleted");
        },
      },
    ]);
  };

  const handleSubmit = async (item: Property) => {
    const updated = await updateProperty(item.id, { status: "Pending Review" });
    if (!updated) {
      handleClientError(getLastActionError() ?? "Open the listing and check the required fields.", { title: "Couldn't submit" });
      return;
    }
    refresh();
    toast("Sent for review");
  };

  const handleMoveToDraft = async (item: Property) => {
    const updated = await updateProperty(item.id, { status: "Draft" });
    if (!updated) {
      handleClientError(getLastActionError() ?? "Please try again.", { title: "Couldn't update" });
      return;
    }
    refresh();
    toast("Moved to draft");
  };

  const live = counts.get("Active") ?? 0;
  const statusFilters = FILTERS.filter((f) => f === "All" || f === filter || (counts.get(f) ?? 0) > 0);

  const header = (
    <View style={styles.headerWrap}>
      <DealerHeader title="Listings" subtitle={`${live} live listing${live === 1 ? "" : "s"}`}>
        <HeroStats
          items={[
            { label: "Live", value: live, onPress: () => setFilter("Active") },
            { label: "In review", value: counts.get("Pending Review") ?? 0, onPress: () => setFilter("Pending Review") },
            { label: "Rejected", value: counts.get("Rejected") ?? 0, onPress: () => setFilter("Rejected") },
          ]}
        />
      </DealerHeader>
      <View style={styles.controls}>
        <View style={styles.toolbar}>
          <Pressable
            onPress={() => router.push("/dealer-projects" as Href)}
            accessibilityRole="button"
            style={({ pressed }) => [styles.toolBtn, pressed && { backgroundColor: colors.surfaceSubtle }]}
          >
            <Building2 size={16} color={colors.ink} />
            <Text style={styles.toolText}>Projects</Text>
          </Pressable>
          {atCap ? null : (
            <Pressable
              onPress={() => router.push("/post-property" as Href)}
              accessibilityRole="button"
              accessibilityLabel="Add property"
              style={({ pressed }) => [styles.addBtn, pressed && { opacity: 0.85 }]}
            >
              <Plus size={20} color={colors.onAccent} />
            </Pressable>
          )}
        </View>
        {quota && !quota.unlimited && atCap ? (
          <View style={[styles.quota, styles.quotaWarn]}>
            <View style={{ flex: 1, gap: spacing.xxs }}>
              <Text style={styles.quotaTitle}>No listing slots left</Text>
              <Text style={styles.meta}>
                {quota.free} free{quota.purchased ? ` + ${quota.purchased} from packs` : ""} · {quota.used} used
              </Text>
            </View>
            <Button label="Get more" variant="secondary" onPress={() => router.push("/subscription" as Href)} />
          </View>
        ) : null}
        <ChipGroup
          options={statusFilters}
          value={filter}
          onChange={setFilter}
          labelFor={(f) => {
            const label = f === "All" ? "All" : (PROPERTY_STATUS_LABEL[f] ?? f);
            return `${label} (${counts.get(f) ?? 0})`;
          }}
        />
        {filter !== "Draft" ? (
          <>
            <OptionSelect<TypeFilter>
              options={TYPE_FILTERS}
              value={typeFilter}
              onChange={setTypeFilter}
              labelFor={(t) => (t === "All" ? "All types" : t)}
              sheetTitle="Property type"
            />
            <SegmentedControl<SortKey>
              segments={[
                { value: "newest", label: "Newest" },
                { value: "price-desc", label: "Price ↓" },
                { value: "price-asc", label: "Price ↑" },
              ]}
              value={sort}
              onChange={setSort}
            />
          </>
        ) : null}
      </View>
    </View>
  );

  return (
    <View style={styles.root}>
      <FlatList
        data={isApiMode && mineQuery.isPending ? [] : filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        refreshing={mineQuery.isRefetching}
        onRefresh={isApiMode ? refresh : undefined}
        ListHeaderComponent={header}
        ListEmptyComponent={
          <View style={styles.pad}>
            {isApiMode && mineQuery.isPending ? (
              <View style={{ gap: spacing.md }}>
                <ListingRowSkeleton />
                <ListingRowSkeleton />
                <ListingRowSkeleton />
              </View>
            ) : (
              <EmptyState
                icon={ClipboardList}
                title={filter === "All" ? "No listings yet" : `No ${(PROPERTY_STATUS_LABEL[filter as PropertyStatus] ?? filter).toLowerCase()} listings`}
                message={filter === "Draft" ? "Drafts you save from Add property show up here." : "Add a property to start getting buyer inquiries."}
                actionLabel={atCap ? undefined : "Add property"}
                onAction={atCap ? undefined : () => router.push("/post-property" as Href)}
              />
            )}
          </View>
        }
        renderItem={({ item }) => (
          <Pressable
            onPress={() =>
              router.push(
                item.status === "Active"
                  ? { pathname: "/property/[id]", params: { id: item.id } }
                  : { pathname: "/edit-property/[id]", params: { id: item.id } },
              )
            }
            accessibilityRole="button"
            accessibilityLabel={`${item.title}, ${item.status}`}
            style={({ pressed }) => [styles.card, pressed && { opacity: 0.9 }]}
          >
            <View style={styles.row}>
              <View style={styles.thumb}>
                {item.images[0] ? (
                  <Image source={{ uri: item.images[0] }} style={StyleSheet.absoluteFill} contentFit="cover" />
                ) : (
                  <Home size={22} color={colors.inkMuted} />
                )}
              </View>
              <View style={{ flex: 1, gap: spacing.xxs }}>
                <View style={styles.priceRow}>
                  <Text style={styles.price} numberOfLines={1}>
                    {formatPriceWithPeriod(item.price, item.purpose)}
                  </Text>
                  <StatusBadge label={PROPERTY_STATUS_LABEL[item.status] ?? item.status} tone={toneForStatus(item.status)} />
                </View>
                <Text style={styles.title} numberOfLines={2}>
                  {item.title}
                </Text>
                <Text style={styles.meta} numberOfLines={1}>
                  {item.locality}, {item.city}
                </Text>
              </View>
            </View>
            {item.status === "Rejected" && item.rejectionReason ? (
              <Text style={styles.reject} numberOfLines={3}>
                {item.rejectionReason}
              </Text>
            ) : null}
            <View style={styles.actions}>
              <Button
                label="Edit"
                icon={Pencil}
                variant="secondary"
                style={{ flex: 1 }}
                onPress={() => router.push({ pathname: "/edit-property/[id]", params: { id: item.id } })}
              />
              {item.status === "Draft" ? (
                <Button label="Submit" icon={Send} style={{ flex: 1 }} onPress={() => void handleSubmit(item)} />
              ) : null}
              {item.status === "Pending Review" || item.status === "Rejected" ? (
                <Button
                  label="Draft"
                  icon={Archive}
                  variant="secondary"
                  style={{ flex: 1 }}
                  onPress={() => void handleMoveToDraft(item)}
                />
              ) : null}
              <Pressable
                onPress={() => handleDelete(item)}
                accessibilityRole="button"
                accessibilityLabel={`Delete ${item.title}`}
                style={styles.delete}
              >
                <Trash2 size={18} color={colors.danger} />
              </Pressable>
            </View>
          </Pressable>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  list: { paddingBottom: spacing["3xl"], gap: spacing.md, flexGrow: 1 },
  headerWrap: { gap: spacing.lg, marginBottom: spacing.xs },
  pad: { paddingHorizontal: spacing.xl },
  controls: { paddingHorizontal: spacing.xl, gap: spacing.md },
  toolbar: { flexDirection: "row", justifyContent: "flex-end", alignItems: "center", gap: spacing.sm },
  toolBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    height: 44,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  toolText: { ...type.labelM, color: colors.ink },
  addBtn: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.accent,
  },
  priceRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: spacing.sm },
  quota: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.lg,
    borderCurve: "continuous",
    backgroundColor: colors.surfaceSubtle,
  },
  quotaWarn: { backgroundColor: colors.warningSoft, borderWidth: 1, borderColor: colors.warningBorder },
  quotaTitle: { ...type.emphasis, color: colors.ink },
  card: {
    marginHorizontal: spacing.xl,
    padding: spacing.md,
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderCurve: "continuous",
    borderWidth: 1,
    borderColor: colors.border,
  },
  row: { flexDirection: "row", gap: spacing.md, alignItems: "flex-start" },
  thumb: {
    width: 72,
    height: 72,
    borderRadius: radius.md,
    borderCurve: "continuous",
    backgroundColor: colors.surfaceSubtle,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  title: { ...type.emphasis, color: colors.ink },
  meta: { ...type.caption, color: colors.inkMuted },
  price: { ...type.heading, color: colors.accent, flexShrink: 1 },
  reject: { ...type.caption, color: colors.danger },
  actions: { flexDirection: "row", gap: spacing.sm, alignItems: "center" },
  delete: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.dangerSoft,
  },
});
