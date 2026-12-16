import { useRouter, type Href } from "expo-router";
import React from "react";
import { StyleSheet, Text, View } from "react-native";

import { CtaCard } from "@/components/ds";
import { Screen } from "@/components/ds/Screen";
import { EmptyState } from "@/components/ui/empty-state";
import { Lock, Search } from "@/components/ui/icons";
import { useApp } from "@/context/AppContext";
import { formatVisitDate, parseVisitDate, useMyVisits, VisitsPanel } from "@/features/activity/VisitsPanel";
import { colors, spacing } from "@/theme/tokens";

function daysUntil(iso: string): number | null {
  const date = parseVisitDate(iso);
  if (!date) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.round((date.getTime() - today.getTime()) / 86_400_000);
}

function inDays(n: number | null): string {
  if (n === null) return "";
  if (n <= 0) return "today";
  if (n === 1) return "tomorrow";
  return `in ${n} days`;
}

/** Figma 04 · My visits — navy header with the next visit, then the visits list. */
export default function MyVisitsScreen() {
  const router = useRouter();
  const { isLoggedIn, properties } = useApp();
  const { upcoming, past } = useMyVisits();

  if (!isLoggedIn) {
    return (
      <Screen title="My visits" fallbackHref="/(tabs)/profile">
        <EmptyState
          icon={Lock}
          title="Sign in required"
          message="Sign in to see and manage the site visits you've booked."
          actionLabel="Sign in"
          onAction={() => router.push({ pathname: "/auth", params: { mode: "sign-in" } } as unknown as Href)}
        />
      </Screen>
    );
  }

  const next = upcoming[0];
  const nextProperty = next ? properties.find((p) => p.id === next.propertyId) : undefined;
  const explore = () => router.push("/(tabs)/explore" as Href);

  return (
    <Screen
      title="My visits"
      subtitle={`${upcoming.length} upcoming · ${past.length} past`}
      variant="navy"
      fallbackHref="/(tabs)/profile"
      scroll={false}
      contentStyle={styles.content}
      hero={
        next ? (
          <View style={styles.next}>
            <Text style={styles.eyebrow}>NEXT VISIT · {inDays(daysUntil(next.visitDate)).toUpperCase()}</Text>
            <Text style={styles.when}>
              {formatVisitDate(next.visitDate)} · {next.visitTime}
            </Text>
            <Text style={styles.where} numberOfLines={1}>
              {[nextProperty?.title ?? next.propertyTitle, nextProperty?.locality].filter(Boolean).join(", ")}
            </Text>
          </View>
        ) : null
      }
    >
      <VisitsPanel
        footer={
          <CtaCard
            icon={Search}
            title="See more homes"
            message="Book another visit while you're planning this week."
            actionLabel="Explore homes"
            onAction={explore}
          />
        }
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { paddingTop: spacing.lg },
  next: {
    gap: 4,
    padding: spacing.lg,
    borderRadius: 14,
    borderCurve: "continuous",
    backgroundColor: "rgba(255,255,255,0.12)",
  },
  eyebrow: { fontSize: 11, fontWeight: "600", color: colors.onPrimaryHighlight, letterSpacing: 0.4 },
  when: { fontSize: 20, lineHeight: 26, fontWeight: "700", color: colors.onPrimary },
  where: { fontSize: 13, color: colors.onPrimarySubtle },
});
