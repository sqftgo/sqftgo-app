import { Image } from "expo-image";
import { useRouter, type Href } from "expo-router";
import React, { memo, useState } from "react";
import { Linking, Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from "react-native";

import { VerticalGradient, type GradientStop } from "@/components/ds/Gradient";
import { appAlert } from "@/components/ui/app-alert";
import { ArrowRight, Building2, ChatBubble, MapPin, NavArrowRight, Phone, ShieldCheck, Star } from "@/components/ui/icons";
import type { DestinationHub } from "@/data/destinations";
import type { Project } from "@/data/project";
import type { DirectoryProfile } from "@/data/types";
import { initialsFromName } from "@/lib/format";
import { isDirectoryVerified } from "@/lib/is-dealer-category";
import { formatProjectPriceRange } from "@/components/ui/project-card";
import { colors, radius, spacing, type } from "@/theme/tokens";

/** Figma photo-card scrim: clear until 25%, then ink at 88%. */
export const CARD_SCRIM: GradientStop[] = [
  { offset: 0.25, color: "#121721", opacity: 0 },
  { offset: 1, color: "#121721", opacity: 0.88 },
];

type BadgeTone = "neutral" | "brand" | "warning";

/** Figma Badge pill used on photo cards. */
export function PhotoBadge({ label, tone = "neutral" }: { label: string; tone?: BadgeTone }) {
  return (
    <View style={[styles.badge, badgeBg[tone]]}>
      <Text style={[styles.badgeText, badgeFg[tone]]} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

/** White pill with a green shield: "RERA" / "Verified". */
export function TrustPill({ label }: { label: string }) {
  return (
    <View style={[styles.badge, styles.trust]}>
      <ShieldCheck size={14} color={colors.success} />
      <Text style={[styles.badgeText, { color: colors.success }]}>{label}</Text>
    </View>
  );
}

/** Full-bleed photo with the Figma scrim, padded content laid out top / bottom. */
export function PhotoPanel({
  uri,
  height,
  padding = spacing.lg,
  children,
  fallback,
}: {
  uri?: string | null;
  height: number;
  padding?: number;
  children: React.ReactNode;
  fallback?: React.ReactNode;
}) {
  const [failed, setFailed] = useState(false);
  return (
    <View style={[styles.photo, { height, padding }]}>
      {uri && !failed ? (
        <Image
          source={{ uri }}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
          transition={200}
          onError={() => setFailed(true)}
        />
      ) : (
        <View style={[StyleSheet.absoluteFill, styles.photoFallback]}>{fallback}</View>
      )}
      <VerticalGradient stops={CARD_SCRIM} style={StyleSheet.absoluteFill} />
      {children}
    </View>
  );
}

function GoCircle({ size, soft }: { size: number; soft?: boolean }) {
  return (
    <View
      style={[
        styles.go,
        { width: size, height: size, backgroundColor: soft ? colors.accentSoft : colors.accent },
      ]}
    >
      <ArrowRight size={size >= 36 ? 18 : 16} color={soft ? colors.accent : colors.onAccent} />
    </View>
  );
}

/* ---------------------------------- City ---------------------------------- */

function homesLabel(count?: number) {
  if (typeof count !== "number" || count <= 0) return "Browse homes";
  return `${count} home${count === 1 ? "" : "s"}`;
}

/** Figma Card/City v2 — 168 wide rail card; opens Explore for the city. */
export const HomeCityCard = memo(function HomeCityCard({
  destination,
  listingCount,
}: {
  destination: DestinationHub;
  listingCount?: number;
}) {
  const router = useRouter();
  const label = homesLabel(listingCount);
  return (
    <Pressable
      onPress={() => router.push({ pathname: "/(tabs)/explore", params: { city: destination.name } } as Href)}
      accessibilityRole="button"
      accessibilityLabel={`${destination.name}, ${destination.title}. ${label}`}
      style={({ pressed }) => [styles.card, styles.cityCard, pressed && styles.pressed]}
    >
      <PhotoPanel uri={destination.image} height={232} padding={spacing.md}>
        <View style={styles.photoTop}>
          {destination.tag ? <PhotoBadge label={destination.tag} /> : <View />}
        </View>
        <View style={styles.overlay}>
          <Text style={styles.cityName} numberOfLines={1}>
            {destination.name}
          </Text>
          <Text style={styles.overlayCaption} numberOfLines={1}>
            {destination.title}
          </Text>
          {destination.vibe ? (
            <View style={styles.row4}>
              <MapPin size={12} color={colors.onPrimary} />
              <Text style={styles.overlayMicro} numberOfLines={1}>
                {destination.vibe}
              </Text>
            </View>
          ) : null}
          <View style={styles.cityFooter}>
            <Text style={styles.overlayLabel}>{label}</Text>
            <GoCircle size={30} />
          </View>
        </View>
      </PhotoPanel>
    </Pressable>
  );
});

/* -------------------------------- Project --------------------------------- */

/** Figma Card/Project — photo with status + title, price row underneath. */
export const HomeProjectCard = memo(function HomeProjectCard({
  project,
  style,
}: {
  project: Project;
  style?: StyleProp<ViewStyle>;
}) {
  const router = useRouter();
  const place = [project.locality, project.city].filter(Boolean).join(", ");
  const price = formatProjectPriceRange(project.priceFrom, project.priceTo);
  return (
    <Pressable
      onPress={() => router.push({ pathname: "/project/[id]", params: { id: project.id } })}
      accessibilityRole="button"
      accessibilityLabel={`${project.title}, ${place}, ${price}`}
      style={({ pressed }) => [styles.card, style, pressed && styles.pressed]}
    >
      <PhotoPanel
        uri={project.images?.[0]}
        height={248}
        fallback={<Building2 size={40} color={colors.onPrimaryMuted} />}
      >
        <View style={styles.photoTop}>
          {project.lifecycle ? <PhotoBadge label={project.lifecycle} tone="warning" /> : <View />}
        </View>
        <View style={styles.overlay}>
          <Text style={styles.projectTitle} numberOfLines={2}>
            {project.title}
          </Text>
          {place ? (
            <View style={styles.row6}>
              <MapPin size={14} color={colors.onPrimary} />
              <Text style={styles.overlayCaption} numberOfLines={1}>
                {place}
              </Text>
            </View>
          ) : null}
        </View>
      </PhotoPanel>
      <View style={styles.priceRow}>
        <Text style={styles.projectPrice} numberOfLines={1}>
          {price}
        </Text>
        <GoCircle size={36} soft />
      </View>
    </Pressable>
  );
});

/* --------------------------------- Dealer --------------------------------- */

const TAG_LIMIT = 2;

function openUrl(url: string, failure: string) {
  Linking.openURL(url).catch(() => appAlert(failure, "Try again from the profile page."));
}

/**
 * Figma Card/Dealer v2 — cover with identity, 4 stats, specialities. `actions` adds the
 * directory row: View profile, call and WhatsApp (call/chat hide without a phone number).
 */
export const HomeDealerCard = memo(function HomeDealerCard({
  profile,
  actions,
}: {
  profile: DirectoryProfile;
  actions?: boolean;
}) {
  const router = useRouter();
  const firm = (profile.firmName || profile.ownerName || "").trim();
  const owner = (profile.ownerName || "").trim();
  const showOwner = Boolean(owner && owner.toLowerCase() !== firm.toLowerCase());
  const place = [profile.address?.split(",")[0]?.trim(), profile.city].filter(Boolean).join(", ");
  const verified = isDirectoryVerified(profile);
  const avatar = profile.avatarUrl || profile.logoUrl;
  const tags = profile.specialties ?? [];
  const extra = tags.length - TAG_LIMIT;
  const reviews = profile.reviewsCount ?? 0;

  const stats: { label: string; value: string; star?: boolean }[] = [
    {
      label: `${reviews} review${reviews === 1 ? "" : "s"}`,
      value: profile.rating && reviews ? profile.rating.toFixed(1) : "—",
      star: true,
    },
    { label: "Years", value: profile.experience?.replace(/\s*(years?|yrs?)\s*/i, "").trim() || "—" },
    { label: "Listings", value: profile.listingsCount ? String(profile.listingsCount) : "—" },
    { label: "Team", value: profile.teamSize ? String(profile.teamSize) : "—" },
  ];

  const phone = profile.mobile?.trim() ?? "";
  const openProfile = () => router.push({ pathname: "/broker/[id]", params: { id: profile.id } });
  const call = () => openUrl(`tel:${phone.replace(/\s/g, "")}`, "Unable to call");
  const whatsapp = () =>
    openUrl(
      `https://wa.me/${phone.replace(/\D/g, "")}?text=${encodeURIComponent(
        `Hello${showOwner ? ` ${owner}` : ""}, I found ${firm} on SqftGo and would like to know more.`,
      )}`,
      "Unable to open WhatsApp",
    );

  // The action buttons sit beside the card's main button, not inside it: a button can't hold another on web.
  return (
    <View style={styles.card}>
      <Pressable
        onPress={openProfile}
        accessibilityRole="button"
        accessibilityLabel={[firm, profile.category, place, verified ? "Verified" : null].filter(Boolean).join(", ")}
        style={({ pressed }) => pressed && styles.pressed}
      >
        <PhotoPanel uri={profile.coverUrl || profile.coverImageUrl} height={208}>
          <View style={styles.photoTop}>
            {profile.category ? <PhotoBadge label={profile.category} tone="brand" /> : <View />}
            {verified ? <TrustPill label="Verified" /> : null}
          </View>
          <View style={styles.identity}>
            <View style={styles.avatar}>
              {avatar ? (
                <Image source={{ uri: avatar }} style={StyleSheet.absoluteFill} contentFit="cover" />
              ) : (
                <Text style={styles.initials}>{initialsFromName(firm)}</Text>
              )}
            </View>
            <View style={styles.identityCopy}>
              <Text style={styles.dealerName} numberOfLines={1}>
                {firm}
              </Text>
              {showOwner ? (
                <Text style={styles.overlayCaption} numberOfLines={1}>
                  {owner}
                </Text>
              ) : null}
              {place ? (
                <View style={styles.row4}>
                  <MapPin size={12} color={colors.onPrimary} />
                  <Text style={styles.overlayMicro} numberOfLines={1}>
                    {place}
                  </Text>
                </View>
              ) : null}
            </View>
          </View>
        </PhotoPanel>

        <View style={styles.stats}>
          {stats.map((s) => (
            <View key={s.label} style={styles.stat}>
              <View style={styles.row4}>
                {s.star ? <Star size={16} color={colors.gold} /> : null}
                <Text style={styles.statValue}>{s.value}</Text>
              </View>
              <Text style={styles.statLabel}>{s.label}</Text>
            </View>
          ))}
        </View>

        {tags.length > 0 ? (
          <View style={styles.tags}>
            {tags.slice(0, TAG_LIMIT).map((tag) => (
              <View key={tag} style={styles.tag}>
                <Text style={styles.tagText} numberOfLines={1}>
                  {tag}
                </Text>
              </View>
            ))}
            {extra > 0 ? (
              <View style={styles.tag}>
                <Text style={styles.tagText}>+{extra}</Text>
              </View>
            ) : null}
          </View>
        ) : null}
      </Pressable>
      {actions ? (
        <View style={styles.actions}>
          <Pressable
            onPress={openProfile}
            accessibilityRole="button"
            accessibilityLabel={`View ${firm} profile`}
            style={({ pressed }) => [styles.viewProfile, pressed && { backgroundColor: colors.accentPressed }]}
          >
            <Text style={styles.viewProfileText}>View profile</Text>
            <NavArrowRight size={18} color={colors.onAccent} />
          </Pressable>
          {phone ? (
            <>
              <Pressable
                onPress={call}
                accessibilityRole="button"
                accessibilityLabel={`Call ${firm}`}
                style={({ pressed }) => [styles.square, styles.squareNavy, pressed && styles.pressed]}
              >
                <Phone size={20} color={colors.primary} />
              </Pressable>
              <Pressable
                onPress={whatsapp}
                accessibilityRole="button"
                accessibilityLabel={`WhatsApp ${firm}`}
                style={({ pressed }) => [styles.square, styles.squareGreen, pressed && styles.pressed]}
              >
                <ChatBubble size={20} color={colors.success} />
              </Pressable>
            </>
          ) : null}
        </View>
      ) : null}
    </View>
  );
});

const badgeBg = StyleSheet.create({
  neutral: { backgroundColor: colors.surface },
  brand: { backgroundColor: colors.accent },
  warning: { backgroundColor: colors.warningSoft },
});
const badgeFg = StyleSheet.create({
  neutral: { color: colors.ink },
  brand: { color: colors.onAccent },
  warning: { color: colors.warning },
});

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    borderCurve: "continuous",
    borderWidth: 1,
    borderColor: colors.border,
    overflow: "hidden",
  },
  cityCard: { width: 168 },
  pressed: { opacity: 0.94 },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.full,
  },
  badgeText: { ...type.micro },
  trust: { backgroundColor: colors.surface },
  photo: { justifyContent: "space-between", overflow: "hidden" },
  photoFallback: { backgroundColor: colors.primary, alignItems: "center", justifyContent: "center" },
  photoTop: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: spacing.sm },
  overlay: { gap: spacing.xs },
  row4: { flexDirection: "row", alignItems: "center", gap: 4 },
  row6: { flexDirection: "row", alignItems: "center", gap: 6 },
  cityName: { ...type.title, color: colors.onPrimary },
  overlayCaption: { ...type.caption, color: colors.onPrimary, flexShrink: 1 },
  overlayMicro: { ...type.captionXS, color: colors.onPrimary, flexShrink: 1 },
  overlayLabel: { ...type.labelM, color: colors.onPrimary },
  cityFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 6,
  },
  go: { borderRadius: radius.full, alignItems: "center", justifyContent: "center" },
  projectTitle: { ...type.title, color: colors.onPrimary },
  priceRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.md,
    padding: spacing.lg,
  },
  projectPrice: { ...type.headingL, color: colors.accent, flexShrink: 1, fontVariant: ["tabular-nums"] },
  identity: { flexDirection: "row", alignItems: "center", gap: spacing.md },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: radius.lg,
    borderCurve: "continuous",
    borderWidth: 2,
    borderColor: colors.surface,
    backgroundColor: colors.primary,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
  },
  initials: { ...type.headingL, color: colors.onPrimary },
  identityCopy: { flex: 1, gap: 2 },
  dealerName: { ...type.heading, color: colors.onPrimary },
  stats: {
    flexDirection: "row",
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  stat: { flex: 1, alignItems: "center", gap: 2 },
  statValue: { ...type.headingL, color: colors.primary },
  statLabel: { ...type.captionXS, color: colors.inkMuted },
  tags: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm, padding: 14 },
  tag: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: radius.xxs,
    backgroundColor: colors.surfaceSubtle,
  },
  tagText: { ...type.caption, color: colors.inkSecondary },
  actions: { flexDirection: "row", gap: spacing.sm, paddingHorizontal: 14, paddingBottom: 14 },
  viewProfile: {
    flex: 1,
    height: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
    borderRadius: radius.md,
    borderCurve: "continuous",
    backgroundColor: colors.accent,
  },
  viewProfileText: { ...type.labelStrong, color: colors.onAccent },
  square: {
    width: 48,
    height: 48,
    borderRadius: radius.md,
    borderCurve: "continuous",
    alignItems: "center",
    justifyContent: "center",
  },
  squareNavy: { backgroundColor: colors.primarySoft },
  squareGreen: { backgroundColor: colors.successSoft },
});
