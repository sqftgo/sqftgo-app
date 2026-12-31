import React, { useEffect } from "react";
import { StyleSheet, View, type DimensionValue, type StyleProp, type ViewStyle } from "react-native";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";

import { colors, radius, spacing } from "@/theme/tokens";

/** Pulse bar. Compose this into layout-matched placeholders (same idea as web DashboardSkeleton). */
export function Skeleton({
  width = "100%",
  height = 16,
  rounded = radius.sm,
  style,
}: {
  width?: DimensionValue;
  height?: DimensionValue;
  rounded?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const reduced = useReducedMotion();
  const opacity = useSharedValue(0.55);
  useEffect(() => {
    if (reduced) return;
    opacity.value = withRepeat(withTiming(1, { duration: 800 }), -1, true);
  }, [opacity, reduced]);
  const animated = useAnimatedStyle(() => ({ opacity: opacity.value }));
  return (
    <Animated.View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[{ width, height, borderRadius: rounded, backgroundColor: colors.surfaceSubtle }, animated, style]}
    />
  );
}

function BoneRow({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={style}>{children}</View>;
}

/** Home / Explore listing card: tall photo + three spec slots. */
export function PropertyCardSkeleton() {
  return (
    <View style={styles.photoCard} accessibilityLabel="Loading">
      <Skeleton height={276} rounded={0} />
      <View style={styles.specs}>
        <Skeleton width="28%" height={14} />
        <Skeleton width="28%" height={14} />
        <Skeleton width="28%" height={14} />
      </View>
    </View>
  );
}

/** Home / directory dealer card: cover + identity + stats. */
export function DealerCardSkeleton() {
  return (
    <View style={styles.photoCard} accessibilityLabel="Loading">
      <View>
        <Skeleton height={208} rounded={0} />
        <View style={styles.identityOnPhoto}>
          <Skeleton width={60} height={60} rounded={radius.lg} />
          <View style={{ flex: 1, gap: 6 }}>
            <Skeleton width="70%" height={18} />
            <Skeleton width="45%" height={12} />
          </View>
        </View>
      </View>
      <View style={styles.stats}>
        {[0, 1, 2, 3].map((i) => (
          <View key={i} style={styles.stat}>
            <Skeleton width={36} height={18} />
            <Skeleton width={48} height={10} />
          </View>
        ))}
      </View>
    </View>
  );
}

/** Dealer listings / my-listings row: thumb, title, actions. */
export function ListingRowSkeleton() {
  return (
    <View style={styles.listCard} accessibilityLabel="Loading">
      <View style={styles.row}>
        <Skeleton width={72} height={72} rounded={radius.md} />
        <View style={{ flex: 1, gap: spacing.sm }}>
          <Skeleton width="40%" height={16} />
          <Skeleton width="80%" height={14} />
          <Skeleton width="55%" height={12} />
        </View>
      </View>
      <View style={styles.row}>
        <Skeleton height={44} rounded={radius.md} style={{ flex: 1 }} />
        <Skeleton height={44} rounded={radius.md} style={{ flex: 1 }} />
        <Skeleton width={44} height={44} rounded={radius.md} />
      </View>
    </View>
  );
}

export function ListSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <View style={{ gap: spacing.md }} accessibilityLabel="Loading">
      {Array.from({ length: rows }).map((_, i) => (
        <View key={i} style={styles.row}>
          <Skeleton width={44} height={44} rounded={radius.sm} />
          <View style={{ flex: 1, gap: spacing.sm }}>
            <Skeleton width="70%" />
            <Skeleton width="40%" height={12} />
          </View>
        </View>
      ))}
    </View>
  );
}

export function StatTilesSkeleton({ count = 4 }: { count?: number }) {
  return (
    <View style={styles.tileGrid} accessibilityLabel="Loading">
      {Array.from({ length: count }).map((_, i) => (
        <View key={i} style={styles.tile}>
          <Skeleton width="50%" height={12} />
          <Skeleton width={40} height={22} />
          <Skeleton width="70%" height={10} />
        </View>
      ))}
    </View>
  );
}

