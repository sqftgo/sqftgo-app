import { useRouter, type Href } from "expo-router";
import { handleClientError } from "@/lib/handle-client-error";
import React, { useMemo, useState } from "react";
import { FlatList, Linking, Text, View } from "react-native";

import { Button } from "@/components/ds/Button";
import { Screen } from "@/components/ds/Screen";
import { SegmentedControl } from "@/components/ds/SegmentedControl";
import { StatusBadge } from "@/components/ds/StatusBadge";
import { toast } from "@/components/ds/Toast";
import { appAlert } from "@/components/ui/app-alert";
import { EmptyState } from "@/components/ui/empty-state";
import { Calendar, Phone } from "@/components/ui/icons";
import { parseVisitDate } from "@/features/activity/VisitsPanel";
import { useApp } from "@/context/AppContext";
import type { VisitStatus } from "@/data/types";
import { ownedPropertyIds, ownsVisit } from "@/lib/ownership";
import { VISIT_STATUS_LABEL } from "@/lib/status-labels";
import { VISIT_BADGE_TONE } from "@/lib/status-tones";
import { colors, radius, shadow, spacing, type } from "@/theme/tokens";
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export default function ManageVisitsScreen() {
  const router = useRouter();
  const {
    visits,
    properties,
    userEmail,
    profile,
    canAccessDealerDashboard,
    updateVisitStatus,
  } = useApp();
  const [filter, setFilter] = useState<"open" | "all">("open");
  const [busyId, setBusyId] = useState<string | null>(null);

  const ownedIds = useMemo(
    () => ownedPropertyIds(properties, { userId: profile?.id, email: userEmail }),
    [properties, profile?.id, userEmail],
  );

  const mine = useMemo(
    () => visits.filter((v) => ownsVisit(v, { email: userEmail, ownedPropertyIds: ownedIds })),
    [visits, userEmail, ownedIds],
  );

  const openCount = useMemo(
    () => mine.filter((v) => v.status === "pending" || v.status === "confirmed").length,
    [mine],
  );

  const list = useMemo(() => {
    if (filter === "open") {
      return mine.filter((v) => v.status === "pending" || v.status === "confirmed");
    }
    return mine;
  }, [mine, filter]);

  if (!canAccessDealerDashboard) {
    return (
      <Screen title="Site visits" fallbackHref={"/(dealer)" as Href}>
        <EmptyState
          icon={Calendar}
          title="Dealer access required"
          message="Visit management unlocks for approved brokers."
          actionLabel="Back to dashboard"
          onAction={() => router.replace("/(dealer)" as Href)}
        />
      </Screen>
    );
  }

  const setStatus = async (id: string, status: VisitStatus, successLabel: string) => {
    setBusyId(id);
    const result = await updateVisitStatus(id, status);
    setBusyId(null);
    if (!result.ok) {
      handleClientError(result.message ?? "Please try again.", { title: "Couldn't update visit" });
      return;
    }
    toast(successLabel);
  };

  return (
    <Screen
      title="Site visits"
      subtitle="Confirm, complete, or cancel buyer visit requests"
      variant="navy"
      scroll={false}
      fallbackHref={"/(dealer)" as Href}
      contentStyle={{ paddingHorizontal: 0, paddingTop: spacing.lg, gap: 0 }}
    >
      <View style={{ paddingHorizontal: spacing.xl, marginBottom: spacing.md }}>
        <SegmentedControl
          segments={[
            { value: "open", label: `Open ${openCount}` },
            { value: "all", label: `All ${mine.length}` },
          ]}
          value={filter}
          onChange={setFilter}
        />
      </View>

      <FlatList
        data={list}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{
          paddingHorizontal: spacing.xl,
          paddingBottom: spacing["4xl"],
          gap: spacing.md,
          flexGrow: 1,
        }}
        ListEmptyComponent={
          <EmptyState
            icon={Calendar}
            title="No visits"
            message="Buyers book visits from Active listings."
            actionLabel="Dashboard"
            onAction={() => router.push("/(dealer)" as Href)}
          />
        }
        renderItem={({ item }) => {
          const d = parseVisitDate(item.visitDate);
          return (
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <StatusBadge label={VISIT_STATUS_LABEL[item.status]} tone={VISIT_BADGE_TONE[item.status]} />
              <Text style={styles.meta}>
                {item.visitDate} · {item.visitTime}
              </Text>
            </View>
            <View style={styles.row}>
              <View style={styles.dateTile}>
                <Text style={styles.dateMonth}>{d ? MONTHS[d.getMonth()].toUpperCase() : "—"}</Text>
                <Text style={styles.dateDay}>{d ? d.getDate() : "—"}</Text>
              </View>
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={styles.cardTitle} numberOfLines={2}>
                  {item.propertyTitle}
                </Text>
                <Text style={styles.meta} numberOfLines={1}>
                  {item.buyerName}
                </Text>
              </View>
            </View>
            {item.status === "pending" || item.status === "confirmed" ? (
              <View style={styles.actions}>
                {item.status === "pending" ? (
                  <Button
                    label="Confirm"
                    size="sm"
                    loading={busyId === item.id}
                    onPress={() => void setStatus(item.id, "confirmed", "Tour confirmed")}
                  />
                ) : null}
                {item.status === "confirmed" ? (
                  <Button
                    label="Complete"
                    size="sm"
                    loading={busyId === item.id}
                    onPress={() => void setStatus(item.id, "completed", "Visit completed")}
                  />
                ) : null}
                {item.buyerPhone ? (
                  <Button
                    label="Call"
                    icon={Phone}
                    size="sm"
                    variant="secondary"
                    onPress={() => void Linking.openURL(`tel:${item.buyerPhone}`)}
                  />
                ) : null}
                <View style={{ flex: 1 }} />
                <Button
                  label="Cancel"
                  size="sm"
                  variant="tertiary"
                  loading={busyId === item.id}
                  onPress={() =>
                    appAlert("Cancel visit", "Mark this visit as cancelled?", [
                      { text: "Keep", style: "cancel" },
                      {
                        text: "Cancel visit",
                        style: "destructive",
                        onPress: () => void setStatus(item.id, "cancelled", "Visit cancelled"),
                      },
                    ])
                  }
                />
              </View>
            ) : null}
          </View>
          );
        }}
      />
    </Screen>
  );
}

const styles = {
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    borderCurve: "continuous" as const,
    padding: spacing.lg,
    gap: spacing.md,
    boxShadow: shadow.card,
  },
  cardHeader: {
    flexDirection: "row" as const,
    justifyContent: "space-between" as const,
    alignItems: "center" as const,
    gap: spacing.sm,
  },
  row: { flexDirection: "row" as const, alignItems: "center" as const, gap: spacing.md },
  dateTile: {
    width: 52,
    height: 56,
    borderRadius: radius.md,
    backgroundColor: colors.accentSoft,
    alignItems: "center" as const,
    justifyContent: "center" as const,
  },
  dateMonth: { fontSize: 11, fontWeight: "700" as const, color: colors.accent },
  dateDay: { fontSize: 22, lineHeight: 26, fontWeight: "700" as const, color: colors.accent },
  cardTitle: { ...type.heading, color: colors.ink },
  meta: { ...type.caption, color: colors.inkMuted },
  when: { ...type.body, color: colors.ink },
  actions: { flexDirection: "row" as const, alignItems: "center" as const, gap: spacing.sm },
};
