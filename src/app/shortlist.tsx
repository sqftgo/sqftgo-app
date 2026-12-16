import { Image } from "expo-image";
import { useRouter, type Href } from "expo-router";
import React, { useMemo } from "react";
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button } from "@/components/ds/Button";
import { ChevronLeft, Heart, Home, Search } from "@/components/ui/icons";
import { useApp } from "@/context/AppContext";
import { useShortlist } from "@/context/ShortlistContext";
import { formatPriceWithPeriod } from "@/lib/format";
import { colors, radius, spacing, type } from "@/theme/tokens";

export default function ShortlistScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { properties } = useApp();
  const { shortlistIds, isShortlisted, toggleShortlist } = useShortlist();

  const items = useMemo(() => {
    const byId = new Map(properties.map((p) => [p.id, p]));
    return shortlistIds.map((id) => byId.get(id)).filter((p): p is NonNullable<typeof p> => Boolean(p));
  }, [properties, shortlistIds]);

  const goBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace("/(tabs)/profile" as Href);
  };

  const empty = items.length === 0;

  return (
    <View style={styles.root}>
      {!empty ? (
        <View style={[styles.hero, { paddingTop: Math.max(insets.top, spacing.sm) }]}>
          <View style={styles.heroTop}>
            <Pressable
              onPress={goBack}
              accessibilityRole="button"
              accessibilityLabel="Back"
              style={styles.heroBack}
            >
              <ChevronLeft size={24} color={colors.onPrimary} />
            </Pressable>
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={styles.heroTitle}>Your shortlist</Text>
              <Text style={styles.heroSub}>
                {items.length} saved listing{items.length === 1 ? "" : "s"}
              </Text>
            </View>
          </View>
        </View>
      ) : null}

      {empty ? (
        <View style={[styles.emptyWrap, { paddingTop: insets.top + 150 }]}>
          <Pressable
            onPress={goBack}
            accessibilityRole="button"
            accessibilityLabel="Back"
            style={[styles.backBtn, styles.backFloating, { top: Math.max(insets.top, spacing.sm) }]}
          >
            <ChevronLeft size={20} color={colors.primary} />
          </Pressable>
          <View style={styles.emptyIconOuter}>
            <View style={styles.emptyIconInner}>
              <Search size={34} color={colors.primary} />
            </View>
          </View>
          <Text style={styles.emptyTitle}>No shortlisted properties</Text>
          <Text style={styles.emptyBody}>
            Start exploring properties and tap the heart icon on any listing to save it here.
          </Text>
          <Button
            label="Browse listings"
            size="lg"
            onPress={() => router.push("/(tabs)/explore" as Href)}
            fullWidth
            style={{ marginTop: 10 }}
          />
        </View>
      ) : (
        <FlatList
          data={items}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => {
            const cover = item.images?.[0];
            const saved = isShortlisted(item.id);
            const meta = [item.bhk != null ? `${item.bhk} BHK` : null, item.type]
              .filter(Boolean)
              .join(" · ");
            return (
              <View style={styles.card}>
                <Pressable
                  onPress={() =>
                    router.push({ pathname: "/property/[id]", params: { id: item.id } })
                  }
                  accessibilityRole="button"
                  accessibilityLabel={`${item.title}, ${formatPriceWithPeriod(item.price, item.purpose)}`}
                >
                  <View style={styles.media}>
                    {cover ? (
                      <Image
                        source={{ uri: cover }}
                        style={StyleSheet.absoluteFill}
                        contentFit="cover"
                      />
                    ) : (
                      <View style={[StyleSheet.absoluteFill, styles.mediaFallback]}>
                        <Home size={28} color={colors.inkMuted} />
                      </View>
                    )}
                  </View>
                  <View style={styles.body}>
                    <Text style={styles.price}>
                      {formatPriceWithPeriod(item.price, item.purpose)}
                    </Text>
                    <Text style={styles.title} numberOfLines={2}>
                      {item.title}
                    </Text>
                    <Text style={styles.loc} numberOfLines={1}>
                      {item.locality}, {item.city}
                    </Text>
                    {meta ? <Text style={styles.meta}>{meta}</Text> : null}
                  </View>
                </Pressable>
                <Pressable
                  onPress={() => toggleShortlist(item.id)}
                  accessibilityRole="button"
                  accessibilityLabel={saved ? "Remove from shortlist" : "Save to shortlist"}
                  hitSlop={8}
                  style={styles.heartBtn}
                >
                  <Heart
                    size={18}
                    color={colors.accent}
                    fill={saved ? colors.accent : "transparent"}
                    strokeWidth={2}
                  />
                </Pressable>
              </View>
            );
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  hero: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.xl,
    paddingBottom: 18,
    borderBottomLeftRadius: radius.xl,
    borderBottomRightRadius: radius.xl,
    borderCurve: "continuous",
  },
  heroTop: { flexDirection: "row", alignItems: "center", gap: spacing.md, minHeight: 44, paddingTop: spacing.xs },
  heroBack: {
    width: 44,
    height: 44,
    borderRadius: 14,
    borderCurve: "continuous",
    backgroundColor: "rgba(255, 255, 255, 0.14)",
    alignItems: "center",
    justifyContent: "center",
  },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: 14,
    borderCurve: "continuous",
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  backFloating: {
    position: "absolute",
    left: spacing.xl,
    zIndex: 2,
  },
  heroTitle: { fontFamily: "Inter_700Bold", fontSize: 20, fontWeight: "700", color: colors.onPrimary },
  heroSub: { ...type.caption, color: colors.onPrimaryMuted },
  list: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xl,
    paddingBottom: spacing.xxl,
    gap: 14,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 18,
    borderCurve: "continuous",
    borderWidth: 1,
    borderColor: colors.border,
    overflow: "hidden",
    position: "relative",
  },
  media: {
    height: 150,
    backgroundColor: colors.surfaceSubtle,
  },
  mediaFallback: {
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.surfaceSubtle,
  },
  heartBtn: {
    position: "absolute",
    top: 10,
    right: 10,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  body: { paddingHorizontal: 14, paddingVertical: spacing.md, gap: 3 },
  price: { ...type.headingL, color: colors.accent },
  title: { ...type.labelStrong, color: colors.ink },
  loc: { ...type.caption, color: colors.inkMuted },
  meta: { fontFamily: "Inter_500Medium", fontSize: 12, lineHeight: 16, fontWeight: "500", color: colors.primary },
  emptyWrap: {
    flex: 1,
    alignItems: "center",
    paddingHorizontal: 40,
    gap: 14,
  },
  emptyIconOuter: {
    width: 104,
    height: 104,
    borderRadius: 52,
    backgroundColor: colors.primaryTint,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 6,
  },
  emptyIconInner: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyTitle: { ...type.title, color: colors.ink, textAlign: "center" },
  emptyBody: { fontFamily: "Inter_400Regular", fontSize: 15, lineHeight: 20, color: colors.inkMuted, textAlign: "center" },
});