export function ChartBlockSkeleton() {
  return (
    <View style={styles.panel} accessibilityLabel="Loading">
      <Skeleton width="40%" height={16} />
      <Skeleton height={160} rounded={radius.lg} style={{ marginTop: spacing.md }} />
    </View>
  );
}

export function FilterChipsSkeleton({ count = 4 }: { count?: number }) {
  return (
    <View style={styles.chipRow} accessibilityLabel="Loading">
      {Array.from({ length: count }).map((_, i) => (
        <Skeleton key={i} width={72} height={36} rounded={radius.full} />
      ))}
    </View>
  );
}

export function ProfileHeroSkeleton() {
  return (
    <View accessibilityLabel="Loading">
      <Skeleton height={180} rounded={0} />
      <View style={{ padding: spacing.xl, gap: spacing.sm, marginTop: -36 }}>
        <Skeleton width={72} height={72} rounded={radius.lg} />
        <Skeleton width="60%" height={24} />
        <Skeleton width="40%" height={14} />
      </View>
    </View>
  );
}

export function PlanCardSkeleton() {
  return (
    <View style={styles.photoCard} accessibilityLabel="Loading">
      <View style={{ backgroundColor: colors.primary, padding: spacing.lg, gap: spacing.sm }}>
        <Skeleton width="40%" height={22} style={{ backgroundColor: colors.onPrimaryFill }} />
        <Skeleton width="55%" height={28} style={{ backgroundColor: colors.onPrimaryFill }} />
        <Skeleton width="70%" height={14} style={{ backgroundColor: colors.onPrimaryFill }} />
      </View>
      <View style={{ padding: spacing.lg, gap: spacing.md }}>
        <Skeleton width="90%" height={14} />
        <Skeleton width="80%" height={14} />
        <Skeleton width="75%" height={14} />
        <Skeleton height={48} rounded={radius.md} />
      </View>
    </View>
  );
}

export function FormSkeleton({ fields = 5 }: { fields?: number }) {
  return (
    <View style={{ gap: spacing.lg }} accessibilityLabel="Loading">
      {Array.from({ length: fields }).map((_, i) => (
        <BoneRow key={i} style={{ gap: spacing.sm }}>
          <Skeleton width="30%" height={12} />
          <Skeleton height={48} rounded={radius.md} />
        </BoneRow>
      ))}
      <Skeleton height={48} rounded={radius.md} />
    </View>
  );
}

/** Home feed while listings / dealers / projects load. */
export function HomeFeedSkeleton() {
  return (
    <View style={{ gap: 28, paddingBottom: 48 }} accessibilityLabel="Loading home">
      <Skeleton height={333} rounded={0} />
      <View style={{ paddingHorizontal: spacing.xl, gap: spacing.md }}>
        <Skeleton width="40%" height={20} />
        <PropertyCardSkeleton />
      </View>
      <View style={{ paddingHorizontal: spacing.xl, gap: spacing.md }}>
        <Skeleton width="50%" height={20} />
        <DealerCardSkeleton />
      </View>
    </View>
  );
}

/** Dealer overview: hero stats, shortcuts, listing rows. */
export function DealerOverviewSkeleton() {
  return (
    <View accessibilityLabel="Loading dashboard">
      <View style={{ backgroundColor: colors.primary, padding: spacing.xl, gap: spacing.md, paddingBottom: spacing["2xl"] }}>
        <Skeleton width="30%" height={12} style={{ backgroundColor: colors.onPrimaryFill }} />
        <Skeleton width="50%" height={28} style={{ backgroundColor: colors.onPrimaryFill }} />
        <Skeleton width="40%" height={36} style={{ backgroundColor: colors.onPrimaryFill }} />
        <View style={styles.row}>
          {[0, 1, 2].map((i) => (
            <View key={i} style={[styles.mini, { backgroundColor: colors.onPrimaryFill }]}>
              <Skeleton width={28} height={20} style={{ backgroundColor: colors.onPrimaryFillStrong }} />
              <Skeleton width={48} height={10} style={{ backgroundColor: colors.onPrimaryFillStrong }} />
            </View>
          ))}
        </View>
      </View>
      <View style={{ padding: spacing.xl, gap: spacing.lg }}>
        <View style={styles.row}>
          {[0, 1, 2, 3].map((i) => (
            <View key={i} style={styles.quick}>
              <Skeleton width={44} height={44} rounded={radius.md} />
              <Skeleton width="80%" height={10} />
            </View>
          ))}
        </View>
        <Skeleton width="40%" height={18} />
        <ListingRowSkeleton />
        <ListingRowSkeleton />
      </View>
    </View>
  );
}

