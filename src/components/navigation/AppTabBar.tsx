import type {
  BottomTabBarProps,
} from "expo-router/build/react-navigation/bottom-tabs/types";
import * as Haptics from "expo-haptics";
import React from "react";
import { Platform, Pressable, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import type { IconComponent } from "@/components/ui/icons";
import { colors, radius, type } from "@/theme/tokens";

export interface TabDef {
  name: string;
  label: string;
  Icon: IconComponent;
  badge?: number;
}

/** Shared bottom tab bar for buyer and dealer tab sets. */
export function AppTabBar({
  state,
  emitter,
  navigateToTab,
  tabs,
}: Pick<BottomTabBarProps, "state" | "emitter" | "navigateToTab"> & { tabs: TabDef[] }) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const activeName = state.routes[state.index]?.name;
  const tabWidth = (width - 16) / Math.max(tabs.length, 1);

  const onPress = (routeKey: string | undefined, focused: boolean) => {
    if (Platform.OS === "ios") Haptics.selectionAsync().catch(() => {});
    if (!routeKey) return;
    const event = emitter.emit({ type: "tabPress", target: routeKey, canPreventDefault: true });
    if (!focused && !event.defaultPrevented) {
      navigateToTab(routeKey);
    }
  };

  return (
    <View style={[styles.bar, { paddingBottom: Math.max(insets.bottom, 12) }]} accessibilityRole="tablist">
      {tabs.map((tab) => {
        const route = state.routes.find((r: { name: string; key: string }) => r.name === tab.name);
        const active = activeName === tab.name;
        const tint = active ? colors.accent : colors.inkMuted;
        return (
          <Pressable
            key={tab.name}
            onPress={() => onPress(route?.key, active)}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            accessibilityLabel={tab.badge ? `${tab.label}, ${tab.badge} new` : tab.label}
            android_ripple={{ color: "transparent" }}
            style={[styles.tab, { width: tabWidth }]}
          >
            <View style={[styles.pill, active && styles.pillActive]} collapsable={false}>
              <tab.Icon size={20} color={tint} />
              {tab.badge && tab.badge > 0 ? (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{tab.badge > 9 ? "9+" : tab.badge}</Text>
                </View>
              ) : null}
            </View>
            <Text style={[styles.label, { color: tint }]} numberOfLines={1}>
              {tab.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  // Figma Tab bar: white, top border, 48x28 pill per item (accent tint when active), 11pt label.
  bar: {
    flexDirection: "row",
    paddingTop: 8,
    paddingHorizontal: 8,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  tab: { alignItems: "center", gap: 4, minHeight: 46 },
  pill: {
    width: 48,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  pillActive: { backgroundColor: colors.accentSoft },
  label: { ...type.captionXS },
  badge: {
    position: "absolute",
    top: -4,
    right: 2,
    minWidth: 16,
    height: 16,
    borderRadius: radius.xs,
    backgroundColor: colors.accent,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 3,
  },
  badgeText: { color: colors.onAccent, fontSize: 10, fontWeight: "700" },
});
