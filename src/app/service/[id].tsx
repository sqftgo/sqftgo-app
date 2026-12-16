import { useMutation, useQuery } from "@tanstack/react-query";
import { handleClientError, notifySuccess } from "@/lib/handle-client-error";
import { Image } from "expo-image";
import { Stack, useLocalSearchParams, useRouter, type Href } from "expo-router";
import React, { useMemo, useState } from "react";
import { Linking, Pressable, ScrollView, Share, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import {
  Button,
  Chip,
  DateTimeField,
  EmptyState,
  ErrorState,
  ListRow,
  ListSection,
  Screen,
  Skeleton,
  TextField,
  useRequireAuth,
  PhoneField,
  ProfileHero,
} from "@/components/ds";
import { appAlert } from "@/components/ui/app-alert";
import {
  Clock,
  Compass,
  Globe,
  Mail,
  MapPin,
  Phone,
  Star,
} from "@/components/ui/icons";
import { useApp } from "@/context/AppContext";
import { ApiError } from "@/lib/api/client";
import { isApiMode } from "@/lib/api/config";
import { apiGetDealer } from "@/lib/api/services/dealers";
import { createServiceBooking, listProviderServices } from "@/lib/api/services/provider";
import { mobileAuthConfigured } from "@/lib/api/supabase";
import {
  apiCreateServiceBooking,
  apiCreateServiceReview,
  apiGetServiceWebsiteStatus,
  apiListServicePortfolio,
  apiListServiceReviews,
} from "@/lib/api/services/services";
import { isDirectoryVerified, isServiceDirectoryCategory } from "@/lib/is-dealer-category";
import { colors, radius, shadow, spacing, type } from "@/theme/tokens";

function tomorrowAt11() {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  d.setHours(11, 0, 0, 0);
  return d;
}

function open(url: string) {
  Linking.openURL(url).catch(() => appAlert("Can't open link", "This isn't supported on this device."));
}

function formatHours(hours: Record<string, string> | null | undefined): string[] {
  if (!hours) return [];
  return Object.entries(hours)
    .filter(([, v]) => Boolean(v?.trim()))
    .map(([day, value]) => `${day}: ${value.trim()}`);
}

export default function ServiceProfileScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { directoryProfiles, profile: me, userEmail, serviceAccess } = useApp();
  const requireAuth = useRequireAuth();
  const insets = useSafeAreaInsets();

  const cached = useMemo(() => directoryProfiles.find((d) => d.id === id), [directoryProfiles, id]);
  const remote = useQuery({
    queryKey: ["dealer", id],
    queryFn: () => apiGetDealer(id),
    enabled: isApiMode && Boolean(id),
  });
  const partner = remote.data ?? cached;

  const [when, setWhen] = useState(tomorrowAt11);
  const [phone, setPhone] = useState((me?.phone ?? "").replace(/^\s*\+?91[\s-]*/, ""));
  const [message, setMessage] = useState("");
  const [location, setLocation] = useState("");
  const [serviceId, setServiceId] = useState<string | null>(null);
  const [phoneError, setPhoneError] = useState<string | null>(null);
  const servicesQuery = useQuery({
    queryKey: ["provider-services", id],
    queryFn: () => listProviderServices(id),
    enabled: mobileAuthConfigured && Boolean(id),
  });
  const portfolioQuery = useQuery({
    queryKey: ["service-portfolio", id],
    queryFn: () => apiListServicePortfolio(id),
    enabled: isApiMode && Boolean(id),
  });
  const reviewsQuery = useQuery({
    queryKey: ["service-reviews", id],
    queryFn: () => apiListServiceReviews(id),
    enabled: isApiMode && Boolean(id),
  });
  const websiteQuery = useQuery({
    queryKey: ["service-website-status", id],
    queryFn: () => apiGetServiceWebsiteStatus(id),
    enabled: isApiMode && Boolean(id),
  });

  const [reviewRating, setReviewRating] = useState(5);
  const [reviewBody, setReviewBody] = useState("");
  const reviewMutation = useMutation({
    mutationFn: () =>
      apiCreateServiceReview(id, {
        rating: reviewRating,
        body: reviewBody.trim(),
      }),
    onSuccess: () => {
      setReviewBody("");
      void reviewsQuery.refetch();
      notifySuccess("Thanks — your review is pending moderation before it goes live.");
    },
    onError: (e) => handleClientError(e, { title: "Couldn't post review", fallback: "Please try again." }),
  });

  const booking = useMutation({
    mutationFn: async () => {
      if (mobileAuthConfigured) {
        return createServiceBooking({
          directoryProfileId: id,
          preferredAt: when.toISOString(),
          contactPhone: phone.trim(),
          message: message.trim() || undefined,
          serviceId,
          location: location.trim() || null,
        });
      }
      const created = await apiCreateServiceBooking(id, {
        preferredAt: when.toISOString(),
        contactPhone: phone.trim(),
        message: message.trim() || undefined,
      });
      return { ...created, message: created.message ?? null };
    },
    onSuccess: () => {
      setMessage("");
      router.push({
        pathname: "/services/booking-sent",
        params: { id, firm: partner?.firmName ?? "" },
      } as Href);
    },
    onError: (e) => handleClientError(e, { title: "Couldn't send request", fallback: "Please try again." }),
  });

  if (!partner || !isServiceDirectoryCategory(partner.category)) {
    if (remote.isLoading) {
      return (
        <Screen title="Service partner" fallbackHref="/(tabs)/services">
          <Skeleton height={120} />
          <Skeleton width="60%" height={24} />
          <Skeleton height={160} />
        </Screen>
      );
    }
    const notFound = !isApiMode || partner || (remote.error instanceof ApiError && remote.error.status === 404);
    return (
      <Screen title="Service partner" fallbackHref="/(tabs)/services">
        {notFound ? (
          <EmptyState
            icon={Compass}
            title="Partner not found"
            message="This service profile doesn't exist or is no longer listed."
            actionLabel="Browse services"
            onAction={() => router.replace("/(tabs)/services")}
          />
        ) : (
          <ErrorState onRetry={() => void remote.refetch()} />
        )}
      </Screen>
    );
  }

  const isOwner =
    (me?.id && partner.userId === me.id) ||
    (userEmail && partner.email?.toLowerCase() === userEmail.toLowerCase());
  const verified = isDirectoryVerified(partner);
  const logo = partner.logoUrl || partner.avatarUrl;
  const mapQuery = encodeURIComponent([partner.address, partner.city, "India"].filter(Boolean).join(", "));
  const services =
    partner.servicesOffered?.length
      ? partner.servicesOffered
      : partner.specialties?.length
        ? partner.specialties
        : [];
  const hours = formatHours(partner.businessHours);
  const rating =
    typeof partner.rating === "number" && partner.rating > 0 ? partner.rating.toFixed(1) : null;
  const reviews =
    typeof partner.reviewsCount === "number" && partner.reviewsCount > 0 ? partner.reviewsCount : null;
  const phoneDigits = partner.mobile?.replace(/\s/g, "") ?? "";

  const back = () =>
    router.canGoBack() ? router.back() : router.replace("/(tabs)/services" as Href);
  const share = () => {
    Share.share({
      title: partner.firmName,
      message: `${partner.firmName} (${partner.category}) on SqftGo${
        partner.mobile ? ` · ${partner.mobile}` : ""
      }`,
    }).catch(() => {});
  };

  const submit = () => {
    requireAuth("Sign in to request a booking with this partner.", () => {
      if (phone.trim().length < 5) {
        setPhoneError("Enter a phone number the partner can call.");
        return;
      }
      if (when.getTime() <= Date.now()) {
        appAlert("Pick a later time", "Choose a time in the future.");
        return;
      }
      booking.mutate();
    });
  };

  return (
    <View style={styles.screen}>
      <Stack.Screen options={{ headerShown: false }} />
      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingBottom: insets.bottom + spacing.xxl }}
      >
      <ProfileHero
        onBack={back}
        onShare={share}
        avatar="tile"
        imageUri={logo}
        name={partner.firmName || partner.ownerName}
        eyebrow={partner.category}
        subtitle={partner.ownerName ? `Principal · ${partner.ownerName}` : null}
        badges={verified ? ["Verified"] : []}
        location={partner.city ? `${partner.city}, Bharat` : null}
      />
      <View style={styles.content}>
      {(phoneDigits || partner.email) && !isOwner ? (
        <View style={styles.quickActions}>
          {phoneDigits ? (
            <Pressable
              onPress={() => open(`tel:${phoneDigits}`)}
              accessibilityRole="button"
              accessibilityLabel={`Call ${partner.firmName}`}
              style={({ pressed }) => [styles.quickBtn, styles.quickPrimary, pressed && { opacity: 0.9 }]}
            >
              <Phone size={16} color={colors.onAccent} />
              <Text style={styles.quickPrimaryText}>Call</Text>
            </Pressable>
          ) : null}
          {partner.email ? (
            <Pressable
              onPress={() =>
                open(`mailto:${partner.email}?subject=${encodeURIComponent(`Inquiry for ${partner.firmName}`)}`)
              }
              accessibilityRole="button"
              accessibilityLabel={`Email ${partner.firmName}`}
              style={({ pressed }) => [styles.quickBtn, styles.quickSecondary, pressed && { opacity: 0.9 }]}
            >
              <Mail size={16} color={colors.ink} />
              <Text style={styles.quickSecondaryText}>Email</Text>
            </Pressable>
          ) : null}
        </View>
      ) : null}

      {partner.description ? (
        <View style={[styles.card, styles.aboutCard]}>
          <Text style={styles.blockTitle}>About the business</Text>
          <Text style={styles.body}>{partner.description}</Text>
        </View>
      ) : null}

      <View style={styles.block}>
        <Text style={styles.sectionTitle}>Business credentials</Text>
        <View style={styles.credGrid}>
          <View style={styles.credItem}>
            <Text style={styles.credLabel}>Experience</Text>
            <Text style={styles.credValue}>{partner.experience?.trim() || "—"}</Text>
          </View>
          <View style={styles.credItem}>
            <Text style={styles.credLabel}>Services</Text>
            <Text style={styles.credValue}>{services.length > 0 ? `${services.length} listed` : "—"}</Text>
          </View>
          <View style={styles.credItem}>
            <Text style={styles.credLabel}>Rating</Text>
            <View style={styles.ratingRow}>
              {rating ? <Star size={14} color={colors.star} /> : null}
              <Text style={styles.credValue}>
                {rating
                  ? `${rating}${reviews != null ? ` · ${reviews} reviews` : ""}`
                  : reviewsQuery.data?.averageRating
                    ? `${reviewsQuery.data.averageRating.toFixed(1)}★ from reviews`
                    : "No reviews yet"}
              </Text>
            </View>
          </View>
          <View style={styles.credItem}>
            <Text style={styles.credLabel}>Status</Text>
            <Text style={styles.credValue}>{verified ? "SqftGo vetted" : "Directory listing"}</Text>
          </View>
          {partner.teamSize ? (
            <View style={styles.credItem}>
              <Text style={styles.credLabel}>Team size</Text>
              <Text style={styles.credValue}>{partner.teamSize}</Text>
            </View>
          ) : null}
          {partner.languages?.length ? (
            <View style={styles.credItem}>
              <Text style={styles.credLabel}>Languages</Text>
              <Text style={styles.credValue}>{partner.languages.join(", ")}</Text>
            </View>
          ) : null}
          {websiteQuery.data?.active ? (
            <View style={[styles.credItem, styles.promoItem]}>
              <Globe size={14} color={colors.accent} />
              <Text style={styles.promoText}>Premium website</Text>
            </View>
          ) : null}
        </View>
      </View>

      {(portfolioQuery.data?.length ?? 0) > 0 ? (
        <View style={styles.block}>
          <Text style={styles.blockTitle}>Portfolio</Text>
          <View style={styles.portfolioRow}>
            {portfolioQuery.data!.map((img) => (
              <Image
                key={img.id}
                source={{ uri: img.imageUrl }}
                style={styles.portfolioImg}
                contentFit="cover"
              />
            ))}
          </View>
        </View>
      ) : null}

      {(reviewsQuery.data?.items.length ?? 0) > 0 || reviewsQuery.data?.averageRating ? (
        <View style={styles.block}>
          <Text style={styles.blockTitle}>
            Reviews
            {reviewsQuery.data?.averageRating ? ` · ${reviewsQuery.data.averageRating.toFixed(1)}★` : ""}
          </Text>
          {(reviewsQuery.data?.items ?? []).slice(0, 5).map((r) => (
            <View key={r.id} style={styles.reviewCard}>
              <Text style={styles.reviewMeta}>
                {r.reviewerName ?? "Customer"} · {r.rating}★
              </Text>
              {r.title ? <Text style={styles.reviewTitle}>{r.title}</Text> : null}
              <Text style={styles.muted}>{r.body}</Text>
            </View>
          ))}
        </View>
      ) : null}

      {services.length > 0 ? (
        <View style={styles.block}>
          <Text style={styles.sectionTitle}>Services offered</Text>
          <View style={styles.chips}>
            {services.map((s) => (
              <View key={s} style={styles.chip}>
                <Text style={styles.chipText}>{s}</Text>
              </View>
            ))}
          </View>
        </View>
      ) : null}

      {hours.length > 0 ? (
        <View style={styles.block}>
          <Text style={styles.blockTitle}>Business hours</Text>
          {hours.map((line) => (
            <View key={line} style={styles.hourRow}>
              <Clock size={14} color={colors.inkMuted} />
              <Text style={styles.hourText}>{line}</Text>
            </View>
          ))}
        </View>
      ) : null}

      <View style={styles.block}>
      <Text style={styles.sectionTitle}>Business contacts</Text>
      <ListSection>
        {partner.address || partner.city ? (
          <ListRow
            icon={MapPin}
            title={[partner.address, partner.city].filter(Boolean).join(", ")}
            subtitle="Open in maps"
            onPress={() => open(`https://maps.google.com/?q=${mapQuery}`)}
          />
        ) : null}
        {partner.mobile ? (
          <ListRow icon={Phone} title={partner.mobile} onPress={() => open(`tel:${phoneDigits}`)} />
        ) : null}
        {partner.email ? (
          <ListRow icon={Mail} title={partner.email} onPress={() => open(`mailto:${partner.email}`)} />
        ) : null}
        {partner.website || websiteQuery.data?.websiteUrl ? (
          <ListRow
            icon={Globe}
            title={(websiteQuery.data?.websiteUrl || partner.website || "").replace(/^https?:\/\//, "")}
            onPress={() => {
              const raw = websiteQuery.data?.websiteUrl || partner.website || "";
              open(raw.startsWith("http") ? raw : `https://${raw}`);
            }}
          />
        ) : null}
      </ListSection>
      </View>

      {isOwner ? (
        <View style={styles.card}>
          <Text style={styles.blockTitle}>This is your profile</Text>
          <Text style={styles.muted}>Edit details, verification and booking requests from Manage.</Text>
          <Button
            label={serviceAccess === "approved" ? "Open dashboard" : "Manage service profile"}
            onPress={() =>
              router.push((serviceAccess === "approved" ? "/services/dashboard" : "/services/manage") as Href)
            }
          />
        </View>
      ) : (
        <View style={styles.card}>
          <Text style={styles.blockTitle}>Book / enquire</Text>
          <Text style={styles.muted}>Request a preferred time. The provider confirms from their dashboard.</Text>
          <DateTimeField label="Preferred date & time" value={when} onChange={setWhen} />
          {(servicesQuery.data ?? []).filter((item) => item.active).length > 0 ? (
            <View style={styles.chips}>
              {(servicesQuery.data ?? [])
                .filter((item) => item.active)
                .map((item) => (
                  <Chip
                    key={item.id}
                    label={item.priceInr == null ? item.name : `${item.name} · ₹${item.priceInr}`}
                    selected={serviceId === item.id}
                    onPress={() => setServiceId(serviceId === item.id ? null : item.id)}
                  />
                ))}
            </View>
          ) : null}
          <TextField
            label="Service location"
            value={location}
            onChangeText={setLocation}
            placeholder="Address for the visit, if it is not at the business"
          />
          <PhoneField
            label="Contact phone"
            required
            value={phone}
            onChangeText={(v) => {
              setPhone(v);
              setPhoneError(null);
            }}
            error={phoneError}
          />
          <TextField
            label="Message"
            multiline
            maxLength={4000}
            placeholder="e.g. 2 BHK interiors, budget around ₹6 L"
            value={message}
            onChangeText={setMessage}
          />
          <Button label="Request booking" size="lg" loading={booking.isPending} onPress={submit} />
        </View>
      )}

      {!isOwner ? (
        <View style={styles.card}>
          <Text style={styles.blockTitle}>Write a review</Text>
          <View style={styles.chips}>
            {[5, 4, 3, 2, 1].map((n) => (
              <Chip
                key={n}
                label={`${n}★`}
                selected={reviewRating === n}
                onPress={() => setReviewRating(n)}
              />
            ))}
          </View>
          <TextField
            label="Your experience"
            multiline
            maxLength={2000}
            value={reviewBody}
            onChangeText={setReviewBody}
            placeholder="At least a few words about the service"
          />
          <Button
            label="Submit review"
            variant="secondary"
            loading={reviewMutation.isPending}
            onPress={() => {
              if (reviewBody.trim().length < 5) {
                appAlert("Add more detail", "Write at least a short review.");
                return;
              }
              requireAuth("Sign in to leave a review.", () => reviewMutation.mutate());
            }}
          />
        </View>
      ) : null}

      </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { paddingHorizontal: spacing.xl, paddingTop: spacing.lg, gap: spacing.xl },
  aboutCard: { gap: spacing.sm, boxShadow: undefined },
  sectionTitle: { ...type.headingL, color: colors.ink },
  quickActions: { flexDirection: "row", gap: spacing.sm },
  quickBtn: {
    flex: 1,
    minHeight: 44,
    borderRadius: radius.md,
    borderCurve: "continuous",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.xs,
  },
  quickPrimary: { backgroundColor: colors.accent },
  quickPrimaryText: { ...type.emphasis, color: colors.onAccent },
  quickSecondary: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderStrong,
  },
  quickSecondaryText: { ...type.emphasis, color: colors.ink },
  body: { ...type.body, color: colors.inkSecondary },
  block: { gap: spacing.sm },
  blockTitle: { ...type.heading, color: colors.ink },
  credGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
  },
  credItem: {
    width: "48%",
    flexGrow: 1,
    gap: 2,
    padding: spacing.md,
    borderRadius: radius.md,
    borderCurve: "continuous",
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  promoItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    width: "100%",
  },
  promoText: { ...type.label, color: colors.accent },
  credLabel: { ...type.caption, color: colors.inkMuted },
  credValue: { ...type.emphasis, color: colors.ink },
  ratingRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  portfolioRow: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
  portfolioImg: {
    width: "31%",
    aspectRatio: 1,
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceSubtle,
  },
  reviewCard: {
    gap: spacing.xs,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceSubtle,
    borderWidth: 1,
    borderColor: colors.border,
  },
  reviewMeta: { ...type.caption, color: colors.inkMuted },
  reviewTitle: { ...type.label, color: colors.ink },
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
  hourRow: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  hourText: { ...type.body, color: colors.inkSecondary },
  card: {
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    boxShadow: shadow.card,
  },
  success: { alignItems: "flex-start", borderColor: colors.success, backgroundColor: colors.successSoft },
  muted: { ...type.body, color: colors.inkMuted },
});