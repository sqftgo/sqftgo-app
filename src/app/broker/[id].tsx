import { useQuery } from "@tanstack/react-query";
import * as Haptics from "expo-haptics";
import { Stack, useLocalSearchParams, useRouter, type Href } from "expo-router";
import React, { useMemo } from "react";
import { Linking, Pressable, ScrollView, Share, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Button } from "@/components/ds/Button";
import { ErrorState } from "@/components/ds/ErrorState";
import { ListRow, ListSection } from "@/components/ds/ListRow";
import { ProfileHero } from "@/components/ds/ProfileHero";
import { BrokerProfileSkeleton } from "@/components/ds/Skeleton";
import { HomePropertyPick } from "@/components/home/HomePropertyPick";
import { EmptyState } from "@/components/ui/empty-state";
import {
  Briefcase,
  Building2,
  ChevronLeft,
  Clock,
  FileText,
  Mail,
  MapPin,
  MessageSquare,
  NavArrowRight,
  Phone,
  Star,
  Users,
} from "@/components/ui/icons";
import { appAlert } from "@/components/ui/app-alert";
import { useApp } from "@/context/AppContext";
import { isApiMode } from "@/lib/api/config";
import { apiGetDealer } from "@/lib/api/services/dealers";
import { dealerHighlightStats } from "@/lib/dealer-highlight-stats";
import { isDirectoryVerified } from "@/lib/is-dealer-category";
import { filterDealerListings, ownsDirectory } from "@/lib/ownership";
import { colors, radius, spacing, type } from "@/theme/tokens";

const HOURS_LABEL: Record<string, string> = {
  weekdays: "Mon – Fri",
  saturday: "Saturday",
  sunday: "Sunday",
};

function openUrl(url: string, failTitle: string) {
  Linking.openURL(url).catch(() => appAlert(failTitle, "This isn't supported on this device."));
}

/** Locality line without repeating the city when address already includes it. */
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

