import { useRouter, type Href } from "expo-router";
import React, { useRef } from "react";
import {
  KeyboardAvoidingView,
  Text,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";

import { GlassBackButton } from "@/components/ds/GlassBackButton";
import type { ScrollViewInstance } from "@/lib/rn-instances";
import { KeyboardScrollProvider } from "@/components/ds/keyboard-scroll";
import { ScreenNavbar, type HeaderAction } from "@/components/ui/screen-navbar";
import { useEnsureInputVisible } from "@/hooks/use-ensure-input-visible";
import { colors, spacing } from "@/theme/tokens";

export interface ScreenProps {
  title: string;
  subtitle?: string;
  /** Hide the back button (tab roots). */
  root?: boolean;
  actions?: HeaderAction[];
  rightAction?: React.ReactNode;
  children: React.ReactNode;
  /** Pinned content under the scroll area (primary CTA). */
  footer?: React.ReactNode;
  /** Render children without a ScrollView (lists that virtualize themselves). */
  scroll?: boolean;
  refreshing?: boolean;
  onRefresh?: () => void;
  contentStyle?: StyleProp<ViewStyle>;
  /** Where back goes when there is no history (deep links). */
  fallbackHref?: Href;
  /** "navy" = Figma account header: navy block with rounded bottom, white title. */
  variant?: "plain" | "navy";
  /** Extra content inside the navy header (stats, progress, intro). */
  hero?: React.ReactNode;
  /** Replaces the whole navy header (dealer tabs use `DealerHeader`). */
  customHeader?: React.ReactNode;
}

export function useBack(fallbackHref: Href = "/") {
  const router = useRouter();
  return () => {
    if (router.canGoBack()) router.back();
    else router.replace(fallbackHref);
  };
}

export function Screen({
  title,
  subtitle,
  root,
  actions,
  rightAction,
  children,
  footer,
  scroll = true,
  refreshing,
  onRefresh,
  contentStyle,
  fallbackHref,
  variant = "plain",
  hero,
  customHeader,
}: ScreenProps) {
  const back = useBack(fallbackHref);
  const insets = useSafeAreaInsets();
  const navy = variant === "navy";
  const scrollRef = useRef<ScrollViewInstance | null>(null);
  const { ensureVisible, onScroll, scrollEventThrottle } = useEnsureInputVisible(scrollRef);

  // Figma account header: navy block, back + white titles, optional hero, 28 bottom radius.
  const navyHeader = customHeader ?? (
    <View style={[styles.navy, { paddingTop: insets.top + spacing.sm }]}>
      <View style={styles.navyNav}>
        {root ? null : <GlassBackButton onPress={back} tone="onNavy" />}
        <View style={styles.flex}>
          <Text style={styles.navyTitle} numberOfLines={1} accessibilityRole="header">
            {title}
          </Text>
          {subtitle ? (
            <Text style={styles.navySubtitle} numberOfLines={1}>
              {subtitle}
            </Text>
          ) : null}
        </View>
        {rightAction}
      </View>
      {hero}
    </View>
  );

  // Figma App header: white bar under the status bar with a bottom border.
  const header = navy ? (scroll ? null : navyHeader) : (
    <View style={[styles.header, { paddingTop: insets.top }]}>
      <ScreenNavbar
        title={title}
        subtitle={subtitle}
        onBack={root ? undefined : back}
        actions={actions}
        rightAction={rightAction}
      />
    </View>
  );

  return (
    <View style={styles.root}>
      {/* Edge-to-edge Android no longer resizes for IME — padding on both platforms. */}
      <KeyboardAvoidingView behavior="padding" style={styles.flex}>
        {header}
        {scroll ? (
          <KeyboardScrollProvider ensureVisible={ensureVisible}>
            <ScrollView
              ref={scrollRef}
              style={styles.flex}
              contentContainerStyle={navy ? undefined : [styles.content, contentStyle]}
              keyboardShouldPersistTaps="handled"
              keyboardDismissMode="on-drag"
              showsVerticalScrollIndicator={false}
              onScroll={onScroll}
              scrollEventThrottle={scrollEventThrottle}
              refreshControl={
                onRefresh ? (
                  <RefreshControl refreshing={Boolean(refreshing)} onRefresh={onRefresh} tintColor={colors.accent} />
                ) : undefined
              }
            >
              {navy ? (
                <>
                  {navyHeader}
                  <View style={[styles.content, styles.navyContent, contentStyle]}>{children}</View>
                </>
              ) : (
                children
              )}
            </ScrollView>
          </KeyboardScrollProvider>
        ) : (
          <View style={[styles.flex, contentStyle]}>{children}</View>
        )}
        {footer ? (
          <SafeAreaView edges={["bottom"]} style={styles.footer}>
            {footer}
          </SafeAreaView>
        ) : null}
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  flex: { flex: 1 },
  header: {
    paddingHorizontal: spacing.xl,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  content: { paddingHorizontal: spacing.xl, paddingTop: spacing.lg, paddingBottom: spacing["4xl"], gap: spacing.xxl },
  navy: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.xxl,
    gap: spacing.lg,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    borderCurve: "continuous",
  },
  navyNav: { flexDirection: "row", alignItems: "center", gap: spacing.md, minHeight: 44 },
  navyTitle: { fontSize: 20, lineHeight: 26, fontWeight: "700", color: colors.onPrimary },
  navySubtitle: { fontSize: 13, lineHeight: 18, color: colors.onPrimarySubtle },
  navyContent: { gap: spacing.lg, paddingBottom: spacing.xxl },
  footer: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
    paddingBottom: spacing.md,
    backgroundColor: colors.surface,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
});
