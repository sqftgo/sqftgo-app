import { useLocalSearchParams, useRouter, type Href } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import { Linking, Pressable, Share, StyleSheet, Text, View } from "react-native";

import { Button } from "@/components/ds/Button";
import { HeroScreen } from "@/components/ds/HeroScreen";
import { IconButton } from "@/components/ds/IconButton";
import { PhotoHero } from "@/components/ds/PhotoHero";
import { ErrorState } from "@/components/ds/ErrorState";
import { Screen } from "@/components/ds/Screen";
import { Skeleton } from "@/components/ds/Skeleton";
import { appAlert } from "@/components/ui/app-alert";
import { EmptyState } from "@/components/ui/empty-state";
import { Building2, CheckCircle, MapPin, MessageSquare, Phone, Share2 } from "@/components/ui/icons";
import { useApp } from "@/context/AppContext";
import type { Project } from "@/data/project";
import { apiGetProject } from "@/lib/api/services/projects";
import { userFacingError } from "@/lib/errors";
import { formatPriceWithPeriod, initialsFromName } from "@/lib/format";
import { colors, radius, spacing, type } from "@/theme/tokens";

function digits(phone: string) {
  return phone.replace(/[^\d+]/g, "");
}

export default function ProjectDetailScreen() {
  const router = useRouter();
  const { setSelectedCity } = useApp();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      setProject(await apiGetProject(id));
    } catch (e) {
      setError(userFacingError(e, "This project may be pending review."));
      setProject(null);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void load();
  }, [load]);

  if (loading) {
    return (
      <Screen title="Project" fallbackHref={"/projects" as Href}>
        <Skeleton height={220} rounded={radius.lg} />
        <Skeleton height={28} width="70%" />
        <Skeleton height={18} width="45%" />
        <Skeleton height={80} />
        <Skeleton height={48} />
      </Screen>
    );
  }

  if (!project) {
    return (
      <Screen title="Project" fallbackHref={"/projects" as Href}>
        {error ? (
          <ErrorState title="Project unavailable" message={error} onRetry={() => void load()} />
        ) : (
          <EmptyState
            icon={Building2}
            title="Project unavailable"
            message="This project may be pending review."
            actionLabel="Browse projects"
            onAction={() => router.replace("/projects" as Href)}
          />
        )}
      </Screen>
    );
  }

  const cover = project.images?.[0];
  const phone = project.contactPhone?.replace(/\s/g, "") ?? "";
  const hasPhone = Boolean(phone);

  const openWhatsApp = () => {
    if (!hasPhone) return;
    const text = encodeURIComponent(
      `Namaste, I'm interested in your project "${project.title}" in ${project.locality}, ${project.city}.`,
    );
    const number = digits(phone).replace(/^\+/, "");
    Linking.openURL(`whatsapp://send?phone=${number}&text=${text}`).catch(() =>
      Linking.openURL(`https://wa.me/${number}?text=${text}`).catch(() =>
        appAlert("Can't open WhatsApp", "Install WhatsApp or call the contact instead."),
      ),
    );
  };

  const shareProject = async () => {
    try {
      await Share.share({
        message: `${project.title} — ${project.locality}, ${project.city}`,
        title: project.title,
      });
    } catch {
      // user dismissed
    }
  };

  const priceLabel =
    project.priceFrom != null || project.priceTo != null
      ? `${formatPriceWithPeriod(project.priceFrom ?? project.priceTo ?? 0, "buy")}${
          project.priceTo != null && project.priceFrom != null
            ? ` – ${formatPriceWithPeriod(project.priceTo, "buy")}`
            : ""
        }`
      : "Price on request";

  const place = [project.locality, project.city].filter(Boolean).join(", ");
  const initials = initialsFromName(project.contactName || project.title);
  const back = () => (router.canGoBack() ? router.back() : router.replace("/projects" as Href));
  const browse = () => {
    if (project.city) setSelectedCity(project.city);
    router.push({ pathname: "/listings", params: { city: project.city } } as Href);
  };

  return (
    <HeroScreen
      hero={
        <PhotoHero
          uri={cover}
          onBack={back}
          title={project.title.replace(/\s*-\s*Demo Project$/i, "")}
          subtitle={[project.lifecycle, place].filter(Boolean).join(" · ")}
        />
      }
      footer={<Button label={`Browse listings in ${project.city}`} size="lg" onPress={browse} style={{ flex: 1 }} />}
      contentStyle={styles.content}
    >
      <View style={{ gap: spacing.sm }}>
        <Text style={styles.price}>{priceLabel}</Text>
        <View style={styles.metaRow}>
          <MapPin size={16} color={colors.inkMuted} />
          <Text style={styles.meta}>
            {[place, project.ownershipRole].filter(Boolean).join(" · ")}
          </Text>
        </View>
        <Pressable
          onPress={shareProject}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel="Share project"
          style={styles.shareBtn}
        >
          <Share2 size={16} color={colors.accent} />
          <Text style={styles.shareText}>Share</Text>
        </Pressable>
      </View>

      {project.description ? (
        <View style={styles.card}>
          <Text style={styles.description}>{project.description}</Text>
        </View>
      ) : null}

      {project.configurations?.length ? (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Configurations</Text>
          <View style={styles.chips}>
            {project.configurations.map((c) => (
              <View key={c} style={styles.chip}>
                <Text style={styles.chipText}>{c}</Text>
              </View>
            ))}
          </View>
        </View>
      ) : null}

      {project.amenities?.length ? (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Amenities</Text>
          <View style={styles.amenities}>
            {project.amenities.map((a) => (
              <View key={a} style={styles.amenity}>
                <CheckCircle size={18} color={colors.success} />
                <Text style={styles.amenityText}>{a}</Text>
              </View>
            ))}
          </View>
        </View>
      ) : null}

      {project.contactName || hasPhone ? (
        <View style={[styles.card, styles.contactCard]}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{initials}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.contactName} numberOfLines={1}>
              {project.contactName}
            </Text>
            {hasPhone ? <Text style={styles.contactPhone}>{project.contactPhone}</Text> : null}
          </View>
          {hasPhone ? (
            <>
              <IconButton
                icon={Phone}
                variant="navy"
                accessibilityLabel={`Call ${project.contactName}`}
                onPress={() => Linking.openURL(`tel:${phone}`)}
              />
              <IconButton
                icon={MessageSquare}
                accessibilityLabel="WhatsApp"
                onPress={openWhatsApp}
                style={{ backgroundColor: colors.successSoft, borderWidth: 0 }}
              />
            </>
          ) : null}
        </View>
      ) : null}
    </HeroScreen>
  );
}

