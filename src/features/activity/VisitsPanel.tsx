import { Image } from "expo-image";
import { useRouter, type Href } from "expo-router";
import React, { useMemo, useState } from "react";
import { FlatList, Linking, Pressable, RefreshControl, StyleSheet, Text, View } from "react-native";

import { Button } from "@/components/ds/Button";
import { Chip } from "@/components/ds/Chip";
import { DateSlotPicker, isSlotPast, toIsoDate } from "@/components/ds/DateSlotPicker";
import { StatusBadge } from "@/components/ds/StatusBadge";
import { toast } from "@/components/ds/Toast";
import { appAlert } from "@/components/ui/app-alert";
import { EmptyState } from "@/components/ui/empty-state";
import { Calendar, Home, Phone } from "@/components/ui/icons";
import { ModalSheet, ModalSheetHeader } from "@/components/ui/modal-sheet";
import { useApp } from "@/context/AppContext";
import type { SiteVisit } from "@/data/types";
import { handleClientError } from "@/lib/handle-client-error";
import { VISIT_STATUS_LABEL } from "@/lib/status-labels";
import { VISIT_BADGE_TONE } from "@/lib/status-tones";
import { colors, radius, spacing, type } from "@/theme/tokens";

type Tab = "upcoming" | "past";

function isUpcoming(v: SiteVisit, today: string): boolean {
  if (v.status === "cancelled" || v.status === "completed") return false;
  return v.visitDate >= today;
}

function parseVisitDate(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d) return null;
  return new Date(y, m - 1, d);
}

function dateBlockParts(iso: string) {
  const date = parseVisitDate(iso);
  if (!date) return { month: "—", day: "—", weekday: "" };
  return {
    month: date.toLocaleDateString("en-IN", { month: "short" }).toUpperCase(),
    day: String(date.getDate()),
    weekday: date.toLocaleDateString("en-IN", { weekday: "short" }),
  };
}

function formatVisitDate(iso: string): string {
  const date = parseVisitDate(iso);
  if (!date) return iso;
  return date.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });
}

