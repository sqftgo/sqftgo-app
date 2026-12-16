import { useRouter, type Href } from "expo-router";
import React, { useMemo, useState } from "react";
import { FlatList, Linking, RefreshControl, StyleSheet, View } from "react-native";

import { Button } from "@/components/ds/Button";
import { Chip } from "@/components/ds/Chip";
import { DateSlotPicker, isSlotPast, toIsoDate } from "@/components/ds/DateSlotPicker";
import { VisitCard } from "@/components/ds/ActivityCards";
import { toast } from "@/components/ds/Toast";
import { appAlert } from "@/components/ui/app-alert";
import { EmptyState } from "@/components/ui/empty-state";
import { Calendar, Phone } from "@/components/ui/icons";
import { ModalSheet, ModalSheetHeader } from "@/components/ui/modal-sheet";
import { useApp } from "@/context/AppContext";
import type { SiteVisit } from "@/data/types";
import { handleClientError } from "@/lib/handle-client-error";
import { VISIT_STATUS_LABEL } from "@/lib/status-labels";
import { VISIT_BADGE_TONE } from "@/lib/status-tones";
import { colors, spacing } from "@/theme/tokens";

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

/** The signed-in buyer's visits split into upcoming (soonest first) and past. */
export function useMyVisits() {
  const { visits, userEmail } = useApp();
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
  return { upcoming, past, today };
}

export { formatVisitDate, parseVisitDate };

/** Buyer site visits — Figma Card/Visit v2 (`VisitCard`). */
export function VisitsPanel({ footer }: { footer?: React.ReactElement } = {}) {
  const router = useRouter();
  const { properties, rescheduleVisit, cancelVisit, refreshVisits } = useApp();
  const [tab, setTab] = useState<Tab>("upcoming");
  const [refreshing, setRefreshing] = useState(false);
  const [editing, setEditing] = useState<SiteVisit | null>(null);
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [busy, setBusy] = useState(false);

  const propertyById = useMemo(() => new Map(properties.map((p) => [p.id, p])), [properties]);
  const { upcoming, past, today } = useMyVisits();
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
        ListFooterComponent={list.length > 0 ? footer : undefined}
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
          const parts = dateBlockParts(item.visitDate);
          return (
            <VisitCard
              month={parts.month}
              day={parts.day}
              weekday={parts.weekday}
              time={item.visitTime}
              status={VISIT_STATUS_LABEL[item.status]}
              statusTone={VISIT_BADGE_TONE[item.status]}
              title={p?.title ?? item.propertyTitle}
              place={p ? `${p.locality}, ${p.city}` : null}
              image={p?.images[0]}
              onPress={() => router.push({ pathname: "/property/[id]", params: { id: item.propertyId } })}
              actions={
                tab === "upcoming"
                  ? [
                      {
                        label: "Call",
                        icon: Phone,
                        onPress: () => {
                          if (p?.ownerPhone) void Linking.openURL(`tel:${p.ownerPhone.replace(/\s/g, "")}`);
                          else toast("No phone number on this listing");
                        },
                      },
                      { label: "Reschedule", tone: "primary", onPress: () => openReschedule(item) },
                      { label: "Cancel", tone: "muted", onPress: () => confirmCancel(item) },
                    ]
                  : []
              }
            />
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
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.md,
  },
  list: {
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing["4xl"],
    gap: spacing.md,
    flexGrow: 1,
  },
  sheetBody: { paddingHorizontal: spacing.xl, paddingBottom: spacing.lg, gap: spacing.xl },
});
