import { useQuery, useQueryClient } from "@tanstack/react-query";
import { handleClientError } from "@/lib/handle-client-error";
import { Image } from "expo-image";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useMemo } from "react";
import { StyleSheet, Text, View } from "react-native";

import { EmptyState, ErrorState, ListSkeleton, Screen, StatusBadge, toast } from "@/components/ds";
import { ListingForm, type ListingPayload, type ListingSaveStatus } from "@/components/listing/ListingForm";
import { draftFromProperty } from "@/components/listing/listing-draft";
import { Lock } from "@/components/ui/icons";
import { useApp } from "@/context/AppContext";
import { ApiError } from "@/lib/api/client";
import { apiGetProperty } from "@/lib/api/services/properties";
import { formatPriceWithPeriod } from "@/lib/format";
import { ownsProperty } from "@/lib/ownership";
import { colors, radius, spacing, type } from "@/theme/tokens";

const STATUS_NOTE: Partial<Record<string, string>> = {
  "Pending Review": "Our team is reviewing this listing. You can still make changes.",
  Active: "This listing is live. Changes are visible to buyers right away.",
  Sold: "This listing is marked sold.",
  Rented: "This listing is marked rented.",
  Draft: "Drafts stay private until you submit them for review.",
};

export default function EditPropertyScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { isApiMode, properties, updateProperty, getLastActionError, profile, userEmail, mergeProperties } =
    useApp();

  const local = useMemo(() => properties.find((p) => p.id === id), [properties, id]);
  const remote = useQuery({
    queryKey: ["property", id],
    queryFn: () => apiGetProperty(id),
    enabled: isApiMode && Boolean(id),
  });
  useEffect(() => {
    if (remote.data) mergeProperties([remote.data]);
  }, [remote.data, mergeProperties]);

  const property = local ?? remote.data;

  if (!property) {
    if (remote.isLoading) {
      return (
        <Screen title="Edit listing" fallbackHref="/my-listings">
          <ListSkeleton rows={6} />
        </Screen>
      );
    }
    const notFound = !isApiMode || (remote.error instanceof ApiError && remote.error.status === 404);
    return (
      <Screen title="Edit listing" fallbackHref="/my-listings">
        <ErrorState
          title={notFound ? "Listing not found" : "Couldn't load listing"}
          message={notFound ? "It may have been removed." : undefined}
          onRetry={notFound ? undefined : () => void remote.refetch()}
        />
      </Screen>
    );
  }

  if (!ownsProperty(property, { userId: profile?.id, email: userEmail })) {
    return (
      <Screen title="Edit listing" fallbackHref="/my-listings">
        <EmptyState
          icon={Lock}
          title="You can't edit this listing"
          message="Only the owner or listing dealer can make changes."
          actionLabel="My listings"
          onAction={() => router.replace("/my-listings")}
        />
      </Screen>
    );
  }

  const onSave = async (payload: ListingPayload, status: ListingSaveStatus) => {
    const updated = await updateProperty(property.id, status ? { ...payload, status } : payload);
    if (!updated) {
      handleClientError(getLastActionError() ?? "Please try again.", { title: "Couldn't save changes" });
      return false;
    }
    void queryClient.invalidateQueries({ queryKey: ["properties", "mine"] });
    void queryClient.invalidateQueries({ queryKey: ["property", property.id] });
    toast(status === "Pending Review" ? "Submitted for review" : "Changes saved", "success");
    if (router.canGoBack()) router.back();
    else router.replace("/my-listings");
    return true;
  };

  const rejected = property.status === "Rejected";
  const live = property.status === "Active";
  const hero = (
    <View style={styles.summary}>
      <View style={styles.thumb}>
        {property.images[0] ? (
          <Image source={{ uri: property.images[0] }} style={StyleSheet.absoluteFill} contentFit="cover" />
        ) : null}
      </View>
      <View style={{ flex: 1, gap: 2 }}>
        <View style={styles.statusRow}>
          <View style={[styles.dot, { backgroundColor: live ? "#7BD88F" : colors.onPrimaryHighlight }]} />
          <Text style={[styles.statusText, { color: live ? "#7BD88F" : colors.onPrimaryHighlight }]}>
            {property.status.toUpperCase()}
          </Text>
        </View>
        <Text style={styles.summaryTitle} numberOfLines={1}>
          {property.title}
        </Text>
        <Text style={styles.summaryMeta} numberOfLines={1}>
          {formatPriceWithPeriod(property.price, property.purpose)} · {property.locality}, {property.city}
        </Text>
      </View>
    </View>
  );
  const banner = live ? null : (
    <View style={[styles.banner, rejected && styles.bannerWarn]}>
      <StatusBadge label={property.status} />
      <Text style={styles.bannerText}>
        {rejected
          ? property.rejectionReason
            ? `Not approved: ${property.rejectionReason}. Fix the details and resubmit.`
            : "Not approved. Update the details and resubmit for review."
          : STATUS_NOTE[property.status]}
      </Text>
    </View>
  );

  return (
    <ListingForm
      key={property.id}
      mode="edit"
      screenTitle="Edit listing"
      initial={draftFromProperty(property)}
      status={property.status}
      banner={banner}
      onSave={onSave}
      subtitle={live ? "Changes go live right away" : undefined}
      hero={hero}
    />
  );
}

const styles = StyleSheet.create({
  banner: {
    gap: spacing.sm,
    padding: spacing.lg,
    borderRadius: radius.lg,
    backgroundColor: colors.surfaceSubtle,
    alignItems: "flex-start",
  },
  bannerWarn: { backgroundColor: colors.warningSoft, borderWidth: 1, borderColor: colors.warningBorder },
  bannerText: { ...type.body, color: colors.inkSecondary },
  summary: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: 14,
    borderCurve: "continuous",
    backgroundColor: "rgba(255,255,255,0.12)",
  },
  thumb: {
    width: 56,
    height: 56,
    borderRadius: radius.md,
    borderCurve: "continuous",
    overflow: "hidden",
    backgroundColor: "rgba(255,255,255,0.16)",
  },
  statusRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  dot: { width: 6, height: 6, borderRadius: 3 },
  statusText: { fontSize: 11, fontWeight: "700", letterSpacing: 0.4 },
  summaryTitle: { fontSize: 15, fontWeight: "700", color: colors.onPrimary },
  summaryMeta: { fontSize: 12, color: colors.onPrimarySubtle },
});
