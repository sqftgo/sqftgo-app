import * as Haptics from "expo-haptics";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import React from "react";
import { Linking, Pressable, StyleSheet, Text, View } from "react-native";

import { appAlert } from "@/components/ui/app-alert";
import { ArrowRight, Building2, MapPin, MessageSquare, Phone, ShieldCheck, Star } from "@/components/ui/icons";
import { serviceIconFor } from "@/components/ui/service-card";
import type { DirectoryProfile } from "@/data/types";
import { dealerHighlightStats } from "@/lib/dealer-highlight-stats";
import { initialsFromName } from "@/lib/format";
import { isDirectoryVerified, isServiceDirectoryCategory } from "@/lib/is-dealer-category";
import { colors, radius, shadow, spacing, touchTarget, type } from "@/theme/tokens";

const COVER_HEIGHT = 112;
const AVATAR_SIZE = 72;
const TAG_LIMIT = 3;

/** Avoid "Ratanada, Jodhpur, Jodhpur" when address already ends with the city. */
function formatPlace(address?: string | null, city?: string | null): string {
  const c = (city ?? "").trim();
  let a = (address ?? "").trim();
  if (!a && !c) return "";
  if (!a) return c;
  if (!c) return a;
  const cityRe = new RegExp(`[\\s,]*${c.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s*$`, "i");
  a = a.replace(cityRe, "").replace(/[,\s]+$/, "").trim();
  return a ? `${a}, ${c}` : c;
}

function openUrl(url: string, failure: string) {
  Linking.openURL(url).catch(() => appAlert(failure, "Try again from the profile page."));
}

/**
 * Directory card for dealers and service partners: cover photo, portrait,
 * proof points, then contact actions. The business name leads.
 */
