import { useQuery } from "@tanstack/react-query";
import { useRouter, type Href } from "expo-router";
import React, { useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import {
  BarChart,
  ChipGroup,
  DonutChart,
  ErrorState,
  DealerAnalyticsSkeleton,
  OptionSelect,
  Screen,
} from "@/components/ds";
import { EmptyState } from "@/components/ui/empty-state";
import { BarChart3, Calendar, ChevronRight, ClipboardList, Home, MessageSquare } from "@/components/ui/icons";
import { DealerHeader } from "@/features/dealer/DealerHeader";
import { useApp } from "@/context/AppContext";
import { formatIndianPrice } from "@/lib/format";
import { colors, radius, shadow, spacing, type } from "@/theme/tokens";

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={styles.panel}>
      <Text style={styles.panelTitle}>{title}</Text>
      {children}
    </View>
  );
}

type StatusFilter = "All" | "Active" | "Pending Review" | "Draft" | "Rejected" | "Sold" | "Rented";

const STATUS_FILTERS: StatusFilter[] = [
  "All",
  "Active",
  "Pending Review",
  "Draft",
  "Rejected",
  "Sold",
  "Rented",
];

export default function DealerAnalyticsScreen() {
  const router = useRouter();
  const { fetchDealerAnalytics } = useApp();
  const query = useQuery({ queryKey: ["dealer", "analytics"], queryFn: fetchDealerAnalytics });
  const data = query.data;

  const [statusFilter, setStatusFilter] = useState<StatusFilter>("All");
  const [typeFilter, setTypeFilter] = useState<string>("All");

  const typeOptions = useMemo(() => {
    const types = new Set((data?.listings ?? []).map((l) => l.type).filter(Boolean));
    return ["All", ...Array.from(types).sort()];
  }, [data?.listings]);

  const filteredListings = useMemo(() => {
    const rows = data?.listings ?? [];
    return rows.filter((l) => {
      if (statusFilter !== "All" && l.status !== statusFilter) return false;
      if (typeFilter !== "All" && l.type !== typeFilter) return false;
      return true;
    });
  }, [data?.listings, statusFilter, typeFilter]);

  const filtersActive = statusFilter !== "All" || typeFilter !== "All";

  const filteredKpis = useMemo(() => {
    if (!data) return null;
    if (!filtersActive) {
      return {
        listings: data.listingsTotal,
        active: data.listingsActive,
        inquiries: data.inquiriesTotal,
        visits: data.visitsTotal,
        value: data.inventoryValueSum,
      };
    }
    return {
      listings: filteredListings.length,
      active: filteredListings.filter((l) => l.status === "Active").length,
      inquiries: filteredListings.reduce((sum, l) => sum + (l.inquiryCount || 0), 0),
      visits: null as number | null, // visits are not per-listing on the API
      value: filteredListings.reduce((sum, l) => sum + (l.price || 0), 0),
    };
  }, [data, filteredListings, filtersActive]);

  const statusData = useMemo(() => {
    if (!data) return [];
    const source = filtersActive ? filteredListings : data.listings;
    const counts = {
      Active: 0,
      "Pending Review": 0,
      Draft: 0,
      Rejected: 0,
    };
    for (const l of source) {
      if (l.status in counts) counts[l.status as keyof typeof counts] += 1;
    }
    return [
      { label: "Active", value: counts.Active, color: colors.success },
      { label: "In review", value: counts["Pending Review"], color: colors.gold },
      { label: "Draft", value: counts.Draft, color: colors.inkMuted },
      { label: "Not approved", value: counts.Rejected, color: colors.danger },
    ].filter((d) => d.value > 0);
  }, [data, filteredListings, filtersActive]);

  const cityBreakdown = useMemo(() => {
    const map = new Map<string, number>();
    for (const l of filteredListings) {
      map.set(l.city, (map.get(l.city) ?? 0) + 1);
    }
    return Array.from(map.entries())
      .map(([city, count]) => ({ city, count }))
      .sort((a, b) => b.count - a.count);
  }, [filteredListings]);

  const topListings = useMemo(
    () =>
      [...filteredListings]
        .sort((a, b) => b.inquiryCount - a.inquiryCount)
        .slice(0, 5),
    [filteredListings],
  );

  const statTiles = filteredKpis
    ? [
        {
          icon: ClipboardList,
          label: "Your listings",
          value: filteredKpis.listings,
          hint: `${filteredKpis.active} live`,
          href: "/(dealer)/properties",
        },
        { icon: Home, label: "Active live", value: filteredKpis.active, href: "/(dealer)/properties" },
        { icon: MessageSquare, label: "Inquiries", value: filteredKpis.inquiries, href: "/(dealer)/inquiries" },
        {
          icon: Calendar,
          label: "Site visits",
          value: filteredKpis.visits ?? "—",
          hint: filtersActive
            ? "Not filterable by listing"
            : `${data?.visitsPending ?? 0} pending · ${data?.visitsConfirmed ?? 0} confirmed`,
          href: "/manage-visits",
        },
      ]
    : [];

  return (
    <Screen
      title="Analytics"
      root
      variant="navy"
      refreshing={query.isRefetching}
      onRefresh={() => void query.refetch()}
      customHeader={
        <DealerHeader title="Analytics" subtitle="Performance of your listings">
          {filteredKpis ? (
            <View style={styles.valueCard}>
              <Text style={styles.valueLabel}>Inventory value</Text>
              <Text style={styles.value}>{formatIndianPrice(filteredKpis.value)}</Text>
            </View>
          ) : null}
        </DealerHeader>
      }
    >
      {query.isPending ? (
        <DealerAnalyticsSkeleton />
      ) : query.isError || !data ? (
        <ErrorState
          message="Couldn't load analytics. Check your connection and try again."
          onRetry={() => void query.refetch()}
        />
      ) : data.listingsTotal === 0 ? (
        <EmptyState
          icon={BarChart3}
          title="No data yet"
          message="Once you add listings, their views, inquiries and visits show up here."
          actionLabel="Add a listing"
          onAction={() => router.push("/post-property")}
        />
      ) : (
        <>
          <ChipGroup
            options={STATUS_FILTERS}
            value={statusFilter}
            onChange={setStatusFilter}
            labelFor={(s) => (s === "All" ? "All statuses" : s)}
          />
          {typeOptions.length > 1 ? (
            <OptionSelect
              options={typeOptions}
              value={typeFilter}
              onChange={setTypeFilter}
              labelFor={(t) => (t === "All" ? "All types" : t)}
              sheetTitle="Property type"
            />
          ) : null}

          <View style={styles.grid}>
            {statTiles.map((t) => (
              <Pressable
                key={t.label}
                onPress={() => router.push(t.href as Href)}
                accessibilityRole="button"
                accessibilityLabel={`${t.value} ${t.label}`}
                style={({ pressed }) => [styles.tile, pressed && { opacity: 0.85 }]}
              >
                <View style={styles.tileHead}>
                  <View style={styles.tileIcon}>
                    <t.icon size={16} color={colors.accent} />
                  </View>
                  <Text style={styles.tileLabel} numberOfLines={1}>
                    {t.label}
                  </Text>
                </View>
                <Text style={styles.tileValue}>{t.value}</Text>
                {t.hint ? (
                  <Text style={styles.tileHint} numberOfLines={1}>
                    {t.hint}
                  </Text>
                ) : null}
              </Pressable>
            ))}
          </View>

          {statusData.length > 0 ? (
            <Panel title="Listings by status">
              <DonutChart data={statusData} centerLabel="listings" />
            </Panel>
          ) : null}

          {!filtersActive && data.monthlyInquiries.length > 0 ? (
            <Panel title="Inquiries per month">
              <BarChart
                data={data.monthlyInquiries.map((m) => ({ label: m.month, value: m.count, color: colors.accent }))}
              />
            </Panel>
          ) : null}

          {cityBreakdown.length > 0 ? (
            <Panel title="Listings by city">
              <BarChart data={cityBreakdown.map((c) => ({ label: c.city, value: c.count, color: colors.primary }))} />
            </Panel>
          ) : null}

          {topListings.length > 0 ? (
            <View style={styles.panel}>
              <Text style={styles.eyebrow}>MOST INQUIRED</Text>
              {topListings.map((row, i) => (
                <Pressable
                  key={row.id}
                  onPress={() => router.push({ pathname: "/property/[id]", params: { id: row.id } })}
                  accessibilityRole="button"
                  style={({ pressed }) => [styles.rankRow, pressed && { opacity: 0.8 }]}
                >
                  <View style={styles.rank}>
                    <Text style={styles.rankText}>{i + 1}</Text>
                  </View>
                  <View style={{ flex: 1, minWidth: 0 }}>
                    <Text style={styles.rankTitle} numberOfLines={2}>
                      {row.title}
                    </Text>
                    <Text style={styles.tileHint} numberOfLines={1}>
                      {row.city} · {row.status}
                    </Text>
                  </View>
                  <Text style={styles.rankValue}>{row.inquiryCount}</Text>
                  <ChevronRight size={16} color={colors.inkMuted} />
                </Pressable>
              ))}
            </View>
          ) : null}
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  panel: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    borderCurve: "continuous",
    padding: spacing.lg,
    gap: spacing.lg,
    boxShadow: shadow.card,
  },
  panelTitle: { ...type.headingL, color: colors.ink },
  valueCard: {
    backgroundColor: "rgba(255,255,255,0.1)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.14)",
    borderRadius: radius.card,
    borderCurve: "continuous",
    padding: spacing.lg,
    gap: spacing.xs,
  },
  valueLabel: { fontSize: 13, color: colors.onPrimarySubtle },
  value: { fontSize: 30, lineHeight: 36, fontWeight: "700", color: colors.onPrimary },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: spacing.md },
  tile: {
    flexBasis: "47%",
    flexGrow: 1,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    borderCurve: "continuous",
    padding: spacing.lg,
    gap: spacing.xs,
  },
  tileHead: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  tileIcon: {
    width: 28,
    height: 28,
    borderRadius: radius.sm,
    backgroundColor: colors.accentSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  tileLabel: { ...type.caption, color: colors.inkSecondary, flex: 1 },
  tileValue: { fontSize: 28, lineHeight: 34, fontWeight: "700", color: colors.ink },
  tileHint: { ...type.caption, color: colors.inkMuted },
  eyebrow: { ...type.micro, color: colors.inkMuted, letterSpacing: 0.6 },
  rankRow: { flexDirection: "row", alignItems: "center", gap: spacing.md },
  rank: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.accentSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  rankText: { fontSize: 13, fontWeight: "700", color: colors.accent },
  rankTitle: { ...type.emphasis, color: colors.ink },
  rankValue: { ...type.heading, color: colors.primary },
});
