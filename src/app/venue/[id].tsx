import { Image } from "expo-image";
import { useLocalSearchParams, useRouter, type Href } from "expo-router";
import React, { useMemo } from "react";
import { Linking, Pressable, Share, StyleSheet, Text, View } from "react-native";

import { Button, EmptyState, HeroScreen, IconButton, PhotoHero, Screen, useBack } from "@/components/ds";
import {
  Building,
  CheckCircle,
  Compass,
  Group,
  MapPin,
  NavArrowRight,
  ShareIos,
  Sparkles,
  BedDouble,
  type IconComponent,
} from "@/components/ui/icons";
import { getDestinationBySlug } from "@/data/destinations";
import {
  findWeddingVenue,
  venueCapacityLabel,
  venuePhotos,
  venueTariffLabel,
  weddingCatalogFor,
} from "@/data/wedding-venues";
import { colors, radius, spacing, type } from "@/theme/tokens";

const STEPS = [
  { title: "Send your enquiry", body: "Share your date, guest count and needs." },
  { title: "Get a quote", body: "Receive pricing and date availability." },
  { title: "Visit the venue", body: "You are invited for a site visit." },
];

function citySlug(city: string) {
  return city.trim().toLowerCase().replace(/\s+/g, "-");
}

/** Figma 03 · Venue detail — hero, tariff, facts, about, highlights, gallery, location, steps, more venues. */
export default function VenueDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const found = useMemo(() => (id ? findWeddingVenue(id) : undefined), [id]);
  const back = useBack(
    (found ? `/wedding-venues/${citySlug(found.city)}` : "/destinations") as Href,
  );

  if (!found) {
    return (
      <Screen title="Venue" fallbackHref={"/destinations" as Href}>
        <EmptyState
          icon={Sparkles}
          title="Venue not found"
          message="Pick a venue from a city's wedding venues."
          actionLabel="All cities"
          onAction={() => router.replace("/destinations" as Href)}
        />
      </Screen>
    );
  }

  const { venue, city } = found;
  const photos = venuePhotos(venue, city);
  const state = getDestinationBySlug(citySlug(city))?.tag;
  const location = venue.location ?? city;
  const fullAddress = [location, state].filter(Boolean).join(", ");
  const others = weddingCatalogFor(city).venues.filter((v) => v.id !== venue.id);

  const facts: { icon: IconComponent; label: string; value?: string }[] = [
    { icon: Group, label: "Capacity", value: venueCapacityLabel(venue) },
    { icon: Building, label: "Venue type", value: venue.venueType ?? venue.type },
    { icon: Compass, label: "Setting", value: venue.setting ?? venue.vibe },
    { icon: BedDouble, label: "Guest stay", value: venue.guestStay },
  ];
  const shownFacts = facts.filter((f): f is { icon: IconComponent; label: string; value: string } =>
    Boolean(f.value),
  );
  const factRows: (typeof shownFacts)[] = [];
  for (let i = 0; i < shownFacts.length; i += 2) factRows.push(shownFacts.slice(i, i + 2));

  const openPhotos = (index = 0) =>
    router.push({ pathname: "/photos", params: { kind: "venue", id: venue.id, index: String(index) } } as Href);
  const enquire = () => router.push({ pathname: "/venue/enquire/[id]", params: { id: venue.id } } as Href);
  const share = () =>
    Share.share({ message: `${venue.name} — ${venue.type} in ${city}. ${venue.pricePerEvent} (indicative).` }).catch(
      () => {},
    );
  const openMaps = () =>
    Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${venue.name}, ${fullAddress}`)}`).catch(
      () => {},
    );

  return (
    <HeroScreen
      contentStyle={styles.content}
      hero={
        <PhotoHero
          uri={photos[0]}
          height={360}
          onBack={back}
          onPressPhoto={() => openPhotos(0)}
          topRight={<IconButton icon={ShareIos} onPress={share} accessibilityLabel="Share venue" />}
        >
          {photos.length > 1 ? (
            <View style={styles.count}>
              <Text style={styles.countText}>1 / {photos.length}</Text>
            </View>
          ) : null}
        </PhotoHero>
      }
      footer={<Button label="Enquire about this venue" onPress={enquire} style={styles.flex} />}
    >
      <View style={styles.titleBlock}>
        <View style={styles.category}>
          <Text style={styles.categoryText}>{venue.type}</Text>
        </View>
        <Text style={styles.name}>{venue.name}</Text>
        <View style={styles.row6}>
          <MapPin size={16} color={colors.inkMuted} />
          <Text style={styles.muted14}>{location}</Text>
        </View>
      </View>

      <View style={styles.price}>
        <Text style={styles.priceCaption}>Indicative wedding tariff</Text>
        <Text style={styles.priceValue}>{venueTariffLabel(venue)}</Text>
        <Text style={styles.priceCaption}>2026 price band, not a live quote</Text>
      </View>

      <View style={styles.facts}>
        {factRows.map((row, i) => (
          <View key={i} style={styles.factRow}>
            {row.map(({ icon: Icon, label, value }) => (
              <View key={label} style={styles.fact}>
                <Icon size={20} color={colors.accent} />
                <Text style={styles.factLabel}>{label}</Text>
                <Text style={styles.factValue}>{value}</Text>
              </View>
            ))}
            {row.length === 1 ? <View style={styles.flex} /> : null}
          </View>
        ))}
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>About the venue</Text>
        <Text style={styles.body}>{venue.description}</Text>
      </View>

      {venue.highlights.length > 0 ? (
        <View style={[styles.card, styles.gap12]}>
          <Text style={styles.cardTitle}>Highlights</Text>
          {venue.highlights.map((h) => (
            <View key={h} style={styles.row10}>
              <CheckCircle size={20} color={colors.success} />
              <Text style={styles.highlight}>{h}</Text>
            </View>
          ))}
        </View>
      ) : null}

      {photos.length > 0 ? (
        <View style={styles.section}>
          <Text style={styles.heading}>Gallery</Text>
          <View style={styles.gallery}>
            {photos.map((uri, i) => (
              <Pressable
                key={uri}
                onPress={() => openPhotos(i)}
                accessibilityRole="button"
                accessibilityLabel={`Photo ${i + 1} of ${photos.length}`}
                style={styles.thumbWrap}
              >
                <Image source={{ uri }} style={styles.thumb} contentFit="cover" transition={150} />
              </Pressable>
            ))}
          </View>
        </View>
      ) : null}

      <View style={[styles.card, styles.gap10]}>
        <Text style={styles.cardTitle}>Location</Text>
        <Text style={styles.muted14}>{fullAddress}</Text>
        <Button label="Open in Maps" variant="secondary" trailingIcon={NavArrowRight} onPress={openMaps} fullWidth />
      </View>

      <View style={[styles.card, styles.gap14]}>
        <Text style={styles.cardTitle}>How your enquiry works</Text>
        {STEPS.map((s, i) => (
          <View key={s.title} style={styles.step}>
            <View style={styles.stepNo}>
              <Text style={styles.stepNoText}>{i + 1}</Text>
            </View>
            <View style={styles.stepCopy}>
              <Text style={styles.stepTitle}>{s.title}</Text>
              <Text style={styles.stepBody}>{s.body}</Text>
            </View>
          </View>
        ))}
      </View>

      {others.length > 0 ? (
        <View style={styles.section}>
          <Text style={styles.heading}>More venues in {city}</Text>
          {others.map((v) => (
            <Pressable
              key={v.id}
              onPress={() => router.push({ pathname: "/venue/[id]", params: { id: v.id } } as Href)}
              accessibilityRole="button"
              accessibilityLabel={`${v.name}, ${venueTariffLabel(v)}`}
              style={({ pressed }) => [styles.other, pressed && styles.pressed]}
            >
              {v.image ? <Image source={{ uri: v.image }} style={styles.otherImage} contentFit="cover" /> : null}
              <View style={styles.stepCopy}>
                <Text style={styles.stepTitle}>{v.name}</Text>
                <Text style={styles.stepBody}>{venueTariffLabel(v)}</Text>
              </View>
              <NavArrowRight size={16} color={colors.placeholder} />
            </Pressable>
          ))}
        </View>
      ) : null}
    </HeroScreen>
  );
}

