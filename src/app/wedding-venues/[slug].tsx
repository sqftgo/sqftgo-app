import { Image } from "expo-image";
import { useLocalSearchParams, useRouter, type Href } from "expo-router";
import React, { useMemo } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { Button, EmptyState, Screen } from "@/components/ds";
import { NavArrowRight, Sparkles } from "@/components/ui/icons";
import { getDestinationBySlug } from "@/data/destinations";
import {
  venueCapacityLabel,
  venueTariffLabel,
  weddingCatalogFor,
  type WeddingVenue,
} from "@/data/wedding-venues";
import { colors, radius, spacing, type } from "@/theme/tokens";

/** Figma 03 · Wedding venues · {city} — venue cards with Details and Enquire. */
export default function WeddingVenuesScreen() {
  const router = useRouter();
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const destination = useMemo(() => (slug ? getDestinationBySlug(slug) : undefined), [slug]);
  const venues = destination ? weddingCatalogFor(destination.name).venues : [];
  const city = destination?.name ?? "City";

  const openVenue = (v: WeddingVenue) => router.push({ pathname: "/venue/[id]", params: { id: v.id } } as Href);
  const enquire = (v: WeddingVenue) =>
    router.push({ pathname: "/venue/enquire/[id]", params: { id: v.id } } as Href);

  return (
    <Screen
      title="Wedding venues"
      subtitle={`${city} · indicative prices`}
      fallbackHref={(destination ? `/destinations/${destination.slug}` : "/destinations") as Href}
      contentStyle={styles.content}
    >
      <Text style={styles.intro}>
        Hotels and palaces for destination weddings. Prices are indicative, not live quotes.
      </Text>

      {venues.length === 0 ? (
        <EmptyState
          compact
          icon={Sparkles}
          title={`No venues in ${city} yet`}
          message="Try another city from the cities list."
          actionLabel="All cities"
          onAction={() => router.replace("/destinations" as Href)}
        />
      ) : (
        venues.map((v) => (
          <View key={v.id} style={styles.card}>
            <Pressable
              onPress={() => openVenue(v)}
              accessibilityRole="button"
              accessibilityLabel={`${v.name} photo`}
              style={styles.photo}
            >
              {v.image ? (
                <Image source={{ uri: v.image }} style={StyleSheet.absoluteFill} contentFit="cover" transition={200} />
              ) : null}
              <View style={styles.category}>
                <Text style={styles.categoryText}>{v.type}</Text>
              </View>
            </Pressable>
            <View style={styles.details}>
              <View style={styles.titleBlock}>
                <Text style={styles.name}>{v.name}</Text>
                <Text style={styles.vibe}>{v.vibe}</Text>
              </View>
              <View style={styles.facts}>
                <Fact label="Capacity" value={venueCapacityLabel(v)} />
                <Fact label="Indicative tariff" value={venueTariffLabel(v)} />
              </View>
              <View style={styles.actions}>
                <Button
                  label="Details"
                  variant="secondary"
                  trailingIcon={NavArrowRight}
                  onPress={() => openVenue(v)}
                  style={styles.action}
                />
                <Button label="Enquire" onPress={() => enquire(v)} style={styles.action} />
              </View>
            </View>
          </View>
        ))
      )}
    </Screen>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.fact}>
      <Text style={styles.factLabel}>{label}</Text>
      <Text style={styles.factValue} numberOfLines={1}>
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { paddingTop: spacing.xl, paddingBottom: spacing.xl, gap: spacing.xl },
  intro: { fontFamily: type.body.fontFamily, fontSize: 14, lineHeight: 21, color: colors.inkMuted },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    borderCurve: "continuous",
    borderWidth: 1,
    borderColor: colors.border,
    overflow: "hidden",
  },
  photo: { height: 180, padding: spacing.md, alignItems: "flex-start", backgroundColor: colors.primary },
  category: {
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radius.xxs,
    backgroundColor: "rgba(255, 255, 255, 0.95)",
  },
  categoryText: { ...type.labelS, fontSize: 12, lineHeight: 15, color: colors.primary },
  details: { padding: spacing.lg, gap: spacing.md },
  titleBlock: { gap: 2 },
  name: { ...type.headingL, color: colors.ink },
  vibe: { ...type.caption, color: colors.inkMuted },
  facts: { flexDirection: "row", gap: spacing.sm },
  fact: {
    flex: 1,
    gap: 2,
    padding: spacing.md,
    borderRadius: radius.md,
    borderCurve: "continuous",
    backgroundColor: colors.bg,
  },
  factLabel: { fontFamily: type.caption.fontFamily, fontSize: 11, lineHeight: 14, color: colors.inkMuted },
  factValue: { ...type.labelM, color: colors.ink },
  actions: { flexDirection: "row", gap: spacing.sm },
  action: { flex: 1, height: 48 },
});