/** Buyer site visits — Figma Card/Visit v2 layout. */
export function VisitsPanel() {
  const router = useRouter();
  const { visits, userEmail, properties, rescheduleVisit, cancelVisit, refreshVisits } = useApp();
  const [tab, setTab] = useState<Tab>("upcoming");
  const [refreshing, setRefreshing] = useState(false);
  const [editing, setEditing] = useState<SiteVisit | null>(null);
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [busy, setBusy] = useState(false);

  const propertyById = useMemo(() => new Map(properties.map((p) => [p.id, p])), [properties]);
  const today = toIsoDate(new Date());

  const mine = useMemo(
    () => visits.filter((v) => v.buyerEmail.toLowerCase() === userEmail.toLowerCase()),
    [visits, userEmail],
  );
  const upcoming = useMemo(
    () => mine.filter((v) => isUpcoming(v, today)).sort((a, b) => a.visitDate.localeCompare(b.visitDate)),
    [mine, today],
  );
  const past = useMemo(
    () => mine.filter((v) => !isUpcoming(v, today)).sort((a, b) => b.visitDate.localeCompare(a.visitDate)),
    [mine, today],
  );
  const list = tab === "upcoming" ? upcoming : past;

  const onRefresh = async () => {
    setRefreshing(true);
    try {
      await refreshVisits();
    } finally {
      setRefreshing(false);
    }
  };

  const openReschedule = (v: SiteVisit) => {
    setEditing(v);
    setDate(v.visitDate >= today ? v.visitDate : "");
    setTime(v.visitDate >= today ? v.visitTime : "");
  };

  const saveReschedule = async () => {
    if (!editing) return;
    if (!date || !time) {
      appAlert("Pick a slot", "Choose a date and time for your visit.");
      return;
    }
    if (isSlotPast(date, time)) {
      appAlert("Slot has passed", "Choose a later time.");
      return;
    }
    setBusy(true);
    const result = await rescheduleVisit(editing.id, { date, time });
    setBusy(false);
    if (!result.ok) {
      handleClientError(result.message, { title: "Couldn't reschedule" });
      return;
    }
    setEditing(null);
    toast("Visit rescheduled");
  };

  const confirmCancel = (v: SiteVisit) => {
    appAlert("Cancel this visit?", `${v.propertyTitle} on ${formatVisitDate(v.visitDate)} at ${v.visitTime}.`, [
      { text: "Keep visit", style: "cancel" },
      {
        text: "Cancel visit",
        style: "destructive",
        onPress: async () => {
          const result = await cancelVisit(v.id);
          if (!result.ok) handleClientError(result.message, { title: "Couldn't cancel" });
          else toast("Visit cancelled");
        },
      },
    ]);
  };

  return (
    <View style={styles.panel}>
      <View style={styles.segment}>
        <Chip
          label={`Upcoming ${upcoming.length}`}
          selected={tab === "upcoming"}
          emphasis="solid"
          onPress={() => setTab("upcoming")}
        />
        <Chip
          label={`Past ${past.length}`}
          selected={tab === "past"}
          emphasis="solid"
          onPress={() => setTab("past")}
        />
      </View>
      <FlatList
        data={list}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.accent} />}
        ListEmptyComponent={
          <EmptyState
            icon={Calendar}
            title={tab === "upcoming" ? "No upcoming visits" : "No past visits"}
            message={
              tab === "upcoming"
                ? "Book a visit from any active listing and it will show up here."
                : "Completed and cancelled visits appear here."
            }
            actionLabel={tab === "upcoming" ? "Browse homes" : undefined}
            onAction={tab === "upcoming" ? () => router.push("/(tabs)/explore" as Href) : undefined}
          />
        }
        renderItem={({ item }) => {
          const p = propertyById.get(item.propertyId);
          const canChange = tab === "upcoming";
          const parts = dateBlockParts(item.visitDate);
          const place = p ? `${p.locality}, ${p.city}` : null;

          return (
            <View style={styles.card}>
              <Pressable
                onPress={() => router.push({ pathname: "/property/[id]", params: { id: item.propertyId } })}
                accessibilityRole="button"
                style={styles.main}
              >
                <View style={styles.dateBlock}>
                  <Text style={styles.dateMonth}>{parts.month}</Text>
                  <Text style={styles.dateDay}>{parts.day}</Text>
                  <Text style={styles.dateWeekday}>{parts.weekday}</Text>
                  <View style={styles.timePill}>
                    <Text style={styles.timeText} numberOfLines={1}>
                      {item.visitTime}
                    </Text>
                  </View>
                </View>

                <View style={styles.copy}>
                  <StatusBadge label={VISIT_STATUS_LABEL[item.status]} tone={VISIT_BADGE_TONE[item.status]} />
                  <Text style={styles.title} numberOfLines={2}>
                    {p?.title ?? item.propertyTitle}
                  </Text>
                  <View style={styles.placeRow}>
                    <View style={styles.thumb}>
                      {p?.images[0] ? (
                        <Image source={{ uri: p.images[0] }} style={StyleSheet.absoluteFill} contentFit="cover" />
                      ) : (
                        <Home size={14} color={colors.inkMuted} />
                      )}
                    </View>
                    {place ? (
                      <Text style={styles.meta} numberOfLines={1}>
                        {place}
                      </Text>
                    ) : null}
                  </View>
                </View>
              </Pressable>

              {canChange ? (
                <View style={styles.actions}>
                  <Pressable
                    onPress={() => {
                      if (p?.ownerPhone) void Linking.openURL(`tel:${p.ownerPhone.replace(/\s/g, "")}`);
                      else toast("No phone number on this listing");
                    }}
                    accessibilityRole="button"
                    accessibilityLabel="Call"
                    style={styles.actionBtn}
                  >
                    <Phone size={16} color={colors.ink} />
                    <Text style={styles.actionLabel}>Call</Text>
                  </Pressable>
                  <View style={styles.actionDivider} />
                  <Pressable
                    onPress={() => openReschedule(item)}
                    accessibilityRole="button"
                    style={styles.actionBtn}
                  >
                    <Text style={styles.actionAccent}>Reschedule</Text>
                  </Pressable>
                  <View style={styles.actionDivider} />
                  <Pressable
                    onPress={() => confirmCancel(item)}
                    accessibilityRole="button"
                    style={styles.actionBtn}
                  >
                    <Text style={styles.actionMuted}>Cancel</Text>
                  </Pressable>
                </View>
              ) : null}
            </View>
          );
        }}
      />

      <ModalSheet visible={editing !== null} onClose={() => setEditing(null)} maxHeight="85%">
        <ModalSheetHeader
          title="Reschedule visit"
          subtitle={editing?.propertyTitle}
          onClose={() => setEditing(null)}
        />
        <View style={styles.sheetBody}>
          <DateSlotPicker
            date={date}
            time={time}
            onChangeDate={(d) => {
              setDate(d);
              if (time && isSlotPast(d, time)) setTime("");
            }}
            onChangeTime={setTime}
          />
          <Button label="Save new time" onPress={saveReschedule} loading={busy} disabled={!date || !time} fullWidth />
        </View>
      </ModalSheet>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: { flex: 1 },
  segment: {
    flexDirection: "row",
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
  },
  list: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing["4xl"],
    gap: spacing.md,
    flexGrow: 1,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderCurve: "continuous",
    borderWidth: 1,
    borderColor: colors.border,
    overflow: "hidden",
  },
  main: {
    flexDirection: "row",
    gap: spacing.md,
    padding: spacing.md,
  },
  dateBlock: {
    width: 72,
    borderRadius: radius.md,
    borderCurve: "continuous",
    backgroundColor: colors.primary,
    alignItems: "center",
    paddingTop: spacing.sm,
    paddingBottom: spacing.sm,
    paddingHorizontal: spacing.xs,
    gap: 2,
  },
  dateMonth: { ...type.micro, color: colors.onPrimaryMuted, letterSpacing: 0.6 },
  dateDay: { ...type.title, color: colors.onPrimary, lineHeight: 28 },
  dateWeekday: { ...type.caption, color: colors.onPrimaryMuted },
  timePill: {
    marginTop: spacing.xs,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
    maxWidth: "100%",
  },
  timeText: { ...type.micro, color: colors.primary, fontWeight: "700" },
  copy: { flex: 1, gap: spacing.sm, minWidth: 0 },
  title: { ...type.emphasis, color: colors.ink },
  placeRow: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  thumb: {
    width: 28,
    height: 28,
    borderRadius: radius.xs,
    borderCurve: "continuous",
    backgroundColor: colors.surfaceSubtle,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  meta: { ...type.caption, color: colors.inkMuted, flex: 1 },
  actions: {
    flexDirection: "row",
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  actionBtn: {
    flex: 1,
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.xs,
  },
  actionDivider: { width: StyleSheet.hairlineWidth, backgroundColor: colors.border },
  actionLabel: { ...type.label, color: colors.ink },
  actionAccent: { ...type.label, color: colors.accent, fontFamily: "Inter_600SemiBold", fontWeight: "600" },
  actionMuted: { ...type.label, color: colors.inkMuted },
  sheetBody: { paddingHorizontal: spacing.xl, paddingBottom: spacing.lg, gap: spacing.xl },
});