const cardBase = {
  backgroundColor: colors.surface,
  borderRadius: radius.lg,
  borderCurve: "continuous" as const,
  borderWidth: 1,
  borderColor: colors.border,
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { paddingTop: spacing.xl, paddingBottom: spacing.xl, gap: spacing.lg },
  count: {
    alignSelf: "flex-end",
    marginBottom: 15,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: 14,
    backgroundColor: "rgba(10, 20, 41, 0.65)",
  },
  countText: { ...type.labelS, fontSize: 12, lineHeight: 15, color: colors.onPrimary },
  titleBlock: { gap: spacing.sm },
  category: {
    alignSelf: "flex-start",
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radius.xxs,
    backgroundColor: colors.warningSoft,
  },
  categoryText: { ...type.labelS, fontSize: 12, lineHeight: 15, color: colors.primary },
  name: { ...type.hero, fontSize: 26, lineHeight: 32, color: colors.ink },
  row6: { flexDirection: "row", alignItems: "center", gap: 6 },
  row10: { flexDirection: "row", alignItems: "center", gap: 10 },
  muted14: { fontFamily: type.body.fontFamily, fontSize: 14, lineHeight: 20, color: colors.inkMuted, flexShrink: 1 },
  price: { gap: spacing.xs, padding: spacing.lg, borderRadius: radius.lg, backgroundColor: colors.primary },
  priceCaption: { fontFamily: type.caption.fontFamily, fontSize: 12, lineHeight: 16, color: colors.onPrimarySubtle },
  priceValue: { ...type.hero, color: colors.onPrimary },
  facts: { gap: spacing.sm },
  factRow: { flexDirection: "row", gap: spacing.sm },
  fact: { ...cardBase, flex: 1, gap: 6, padding: 14 },
  factLabel: { fontFamily: type.caption.fontFamily, fontSize: 12, lineHeight: 16, color: colors.inkMuted },
  factValue: { ...type.labelM, color: colors.ink },
  card: { ...cardBase, padding: spacing.lg, gap: spacing.sm },
  gap10: { gap: 10 },
  gap12: { gap: spacing.md },
  gap14: { gap: 14 },
  cardTitle: { ...type.emphasis, color: colors.ink },
  body: { fontFamily: type.body.fontFamily, fontSize: 14, lineHeight: 22, color: colors.inkMuted },
  highlight: { fontFamily: type.body.fontFamily, fontSize: 14, lineHeight: 20, color: colors.ink, flex: 1 },
  section: { gap: 10 },
  heading: { ...type.headingL, color: colors.ink },
  gallery: { flexDirection: "row", gap: spacing.sm },
  thumbWrap: { flex: 1, height: 96, borderRadius: radius.md, overflow: "hidden" },
  thumb: { width: "100%", height: "100%" },
  step: { flexDirection: "row", alignItems: "flex-start", gap: spacing.md },
  stepNo: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.primaryTint,
    alignItems: "center",
    justifyContent: "center",
  },
  stepNoText: { ...type.labelS, color: colors.primary },
  stepCopy: { flex: 1, gap: 2 },
  stepTitle: { ...type.labelM, color: colors.ink },
  stepBody: { ...type.caption, color: colors.inkMuted },
  other: { ...cardBase, flexDirection: "row", alignItems: "center", gap: spacing.md, padding: 10 },
  otherImage: { width: 64, height: 64, borderRadius: radius.md },
  pressed: { backgroundColor: colors.surfaceSubtle },
});
