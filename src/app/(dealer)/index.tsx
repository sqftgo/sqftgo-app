import { useQuery } from "@tanstack/react-query";
import { Image } from "expo-image";
import { useRouter, type Href } from "expo-router";
import React, { useMemo, useState } from "react";
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from "react-native";

import { DealerOverviewSkeleton } from "@/components/ds/Skeleton";
import { StatusBadge, toneForStatus } from "@/components/ds/StatusBadge";
import { toast } from "@/components/ds/Toast";
import { EmptyState } from "@/components/ui/empty-state";
import {
  Bell,
  Building2,
  Calendar,
  ChevronRight,
  Inbox,
  Plus,
  ViewGrid,
  type IconComponent,
} from "@/components/ui/icons";
import { NotificationsSheet, useNotifications } from "@/components/ui/notifications-sheet";
import { useApp } from "@/context/AppContext";
import { DealerHeader, useDealerData } from "@/features/dealer/DealerHeader";
import { parseVisitDate } from "@/features/activity/VisitsPanel";
import { isApiMode } from "@/lib/api/config";
import { apiGetListingQuota } from "@/lib/api/services/listing-plans";
import { formatPriceWithPeriod, initialsFromName } from "@/lib/format";
import { handleClientError } from "@/lib/handle-client-error";
import { PROPERTY_STATUS_LABEL, VISIT_STATUS_LABEL } from "@/lib/status-labels";
import { colors, radius, shadow, spacing, type } from "@/theme/tokens";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function SectionTitle({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  return (
    <View style={styles.sectionHead}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {action && onAction ? (
        <Pressable onPress={onAction} hitSlop={8} accessibilityRole="button">
          <Text style={styles.sectionAction}>{action}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

function QuickTile({ icon: Icon, label, onPress }: { icon: IconComponent; label: string; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [styles.quick, pressed && { opacity: 0.8 }]}
    >
      <View style={styles.quickIcon}>
        <Icon size={22} color={colors.primary} />
      </View>
      <Text style={styles.quickLabel} numberOfLines={1}>
        {label}
      </Text>
    </Pressable>
  );
}

export default function DealerOverviewScreen() {
  const router = useRouter();
  const { updateVisitStatus, refreshMyProperties, refreshVisits, refreshInquiries } =
    useApp();
  const { firstName, listings, inquiries, visits, newLeads } = useDealerData();
  const [notificationsVisible, setNotificationsVisible] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const { notifications, unreadCount, markRead, markAllRead } = useNotifications();
  const quotaQuery = useQuery({
    queryKey: ["dealer", "listing-quota"],
    queryFn: apiGetListingQuota,
    enabled: isApiMode,
  });

  const active = listings.filter((p) => p.status === "Active").length;
  const inReview = listings.filter((p) => p.status === "Pending Review").length;
  const quota = quotaQuery.data;
  // Dealers are only capped by the server quota; without one (offline demo) there is no slot limit.
  const unlimited = !quota || quota.unlimited;
  const total = quota?.quota ?? 0;
  const used = quota?.used ?? 0;
  const left = Math.max(0, quota?.remaining ?? 0);
  const pendingVisits = visits.filter((v) => v.status === "pending");

  const upcoming = useMemo(
    () =>
      visits
        .filter((v) => v.status === "pending" || v.status === "confirmed")
        .sort((a, b) => (parseVisitDate(a.visitDate)?.getTime() ?? 0) - (parseVisitDate(b.visitDate)?.getTime() ?? 0))
        .slice(0, 3),
    [visits],
  );

  const attention: { badge: string; title: string; hint: string; href: Href }[] = [];
  if (newLeads > 0)
    attention.push({
      badge: String(newLeads),
      title: `${newLeads} new lead${newLeads === 1 ? "" : "s"} waiting`,
      hint: "Reply within a day to keep buyers warm",
      href: "/(dealer)/inquiries" as Href,
    });
  if (pendingVisits.length > 0)
    attention.push({
      badge: String(pendingVisits.length),
      title: `${pendingVisits.length} site visit${pendingVisits.length === 1 ? "" : "s"} to confirm`,
      hint: "Buyers are waiting on a time",
      href: "/manage-visits" as Href,
    });
  // "Complete KYC" (Figma) is left out while dealer KYC is paused in the app (see dealer-kyc.tsx).

  const onRefresh = async () => {
    setRefreshing(true);
    try {
      await Promise.all([refreshMyProperties(), refreshVisits(), refreshInquiries(), quotaQuery.refetch()]);
    } finally {
      setRefreshing(false);
    }
  };

  const bootLoading = isApiMode && quotaQuery.isPending && listings.length === 0 && inquiries.length === 0;

  const confirmVisit = async (id: string) => {
    const result = await updateVisitStatus(id, "confirmed");
    if (!result.ok) {
      handleClientError(result.message ?? "Please try again.", { title: "Couldn't confirm visit" });
      return;
    }
    toast("Visit confirmed");
  };

  if (bootLoading) {
    return (
      <View style={styles.root}>
        <DealerOverviewSkeleton />
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => void onRefresh()} />}
      >
        <DealerHeader
          eyebrow="Dealer portal"
          title={`Hi, ${firstName}`}
          action={{
            icon: Bell,
            label: "Notifications",
            badge: unreadCount > 0,
            onPress: () => setNotificationsVisible(true),
          }}
        >
          <View style={styles.hero}>
            <View style={styles.heroTop}>
              <View>
                <Text style={styles.heroLabel}>Active listings</Text>
                <Text style={styles.heroValue}>{active}</Text>
              </View>
              {unlimited ? null : (
                <Pressable
                  onPress={() => router.push("/subscription" as Href)}
                  accessibilityRole="button"
                  style={styles.slotPill}
                >
                  <Text style={styles.slotText}>
                    {left} slot{left === 1 ? "" : "s"} left
                  </Text>
                </Pressable>
              )}
            </View>
            {unlimited ? (
              inReview ? (
                <Text style={styles.heroHint}>
                  {inReview} listing{inReview === 1 ? "" : "s"} in review
                </Text>
              ) : null
            ) : (
              <>
                <View style={styles.track}>
                  <View style={[styles.fill, { width: `${total ? Math.min(100, (used / total) * 100) : 0}%` }]} />
                </View>
                <Text style={styles.heroHint}>
                  {used} of {total} slots used
                  {inReview ? ` · ${inReview} listing${inReview === 1 ? "" : "s"} in review` : ""}
                </Text>
              </>
            )}
            <View style={styles.miniRow}>
              {[
                { label: "New leads", value: newLeads, href: "/(dealer)/inquiries" },
                { label: "Site visits", value: visits.length, href: "/manage-visits" },
                { label: "Inquiries", value: inquiries.length, href: "/(dealer)/inquiries" },
              ].map((s) => (
                <Pressable
                  key={s.label}
                  onPress={() => router.push(s.href as Href)}
                  accessibilityRole="button"
                  accessibilityLabel={`${s.value} ${s.label}`}
                  style={styles.mini}
                >
                  <Text style={styles.miniValue}>{s.value}</Text>
                  <Text style={styles.miniLabel}>{s.label}</Text>
                </Pressable>
              ))}
            </View>
          </View>
        </DealerHeader>

        <View style={styles.body}>
          <View style={styles.quickRow}>
            <QuickTile icon={Building2} label="Add property" onPress={() => router.push("/post-property")} />
            <QuickTile icon={Inbox} label="Leads" onPress={() => router.navigate("/(dealer)/inquiries" as Href)} />
            <QuickTile icon={ViewGrid} label="Projects" onPress={() => router.push("/dealer-projects" as Href)} />
            <QuickTile icon={Calendar} label="Visits" onPress={() => router.push("/manage-visits" as Href)} />
          </View>

          {attention.length > 0 ? (
            <View style={styles.section}>
              <SectionTitle title="Needs your attention" />
              <View style={styles.card}>
                {attention.map((a, i) => (
                  <Pressable
                    key={a.title}
                    onPress={() => router.push(a.href)}
                    accessibilityRole="button"
                    style={({ pressed }) => [
                      styles.attnRow,
                      i > 0 && styles.divider,
                      pressed && { backgroundColor: colors.surfaceSubtle },
                    ]}
                  >
                    <View style={styles.attnBadge}>
                      <Text style={styles.attnBadgeText}>{a.badge}</Text>
                    </View>
                    <View style={styles.flex}>
                      <Text style={styles.rowTitle}>{a.title}</Text>
                      <Text style={styles.rowMeta}>{a.hint}</Text>
                    </View>
                    <ChevronRight size={18} color={colors.inkMuted} />
                  </Pressable>
                ))}
              </View>
            </View>
          ) : null}

          <View style={styles.section}>
            <SectionTitle
              title="My listings"
              action="View all"
              onAction={() => router.navigate("/(dealer)/properties" as Href)}
            />
            {listings.length === 0 ? (
              <EmptyState
                compact
                icon={Building2}
                title="No listings yet"
                message="Publish your first property to start receiving buyer leads."
                actionLabel="Add property"
                onAction={() => router.push("/post-property")}
              />
            ) : (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.carousel}
                style={styles.bleed}
              >
                {listings.slice(0, 6).map((p) => (
                  <Pressable
                    key={p.id}
                    onPress={() =>
                      router.push(
                        p.status === "Active"
                          ? { pathname: "/property/[id]", params: { id: p.id } }
                          : { pathname: "/edit-property/[id]", params: { id: p.id } },
                      )
                    }
                    accessibilityRole="button"
                    accessibilityLabel={p.title}
                    style={styles.listing}
                  >
                    <View style={styles.listingImg}>
                      {p.images[0] ? (
                        <Image source={{ uri: p.images[0] }} style={StyleSheet.absoluteFill} contentFit="cover" />
                      ) : (
                        <Building2 size={28} color={colors.inkMuted} />
                      )}
                      <View style={styles.listingBadge}>
                        <StatusBadge label={PROPERTY_STATUS_LABEL[p.status] ?? p.status} tone={toneForStatus(p.status)} />
                      </View>
                    </View>
                    <View style={styles.listingBody}>
                      <Text style={styles.price} numberOfLines={1}>
                        {formatPriceWithPeriod(p.price, p.purpose)}
                      </Text>
                      <Text style={styles.rowTitle} numberOfLines={1}>
                        {p.title}
                      </Text>
                      <Text style={styles.rowMeta} numberOfLines={1}>
                        {p.locality}, {p.city}
                      </Text>
                    </View>
                  </Pressable>
                ))}
              </ScrollView>
            )}
          </View>

          <View style={styles.section}>
            <SectionTitle title="Upcoming visits" action="Manage" onAction={() => router.push("/manage-visits" as Href)} />
            <View style={styles.card}>
              {upcoming.length === 0 ? (
                <Text style={[styles.rowMeta, styles.empty]}>No upcoming visits yet.</Text>
              ) : (
                upcoming.map((v, i) => {
                  const d = parseVisitDate(v.visitDate);
                  return (
                    <View key={v.id} style={[styles.visitRow, i > 0 && styles.divider]}>
                      <View style={styles.dateTile}>
                        <Text style={styles.dateDay}>{d ? d.getDate() : "–"}</Text>
                        <Text style={styles.dateMonth}>{d ? MONTHS[d.getMonth()].toUpperCase() : ""}</Text>
                      </View>
                      <View style={styles.flex}>
                        <Text style={styles.rowTitle} numberOfLines={1}>
                          {v.buyerName}
                        </Text>
                        <Text style={styles.rowMeta} numberOfLines={2}>
                          {v.propertyTitle} · {v.visitTime}
                        </Text>
                      </View>
                      {v.status === "pending" ? (
                        <Pressable
                          onPress={() => void confirmVisit(v.id)}
                          accessibilityRole="button"
                          accessibilityLabel={`Confirm visit with ${v.buyerName}`}
                          style={styles.confirm}
                        >
                          <Text style={styles.confirmText}>Confirm</Text>
                        </Pressable>
                      ) : (
                        <StatusBadge label={VISIT_STATUS_LABEL[v.status]} tone={toneForStatus(v.status)} />
                      )}
                    </View>
                  );
                })
              )}
            </View>
          </View>

          <View style={styles.section}>
            <SectionTitle
              title="Latest messages"
              action="View all"
              onAction={() => router.navigate("/(dealer)/inquiries" as Href)}
            />
            <View style={styles.card}>
              {inquiries.length === 0 ? (
                <Text style={[styles.rowMeta, styles.empty]}>No messages yet.</Text>
              ) : (
                inquiries.slice(0, 3).map((inq, i) => (
                  <Pressable
                    key={inq.id}
                    onPress={() => router.navigate("/(dealer)/inquiries" as Href)}
                    accessibilityRole="button"
                    style={({ pressed }) => [
                      styles.msgRow,
                      i > 0 && styles.divider,
                      pressed && { backgroundColor: colors.surfaceSubtle },
                    ]}
                  >
                    <View style={styles.avatar}>
                      <Text style={styles.avatarText}>{initialsFromName(inq.buyerName || "?")}</Text>
                    </View>
                    <View style={styles.flex}>
                      <Text style={styles.rowTitle} numberOfLines={1}>
                        {inq.buyerName}
                      </Text>
                      <Text style={styles.rowMeta} numberOfLines={2}>
                        {inq.message}
                      </Text>
                    </View>
                  </Pressable>
                ))
              )}
            </View>
          </View>
        </View>
      </ScrollView>

      <Pressable
        onPress={() => router.push("/post-property")}
        accessibilityRole="button"
        accessibilityLabel="List property"
        style={({ pressed }) => [styles.fab, pressed && { opacity: 0.9 }]}
      >
        <Plus size={18} color={colors.onAccent} />
        <Text style={styles.fabText}>List property</Text>
      </Pressable>

      <NotificationsSheet
        visible={notificationsVisible}
        onClose={() => setNotificationsVisible(false)}
        notifications={notifications}
        unreadCount={unreadCount}
        onMarkRead={markRead}
        onMarkAllRead={markAllRead}
      />
    </View>
  );
}

const GLASS = "rgba(255,255,255,0.1)";

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  scroll: { paddingBottom: 96 },
  flex: { flex: 1, minWidth: 0 },
  body: { paddingHorizontal: spacing.xl, paddingTop: spacing.xl, gap: spacing.xxl },

  hero: {
    backgroundColor: GLASS,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.14)",
    borderRadius: radius.card,
    borderCurve: "continuous",
    padding: spacing.lg,
    gap: spacing.md,
  },
  heroTop: { flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between" },
  heroLabel: { fontSize: 13, color: colors.onPrimarySubtle },
  heroValue: { fontSize: 44, lineHeight: 52, fontWeight: "700", color: colors.onPrimary },
  slotPill: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
    backgroundColor: colors.accent,
    marginBottom: spacing.sm,
  },
  slotText: { fontSize: 13, fontWeight: "700", color: colors.onAccent },
  track: { height: 6, borderRadius: 3, backgroundColor: "rgba(255,255,255,0.2)", overflow: "hidden" },
  fill: { height: 6, borderRadius: 3, backgroundColor: colors.accent },
  heroHint: { fontSize: 12, color: colors.onPrimarySubtle },
  miniRow: { flexDirection: "row", gap: spacing.sm },
  mini: { flex: 1, backgroundColor: GLASS, borderRadius: radius.md, padding: spacing.md },
  miniValue: { fontSize: 20, lineHeight: 26, fontWeight: "700", color: colors.onPrimary },
  miniLabel: { fontSize: 12, color: colors.onPrimarySubtle },

  quickRow: { flexDirection: "row", justifyContent: "space-between" },
  quick: { alignItems: "center", gap: spacing.sm, width: 84 },
  quickIcon: {
    width: 56,
    height: 56,
    borderRadius: radius.lg,
    borderCurve: "continuous",
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
    boxShadow: shadow.card,
  },
  quickLabel: { ...type.caption, color: colors.ink },

  section: { gap: spacing.md },
  sectionHead: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  sectionTitle: { ...type.headingL, color: colors.ink },
  sectionAction: { ...type.labelM, color: colors.accent },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderCurve: "continuous",
    borderWidth: 1,
    borderColor: colors.border,
    overflow: "hidden",
  },
  divider: { borderTopWidth: 1, borderTopColor: colors.border },
  empty: { padding: spacing.lg },
  rowTitle: { ...type.emphasis, color: colors.ink },
  rowMeta: { ...type.caption, color: colors.inkMuted },

  attnRow: { flexDirection: "row", alignItems: "center", gap: spacing.md, padding: spacing.lg },
  attnBadge: {
    width: 32,
    height: 32,
    borderRadius: radius.sm,
    backgroundColor: colors.accentSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  attnBadgeText: { fontSize: 13, fontWeight: "700", color: colors.accent },

  bleed: { marginHorizontal: -spacing.xl },
  carousel: { paddingHorizontal: spacing.xl, gap: spacing.md },
  listing: {
    width: 220,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderCurve: "continuous",
    borderWidth: 1,
    borderColor: colors.border,
    overflow: "hidden",
  },
  listingImg: {
    height: 120,
    backgroundColor: colors.surfaceSubtle,
    alignItems: "center",
    justifyContent: "center",
  },
  listingBadge: { position: "absolute", top: spacing.sm, right: spacing.sm },
  listingBody: { padding: spacing.md, gap: 2 },
  price: { ...type.heading, color: colors.accent },

  visitRow: { flexDirection: "row", alignItems: "center", gap: spacing.md, padding: spacing.lg },
  dateTile: {
    width: 48,
    height: 52,
    borderRadius: radius.md,
    backgroundColor: colors.primaryTint,
    alignItems: "center",
    justifyContent: "center",
  },
  dateDay: { fontSize: 20, lineHeight: 24, fontWeight: "700", color: colors.primary },
  dateMonth: { fontSize: 10, fontWeight: "700", color: colors.inkSecondary },
  confirm: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
    backgroundColor: colors.accent,
  },
  confirmText: { fontSize: 13, fontWeight: "700", color: colors.onAccent },

  msgRow: { flexDirection: "row", alignItems: "flex-start", gap: spacing.md, padding: spacing.lg },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: { fontSize: 13, fontWeight: "700", color: colors.onPrimary },

  fab: {
    position: "absolute",
    right: spacing.xl,
    bottom: spacing.lg,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    paddingHorizontal: spacing.xl,
    height: 52,
    borderRadius: radius.full,
    backgroundColor: colors.accent,
    boxShadow: shadow.card,
  },
  fabText: { fontSize: 15, fontWeight: "700", color: colors.onAccent },
});
