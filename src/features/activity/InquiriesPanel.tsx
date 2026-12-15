import { Image } from "expo-image";
import { useRouter, type Href } from "expo-router";
import React, { useMemo, useState } from "react";
import { FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from "react-native";

import { EmptyState } from "@/components/ui/empty-state";
import { Calendar, ChevronRight, Home, MessageSquare } from "@/components/ui/icons";
import { useApp } from "@/context/AppContext";
import { colors, radius, spacing, type } from "@/theme/tokens";

function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

/** Buyer inquiries — Figma Card/Inquiry layout. */
export function InquiriesPanel() {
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
          ) : null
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
          const place = [p?.locality, p?.city].filter(Boolean).join(", ");
          return (
            <Pressable
              onPress={() => router.push({ pathname: "/property/[id]", params: { id: item.propertyId } })}
              accessibilityRole="button"
              accessibilityLabel={`Inquiry about ${p?.title ?? item.propertyTitle}`}
              style={({ pressed }) => [styles.card, pressed && { opacity: 0.9 }]}
            >
              <View style={styles.head}>
                <View style={styles.thumb}>
                  {p?.images[0] ? (
                    <Image source={{ uri: p.images[0] }} style={StyleSheet.absoluteFill} contentFit="cover" />
                  ) : (
                    <Home size={20} color={colors.inkMuted} />
                  )}
                </View>
                <View style={styles.headCopy}>
                  <Text style={styles.title} numberOfLines={2}>
                    {p?.title ?? item.propertyTitle ?? "Property listing"}
                  </Text>
                  {place ? (
                    <Text style={styles.meta} numberOfLines={1}>
                      {place}
                    </Text>
                  ) : null}
                </View>
                <ChevronRight size={18} color={colors.inkMuted} />
              </View>

              <View style={styles.quote}>
                <Text style={styles.body} numberOfLines={4}>
                  {item.message}
                </Text>
              </View>

              <View style={styles.footer}>
                <Calendar size={14} color={colors.inkMuted} />
                <Text style={styles.footerDate}>{formatDate(item.createdAt)}</Text>
              </View>
            </Pressable>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  panel: { flex: 1 },
  list: {
    paddingHorizontal: spacing.lg,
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
  card: {
    padding: spacing.md,
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderCurve: "continuous",
    borderWidth: 1,
    borderColor: colors.border,
  },
  head: { flexDirection: "row", alignItems: "center", gap: spacing.md },
  thumb: {
    width: 56,
    height: 56,
    borderRadius: radius.md,
    borderCurve: "continuous",
    backgroundColor: colors.surfaceSubtle,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  headCopy: { flex: 1, gap: 2, minWidth: 0 },
  title: { ...type.emphasis, color: colors.ink },
  meta: { ...type.caption, color: colors.inkMuted },
  quote: {
    backgroundColor: colors.surfaceSubtle,
    borderRadius: radius.md,
    borderCurve: "continuous",
    padding: spacing.md,
  },
  body: { ...type.body, color: colors.inkSecondary },
  footer: { flexDirection: "row", alignItems: "center", gap: spacing.xs },
  footerDate: { ...type.caption, color: colors.inkMuted },
});
