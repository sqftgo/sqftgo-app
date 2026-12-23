import { useRouter, type Href } from "expo-router";
import React, { useMemo, useState } from "react";
import { FlatList, RefreshControl, StyleSheet, Text, View } from "react-native";

import { InquiryCard } from "@/components/ds/ActivityCards";
import { EmptyState } from "@/components/ui/empty-state";
import { MessageSquare } from "@/components/ui/icons";
import { useApp } from "@/context/AppContext";
import { colors, radius, spacing, type } from "@/theme/tokens";

function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

/** Buyer inquiries — Figma Card/Inquiry v2 (`InquiryCard`). */
export function InquiriesPanel({ footer }: { footer?: React.ReactElement } = {}) {
  const router = useRouter();
  const { inquiries, properties, userEmail, refreshInquiries } = useApp();
  const [refreshing, setRefreshing] = useState(false);

  const propertyById = useMemo(() => new Map(properties.map((p) => [p.id, p])), [properties]);

  const mine = useMemo(
    () =>
      inquiries
        .filter((i) => i.buyerEmail.toLowerCase() === userEmail.toLowerCase())
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    [inquiries, userEmail],
  );

  const onRefresh = async () => {
    setRefreshing(true);
    try {
      await refreshInquiries();
    } finally {
      setRefreshing(false);
    }
  };

  return (
    <View style={styles.panel}>
      <FlatList
        data={mine}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.accent} />}
        ListFooterComponent={mine.length > 0 ? footer : undefined}
        ListHeaderComponent={
          mine.length > 0 ? (
            <View style={styles.banner}>
              <Text style={styles.intro}>
                Messages you sent as a buyer. Dealers reply by phone, email or WhatsApp. Inquiries on your own listings
                are in{" "}
                <Text style={styles.link} onPress={() => router.push("/my-listings" as Href)}>
                  My listings
                </Text>
                .
              </Text>
            </View>
          ) : undefined
        }
        ListEmptyComponent={
          <EmptyState
            icon={MessageSquare}
            title="No inquiries yet"
            message="Browse listings and message the owner when you find a home you like."
            actionLabel="Browse homes"
            onAction={() => router.push("/(tabs)/explore" as Href)}
          />
        }
        renderItem={({ item }) => {
          const p = propertyById.get(item.propertyId);
          return (
            <InquiryCard
              date={formatDate(item.createdAt)}
              message={item.message}
              title={p?.title ?? item.propertyTitle ?? "Property listing"}
              place={[p?.locality, p?.city].filter(Boolean).join(", ") || null}
              image={p?.images[0]}
              onPress={() => router.push({ pathname: "/property/[id]", params: { id: item.propertyId } })}
            />
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  panel: { flex: 1 },
  list: {
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing["4xl"],
    gap: spacing.md,
    flexGrow: 1,
  },
  banner: {
    backgroundColor: colors.surfaceSubtle,
    borderRadius: radius.md,
    borderCurve: "continuous",
    padding: spacing.md,
    marginBottom: spacing.xs,
  },
  intro: { ...type.caption, color: colors.inkMuted },
  link: { color: colors.accent, fontFamily: "Inter_600SemiBold", fontWeight: "600" },
});