const styles = StyleSheet.create({
  content: { gap: spacing.md },
  price: { fontSize: 26, lineHeight: 32, fontWeight: "700", color: colors.accent },
  metaRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  meta: { ...type.label, color: colors.inkMuted, flexShrink: 1 },
  shareBtn: { flexDirection: "row", alignItems: "center", gap: 6, alignSelf: "flex-start", paddingVertical: 4 },
  shareText: { ...type.labelM, color: colors.accent },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderCurve: "continuous",
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.md,
  },
  cardTitle: { ...type.heading, color: colors.ink },
  description: { ...type.label, color: colors.inkSecondary },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
    backgroundColor: colors.surfaceSubtle,
  },
  chipText: { ...type.labelM, color: colors.inkSecondary },
  amenities: { flexDirection: "row", flexWrap: "wrap", rowGap: spacing.md },
  amenity: { width: "50%", flexDirection: "row", alignItems: "center", gap: spacing.sm },
  amenityText: { ...type.label, color: colors.inkSecondary },
  contactCard: { flexDirection: "row", alignItems: "center", gap: spacing.md, padding: spacing.md },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: radius.md,
    borderCurve: "continuous",
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: { ...type.labelStrong, color: colors.onPrimary },
  contactName: { ...type.emphasis, color: colors.ink },
  contactPhone: { ...type.label, color: colors.inkMuted },
});