export function ExpertCard({ profile }: { profile: DirectoryProfile }) {
  const router = useRouter();

  const isService = isServiceDirectoryCategory(profile.category);
  const verified = isDirectoryVerified(profile);
  const firm = (profile.firmName || profile.ownerName).trim();
  const owner = (profile.ownerName || "").trim();
  const showOwner = Boolean(owner && owner.toLowerCase() !== firm.toLowerCase());
  const place = formatPlace(profile.address, profile.city);
  const cover = profile.coverUrl || profile.coverImageUrl;
  const avatar = profile.avatarUrl || profile.logoUrl;
  const phone = profile.mobile?.trim() ?? "";
  const tags =
    (isService && profile.servicesOffered?.length ? profile.servicesOffered : profile.specialties) ?? [];
  const extraTags = tags.length - TAG_LIMIT;
  const CategoryIcon = isService ? serviceIconFor(profile.category) : Building2;

  // Only real values are shown: a missing rating or count is left out, never zero.
  const rating = profile.rating && profile.reviewsCount ? profile.rating : null;
  const stats = dealerHighlightStats(profile);

  const openProfile = () => {
    if (process.env.EXPO_OS === "ios") Haptics.selectionAsync();
    router.push({
      pathname: isService ? "/service/[id]" : "/broker/[id]",
      params: { id: profile.id },
    });
  };

  const call = () => openUrl(`tel:${phone.replace(/\s/g, "")}`, "Unable to call");
  const whatsapp = () =>
    openUrl(
      `https://wa.me/${phone.replace(/\D/g, "")}?text=${encodeURIComponent(
        `Hello${showOwner ? ` ${owner}` : ""}, I found ${firm} on SqftGo and would like to know more.`,
      )}`,
      "Unable to open WhatsApp",
    );

  const summary = [firm, profile.category, place, verified ? "Verified" : null, rating ? `Rated ${rating}` : null]
    .filter(Boolean)
    .join(", ");

  return (
    <View style={styles.card}>
      <Pressable
        onPress={openProfile}
        accessibilityRole="button"
        accessibilityLabel={summary}
        style={({ pressed }) => pressed && styles.pressed}
      >
        <View style={styles.cover}>
          {cover ? (
            <Image source={{ uri: cover }} style={StyleSheet.absoluteFill} contentFit="cover" transition={200} />
          ) : (
            <View style={styles.coverFallback}>
              <CategoryIcon size={44} color={colors.onPrimaryMuted} />
            </View>
          )}
          {verified ? (
            <View style={[styles.pill, styles.pillLeft]}>
              <ShieldCheck size={13} color={colors.success} strokeWidth={2.5} />
              <Text style={[styles.pillText, { color: colors.success }]}>Verified</Text>
            </View>
          ) : null}
          {rating ? (
            <View style={[styles.pill, styles.pillRight]}>
              <Star size={13} color={colors.gold} strokeWidth={2.5} />
              <Text style={styles.pillText}>
                {rating.toFixed(1)} ({profile.reviewsCount})
              </Text>
            </View>
          ) : null}
        </View>

        <View style={styles.body}>
          <View style={styles.identity}>
            <View style={styles.avatar}>
              {avatar ? (
                <Image source={{ uri: avatar }} style={StyleSheet.absoluteFill} contentFit="cover" transition={150} />
              ) : (
                <Text style={styles.initials}>{initialsFromName(firm)}</Text>
              )}
            </View>
            <View style={styles.categoryPill}>
              <Text style={styles.categoryText} numberOfLines={1}>
                {profile.category}
              </Text>
            </View>
          </View>

          <View style={{ gap: spacing.xxs }}>
            <Text style={styles.firm} numberOfLines={2}>
              {firm}
            </Text>
            {showOwner ? (
              <Text style={styles.owner} numberOfLines={1}>
                {owner}
              </Text>
            ) : null}
            {place ? (
              <View style={styles.placeRow}>
                <MapPin size={13} color={colors.inkMuted} />
                <Text style={styles.place} numberOfLines={1}>
                  {place}
                </Text>
              </View>
            ) : null}
          </View>

          {stats.length > 0 ? (
            <View style={styles.stats}>
              {stats.map((s, i) => (
                <View key={s.label} style={[styles.stat, i > 0 && styles.statDivider]}>
                  <Text style={styles.statValue} numberOfLines={1}>
                    {s.value}
                  </Text>
                  <Text style={styles.statLabel}>{s.label}</Text>
                </View>
              ))}
            </View>
          ) : isService ? null : (
            <View style={styles.newDealer}>
              <Text style={styles.newDealerText}>New dealer</Text>
            </View>
          )}

          {tags.length > 0 ? (
            <View style={styles.tags}>
              {tags.slice(0, TAG_LIMIT).map((tag) => (
                <View key={tag} style={styles.tag}>
                  <Text style={styles.tagText} numberOfLines={1}>
                    {tag}
                  </Text>
                </View>
              ))}
              {extraTags > 0 ? (
                <View style={styles.tag}>
                  <Text style={styles.tagText}>+{extraTags}</Text>
                </View>
              ) : null}
            </View>
          ) : null}
        </View>
      </Pressable>

      <View style={styles.actions}>
        <Pressable
          onPress={openProfile}
          accessibilityRole="button"
          accessibilityLabel={`View profile for ${firm}`}
          style={({ pressed }) => [styles.primary, pressed && { backgroundColor: colors.accentPressed }]}
        >
          <Text style={styles.primaryText}>View profile</Text>
          <ArrowRight size={16} color={colors.onAccent} strokeWidth={2.2} />
        </Pressable>
        {phone ? (
          <>
            <Pressable
              onPress={call}
              accessibilityRole="button"
              accessibilityLabel={`Call ${firm}`}
              style={({ pressed }) => [styles.iconButton, pressed && styles.pressed]}
            >
              <Phone size={19} color={colors.primary} />
            </Pressable>
            <Pressable
              onPress={whatsapp}
              accessibilityRole="button"
              accessibilityLabel={`WhatsApp ${firm}`}
              style={({ pressed }) => [styles.iconButton, styles.whatsapp, pressed && styles.pressed]}
            >
              <MessageSquare size={19} color={colors.success} />
            </Pressable>
          </>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderCurve: "continuous",
    borderWidth: 1,
    borderColor: colors.border,
    overflow: "hidden",
    boxShadow: shadow.raised,
  },
  pressed: { opacity: 0.85 },
  cover: { height: COVER_HEIGHT, backgroundColor: colors.primary },
  coverFallback: { flex: 1, alignItems: "flex-end", justifyContent: "center", paddingRight: spacing.xxl },
  pill: {
    position: "absolute",
    top: spacing.md,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: spacing.xs + 1,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
  },
  pillLeft: { left: spacing.md },
  pillRight: { right: spacing.md },
  pillText: { ...type.micro, color: colors.ink },
  body: { paddingHorizontal: spacing.lg, paddingBottom: spacing.md, gap: spacing.md },
  identity: { flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between", gap: spacing.md },
  avatar: {
    width: AVATAR_SIZE,
    height: AVATAR_SIZE,
    marginTop: -AVATAR_SIZE / 2,
    borderRadius: radius.lg,
    borderCurve: "continuous",
    borderWidth: 3,
    borderColor: colors.surface,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  initials: { ...type.title, color: colors.onPrimary },
  categoryPill: {
    flexShrink: 1,
    marginTop: spacing.sm,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: spacing.xs + 1,
    borderRadius: radius.full,
    backgroundColor: colors.accentSoft,
  },
  categoryText: { ...type.micro, color: colors.accent },
  firm: { ...type.title, fontSize: 19, color: colors.ink },
  owner: { ...type.label, color: colors.inkSecondary },
  placeRow: { flexDirection: "row", alignItems: "center", gap: spacing.xs },
  place: { ...type.caption, color: colors.inkMuted, flexShrink: 1 },
  stats: {
    flexDirection: "row",
    paddingVertical: spacing.sm + 2,
    borderRadius: radius.md,
    borderCurve: "continuous",
    backgroundColor: colors.surfaceSubtle,
  },
  stat: { flex: 1, alignItems: "center", paddingHorizontal: spacing.xs },
  statDivider: { borderLeftWidth: 1, borderLeftColor: colors.borderStrong },
  statValue: { ...type.emphasis, color: colors.primary },
  statLabel: { ...type.caption, color: colors.inkMuted },
  newDealer: {
    paddingVertical: spacing.sm + 2,
    borderRadius: radius.md,
    borderCurve: "continuous",
    backgroundColor: colors.accentSoft,
    alignItems: "center",
  },
  newDealerText: { ...type.labelStrong, color: colors.accent },
  tags: { flexDirection: "row", flexWrap: "wrap", gap: spacing.xs + 2 },
  tag: {
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: spacing.xs,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.border,
  },
  tagText: { ...type.caption, color: colors.inkSecondary },
  actions: { flexDirection: "row", gap: spacing.sm, paddingHorizontal: spacing.lg, paddingBottom: spacing.lg },
  primary: {
    flex: 1,
    height: touchTarget,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
    borderRadius: radius.md,
    borderCurve: "continuous",
    backgroundColor: colors.accent,
  },
  primaryText: { ...type.emphasis, color: colors.onAccent },
  iconButton: {
    width: touchTarget,
    height: touchTarget,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.md,
    borderCurve: "continuous",
    backgroundColor: colors.primarySoft,
  },
  whatsapp: { backgroundColor: colors.successSoft },
});