export function DealerAnalyticsSkeleton() {
  return (
    <View style={{ gap: spacing.lg }} accessibilityLabel="Loading analytics">
      <View style={styles.panel}>
        <Skeleton width="45%" height={12} />
        <Skeleton width="60%" height={28} style={{ marginTop: spacing.sm }} />
      </View>
      <FilterChipsSkeleton />
      <StatTilesSkeleton count={4} />
      <ChartBlockSkeleton />
      <ChartBlockSkeleton />
    </View>
  );
}

export function PropertyDetailSkeleton() {
  return (
    <View style={{ flex: 1, backgroundColor: colors.surface }} accessibilityLabel="Loading listing">
      <Skeleton height={320} rounded={0} />
      <View style={{ padding: spacing.xl, gap: spacing.md }}>
        <Skeleton width={120} height={22} />
        <Skeleton width="70%" height={30} />
        <Skeleton width="90%" height={20} />
        <View style={styles.row}>
          <Skeleton height={64} rounded={radius.md} style={{ flex: 1 }} />
          <Skeleton height={64} rounded={radius.md} style={{ flex: 1 }} />
          <Skeleton height={64} rounded={radius.md} style={{ flex: 1 }} />
        </View>
        <Skeleton height={140} />
        <Skeleton height={72} />
      </View>
    </View>
  );
}

export function BrokerProfileSkeleton() {
  return (
    <View accessibilityLabel="Loading dealer">
      <ProfileHeroSkeleton />
      <View style={{ paddingHorizontal: spacing.xl, gap: spacing.md }}>
        <StatTilesSkeleton count={4} />
        <Skeleton height={80} rounded={radius.lg} />
        <PropertyCardSkeleton />
      </View>
    </View>
  );
}

export function BillingSkeleton() {
  return (
    <View style={{ gap: spacing.xl }} accessibilityLabel="Loading plans">
      <View style={styles.panel}>
        <Skeleton width="50%" height={20} />
        <Skeleton width="40%" height={14} style={{ marginTop: spacing.sm }} />
      </View>
      <PlanCardSkeleton />
      <PlanCardSkeleton />
    </View>
  );
}

const styles = StyleSheet.create({
  photoCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    borderCurve: "continuous",
    borderWidth: 1,
    borderColor: colors.border,
    overflow: "hidden",
  },
  specs: {
    flexDirection: "row",
    justifyContent: "space-around",
    paddingVertical: 14,
    paddingHorizontal: spacing.md,
  },
  identityOnPhoto: {
    position: "absolute",
    left: spacing.md,
    right: spacing.md,
    bottom: spacing.md,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  stats: { flexDirection: "row", paddingVertical: 14 },
  stat: { flex: 1, alignItems: "center", gap: 6 },
  listCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderCurve: "continuous",
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    gap: spacing.md,
  },
  row: { flexDirection: "row", gap: spacing.md, alignItems: "center" },
  tileGrid: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
  tile: {
    width: "48%",
    flexGrow: 1,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    gap: spacing.sm,
  },
  panel: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
  },
  chipRow: { flexDirection: "row", gap: spacing.sm },
  mini: {
    flex: 1,
    borderRadius: radius.md,
    padding: spacing.sm,
    gap: 6,
    alignItems: "center",
  },
  quick: { flex: 1, alignItems: "center", gap: 8 },
});
