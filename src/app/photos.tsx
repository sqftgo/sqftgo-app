import { useQuery } from "@tanstack/react-query";
import { Image } from "expo-image";
import { useLocalSearchParams, type Href } from "expo-router";
import React, { useMemo, useState } from "react";
import { FlatList, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { IconButton, useBack } from "@/components/ds";
import { X } from "@/components/ui/icons";
import { useApp } from "@/context/AppContext";
import { findWeddingVenue, venuePhotos } from "@/data/wedding-venues";
import { apiGetProperty } from "@/lib/api/services/properties";
import { colors, spacing, type } from "@/theme/tokens";

type Kind = "property" | "venue";

/** Figma photo aspect: 390 × 292. */
const PHOTO_RATIO = 292 / 390;

/**
 * Figma 03 · Photo viewer — near-black canvas, swipeable photos, title and "n of total".
 * Params: kind (property | venue), id, index (start page).
 */
export default function PhotoViewerScreen() {
  const { kind = "property", id, index } = useLocalSearchParams<{ kind?: Kind; id: string; index?: string }>();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const { properties, isApiMode } = useApp();
  const close = useBack("/" as Href);

  const local = kind === "property" ? properties.find((p) => p.id === id) : undefined;
  // Same cache entry as the property detail screen, so this is normally instant.
  const remote = useQuery({
    queryKey: ["property", id],
    queryFn: () => apiGetProperty(id),
    enabled: kind === "property" && isApiMode && Boolean(id) && !local,
  });

  const { title, photos } = useMemo(() => {
    if (kind === "venue") {
      const found = id ? findWeddingVenue(id) : undefined;
      return found
        ? { title: found.venue.name, photos: venuePhotos(found.venue, found.city) }
        : { title: "", photos: [] as string[] };
    }
    const p = local ?? remote.data;
    return { title: p?.title ?? "", photos: p?.images ?? [] };
  }, [kind, id, local, remote.data]);

  const start = Math.min(Math.max(Number(index) || 0, 0), Math.max(photos.length - 1, 0));
  const [page, setPage] = useState(start);
  const height = Math.round(width * PHOTO_RATIO);

  return (
    <View style={styles.root}>
      <View style={[styles.close, { top: Math.max(insets.top, 47) + 11 }]}>
        <IconButton icon={X} onPress={close} accessibilityLabel="Close photos" />
      </View>

      <View style={styles.center}>
        <View>
          <FlatList
            data={photos}
            keyExtractor={(uri, i) => `${i}-${uri}`}
            horizontal
            pagingEnabled
            initialScrollIndex={photos.length > 0 ? start : undefined}
            getItemLayout={(_, i) => ({ length: width, offset: width * i, index: i })}
            showsHorizontalScrollIndicator={false}
            onMomentumScrollEnd={(e) => setPage(Math.round(e.nativeEvent.contentOffset.x / width))}
            style={{ flexGrow: 0, height }}
            renderItem={({ item }) => (
              <Image source={{ uri: item }} style={{ width, height }} contentFit="cover" transition={150} />
            )}
            ListEmptyComponent={<View style={{ width, height }} />}
          />
          {/* Pinned under the photo so the photo itself stays centred, as in the design. */}
          <View style={[styles.caption, { top: height }]}>
            {title ? (
              <Text style={styles.title} numberOfLines={2}>
                {title}
              </Text>
            ) : null}
            <Text style={styles.counter}>
              {photos.length > 0 ? `${page + 1} of ${photos.length}` : "No photos yet"}
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#080C14" },
  close: { position: "absolute", left: spacing.xl, zIndex: 2 },
  center: { flex: 1, justifyContent: "center" },
  caption: {
    position: "absolute",
    left: 0,
    right: 0,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing["3xl"],
    gap: 7,
  },
  title: { ...type.emphasis, lineHeight: 19, color: colors.onPrimary },
  counter: { ...type.caption, lineHeight: 16, color: colors.onPrimary },
});
