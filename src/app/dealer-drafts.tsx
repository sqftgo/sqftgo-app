import { Image } from "expo-image";
import { useRouter, type Href } from "expo-router";
import React from "react";
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";

import { Screen } from "@/components/ds/Screen";
import { EmptyState } from "@/components/ui/empty-state";
import { FileText, Home } from "@/components/ui/icons";
import { useDealerData } from "@/features/dealer/DealerHeader";
import { formatPriceWithPeriod } from "@/lib/format";
import { colors, radius, spacing, type } from "@/theme/tokens";

/** Figma "Dealer · Drafts" — listings saved from Add property but not yet submitted. */
export default function DealerDraftsScreen() {
  const router = useRouter();
  const drafts = useDealerData().listings.filter((p) => p.status === "Draft");

  return (
    <Screen title="Drafts" variant="navy" scroll={false} fallbackHref={"/(dealer)/properties" as Href}>
      <FlatList
        data={drafts}
        keyExtractor={(p) => p.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <EmptyState
            icon={FileText}
            title="No property drafts"
            message="Save progress from Add Property as a draft while you gather photos, pin and nearby landmarks."
            actionLabel="Start a property"
            onAction={() => router.push("/post-property")}
          />
        }
        renderItem={({ item }) => (
          <Pressable
            onPress={() => router.push({ pathname: "/edit-property/[id]", params: { id: item.id } })}
            accessibilityRole="button"
            accessibilityLabel={`Continue ${item.title || "draft"}`}
            style={({ pressed }) => [styles.card, pressed && { opacity: 0.9 }]}
          >
            <View style={styles.thumb}>
              {item.images[0] ? (
                <Image source={{ uri: item.images[0] }} style={StyleSheet.absoluteFill} contentFit="cover" />
              ) : (
                <Home size={22} color={colors.inkMuted} />
              )}
            </View>
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={styles.title} numberOfLines={2}>
                {item.title || "Untitled draft"}
              </Text>
              <Text style={styles.meta} numberOfLines={1}>
                {[item.locality, item.city].filter(Boolean).join(", ") || "Location not set"}
              </Text>
              {item.price ? <Text style={styles.price}>{formatPriceWithPeriod(item.price, item.purpose)}</Text> : null}
            </View>
            <Text style={styles.link}>Continue</Text>
          </Pressable>
        )}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { padding: spacing.xl, gap: spacing.md, flexGrow: 1 },
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    padding: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderCurve: "continuous",
    borderWidth: 1,
    borderColor: colors.border,
  },
  thumb: {
    width: 64,
    height: 64,
    borderRadius: radius.md,
    overflow: "hidden",
    backgroundColor: colors.surfaceSubtle,
    alignItems: "center",
    justifyContent: "center",
  },
  title: { ...type.emphasis, color: colors.ink },
  meta: { ...type.caption, color: colors.inkMuted },
  price: { ...type.label, color: colors.accent },
  link: { ...type.labelM, color: colors.accent },
});