export default function BrokerDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { directoryProfiles, properties, profile, userEmail } = useApp();

  const cached = useMemo(() => directoryProfiles.find((d) => d.id === id), [directoryProfiles, id]);
  const remote = useQuery({
    queryKey: ["dealer", id],
    queryFn: () => apiGetDealer(id),
    enabled: isApiMode && Boolean(id),
  });
  const broker = remote.data ?? cached;

  const listings = useMemo(
    () => (broker ? filterDealerListings(properties, broker) : []),
    [properties, broker],
  );
  const isSelf = Boolean(
    broker && ownsDirectory(broker, { userId: profile?.id, email: userEmail }),
  );

  const back = () => (router.canGoBack() ? router.back() : router.replace("/brokers" as Href));

  if (!broker) {
    return (
      <SafeAreaView style={styles.fallback}>
        <Stack.Screen options={{ headerShown: false }} />
        <Pressable
          onPress={back}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel="Go back"
          style={styles.fallbackBack}
        >
          <ChevronLeft size={22} color={colors.ink} />
        </Pressable>
        {isApiMode && remote.isLoading ? (
          <View style={{ alignSelf: "stretch", flex: 1 }}>
            <BrokerProfileSkeleton />
          </View>
        ) : remote.isError && (remote.error as { status?: number })?.status !== 404 ? (
          <ErrorState
            message="Check your connection and try again."
            onRetry={() => void remote.refetch()}
          />
        ) : (
          <EmptyState
            icon={Building2}
            title="Profile not found"
            message="This dealer profile doesn't exist or has been removed."
            actionLabel="Browse dealers"
            onAction={() => router.replace("/brokers" as Href)}
          />
        )}
      </SafeAreaView>
    );
  }

  const phone = broker.mobile?.trim();
  const email = broker.email?.trim();
  const logo = broker.logoUrl || broker.avatarUrl;
  const firm = (broker.firmName || broker.ownerName).trim();
  const owner = (broker.ownerName || "").trim();
  const showOwner = Boolean(owner && owner.toLowerCase() !== firm.toLowerCase());
  const place = formatPlace(broker.address, broker.city);
  const verified = isDirectoryVerified(broker);
  const hours = broker.businessHours
    ? Object.entries(broker.businessHours).filter(([, v]) => Boolean(v?.trim?.() ?? v))
    : [];
  const specialties = broker.specialties?.filter(Boolean) ?? [];

  const share = async () => {
    if (process.env.EXPO_OS === "ios") Haptics.selectionAsync();
    try {
      await Share.share({
        title: firm,
        message: `${firm} (${broker.category}) on SqftGo${phone ? ` · ${phone}` : ""}${
          place ? ` · ${place}` : ""
        }`,
      });
    } catch {
      // dismissed
    }
  };

  const call = () => phone && openUrl(`tel:${phone.replace(/\s/g, "")}`, "Unable to call");
  const whatsapp = () =>
    phone &&
    openUrl(
      `https://wa.me/${phone.replace(/[^0-9]/g, "")}?text=${encodeURIComponent(
        `Hello${showOwner ? ` ${owner}` : ""}, I found ${firm} on SqftGo and would like to know more.`,
      )}`,
      "Unable to open WhatsApp",
    );
  const mail = () =>
    email &&
    openUrl(
      `mailto:${email}?subject=${encodeURIComponent(`Inquiry for ${firm}`)}`,
      "Unable to open mail",
    );

  const officeRows = [
    place ? { icon: MapPin, title: place, onPress: undefined as undefined | (() => void) } : null,
    phone ? { icon: Phone, title: phone, onPress: isSelf ? undefined : call } : null,
    email ? { icon: Mail, title: email, onPress: isSelf ? undefined : mail } : null,
    ...hours.map(([k, v]) => ({
      icon: Clock,
      title: HOURS_LABEL[k] ?? k,
      value: v,
      onPress: undefined as undefined | (() => void),
    })),
  ].filter(Boolean) as {
    icon: typeof MapPin;
    title: string;
    value?: string;
    onPress?: () => void;
  }[];

  const highlight = dealerHighlightStats({
    ...broker,
    listingsCount: listings.length || broker.listingsCount,
  });
  const glance = [
    ...highlight.map((s) => ({
      icon: s.star ? Star : s.label === "Team" ? Users : s.label === "Listings" ? Building2 : Briefcase,
      label: s.label === "Years" ? "Experience" : s.label === "Team" ? "Team size" : s.label === "Listings" ? "Active listings" : s.label,
      value: s.label === "Years" ? (broker.experience?.trim() || s.value) : s.value,
    })),
    broker.reraId?.trim()
      ? { icon: FileText, label: "RERA ID", value: broker.reraId.trim() }
      : null,
  ].filter(Boolean) as { icon: typeof Briefcase; label: string; value: string }[];
  const preview = listings.slice(0, 2);
  const openAll = () => router.push(`/broker-listings/${broker.id}` as Href);

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <Stack.Screen options={{ headerShown: false }} />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: spacing.xxl }}>
        <ProfileHero
          onBack={back}
          onShare={share}
          imageUri={logo}
          name={firm}
          eyebrow={broker.category}
          subtitle={showOwner ? `Principal · ${owner}` : null}
          badges={[verified ? "Verified" : null, broker.reraId?.trim() ? "RERA" : null].filter(
            (b): b is string => Boolean(b),
          )}
          location={broker.city ? `${broker.city}, Bharat` : null}
        />

        <View style={styles.body}>
          {broker.description?.trim() ? (
            <View style={styles.card}>
              <Text style={styles.cardTitle}>About</Text>
              <Text style={styles.desc} selectable>
                {broker.description.trim()}
              </Text>
            </View>
          ) : null}

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>At a glance</Text>
            {glance.length > 0 ? (
              <View style={styles.grid}>
                {glance.map((g) => (
                  <View key={g.label} style={styles.tile}>
                    <g.icon size={20} color={colors.accent} />
                    <Text style={styles.tileValue} numberOfLines={1}>
                      {g.value}
                    </Text>
                    <Text style={styles.tileLabel}>{g.label}</Text>
                  </View>
                ))}
              </View>
            ) : (
              <View style={styles.newDealer}>
                <Text style={styles.newDealerText}>New dealer</Text>
              </View>
            )}
          </View>

          {specialties.length > 0 ? (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Specialties</Text>
              <View style={styles.chips}>
                {specialties.map((s) => (
                  <View key={s} style={styles.chip}>
                    <Text style={styles.chipText}>{s}</Text>
                  </View>
                ))}
              </View>
            </View>
          ) : null}

          {officeRows.length > 0 ? (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Contact & office</Text>
              <ListSection>
                {officeRows.map((row) => (
                  <ListRow
                    key={`${row.title}-${row.value ?? ""}`}
                    icon={row.icon}
                    title={row.title}
                    value={row.value}
                    onPress={row.onPress}
                    showChevron={Boolean(row.onPress)}
                  />
                ))}
              </ListSection>
            </View>
          ) : null}

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              Listings{listings.length > 0 ? ` · ${listings.length}` : ""}
            </Text>
            {listings.length === 0 ? (
              <Text style={styles.muted}>No active listings from this dealer right now.</Text>
            ) : (
              <>
                {preview.map((p) => (
                  <HomePropertyPick key={p.id} property={p} />
                ))}
                {listings.length > preview.length ? (
                  <Button
                    label={`View all ${listings.length} listings`}
                    variant="secondary"
                    trailingIcon={NavArrowRight}
                    onPress={openAll}
                    fullWidth
                  />
                ) : null}
              </>
            )}
          </View>
        </View>
      </ScrollView>

      {!isSelf && (phone || email) ? (
        <SafeAreaView edges={["bottom"]} style={styles.footer}>
          {phone ? (
            <Pressable onPress={call} accessibilityRole="button" style={styles.callBtn}>
              <Phone size={16} color={colors.ink} />
              <Text style={styles.callText}>Call</Text>
            </Pressable>
          ) : null}
          <Pressable
            onPress={email ? mail : whatsapp}
            accessibilityRole="button"
            style={styles.greenBtn}
          >
            {email ? (
              <Mail size={18} color={colors.onPrimary} />
            ) : (
              <MessageSquare size={18} color={colors.onPrimary} />
            )}
            <Text style={styles.greenText}>{email ? "Email" : "WhatsApp"}</Text>
          </Pressable>
        </SafeAreaView>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  fallback: {
    flex: 1,
    backgroundColor: colors.bg,
    justifyContent: "center",
    alignItems: "center",
  },
  fallbackBack: {
    position: "absolute",
    top: spacing["4xl"],
    left: spacing.lg,
    padding: spacing.sm,
    zIndex: 2,
  },
  body: { paddingHorizontal: spacing.xl, paddingTop: spacing.lg, gap: spacing.xl },
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    borderCurve: "continuous",
    padding: spacing.lg,
    gap: spacing.md,
  },
  cardTitle: { ...type.heading, color: colors.ink },
  desc: { ...type.label, color: colors.inkSecondary },
  section: { gap: spacing.md },
  sectionTitle: { ...type.headingL, color: colors.ink },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
  newDealer: {
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.lg,
    borderCurve: "continuous",
    backgroundColor: colors.accentSoft,
    alignItems: "center",
  },
  newDealerText: { ...type.labelStrong, color: colors.accent },
  tile: {
    flexBasis: "48%",
    flexGrow: 1,
    gap: 6,
    padding: spacing.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    borderCurve: "continuous",
  },
  tileValue: { ...type.labelStrong, color: colors.ink },
  tileLabel: { ...type.caption, color: colors.inkMuted },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipText: { ...type.labelM, color: colors.inkSecondary },
  muted: { ...type.body, color: colors.inkMuted },
  footer: {
    flexDirection: "row",
    gap: spacing.sm,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
    paddingBottom: 4,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  callBtn: {
    flex: 1,
    height: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    borderRadius: radius.md,
    borderCurve: "continuous",
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.surface,
  },
  callText: { ...type.labelM, color: colors.ink },
  greenBtn: {
    flex: 1,
    height: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
    borderRadius: radius.md,
    borderCurve: "continuous",
    backgroundColor: colors.success,
  },
  greenText: { ...type.labelStrong, color: colors.onPrimary },
});
