import React from "react";
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from "react-native";

import { Button } from "@/components/ds/Button";
import type { IconComponent } from "@/components/ui/icons";
import { colors, radius, spacing, type } from "@/theme/tokens";

/** Figma header stats — translucent tiles inside the navy header (Settings, My inquiries…). */
export function HeroStats({
  items,
}: {
  items: { label: string; value: string | number; onPress?: () => void }[];
}) {
  return (
    <View style={styles.stats}>
      {items.map((s) => (
        <Pressable
          key={s.label}
          onPress={s.onPress}
          disabled={!s.onPress}
          accessibilityRole={s.onPress ? "button" : undefined}
          accessibilityLabel={`${s.value} ${s.label}`}
          style={({ pressed }) => [styles.stat, pressed && { opacity: 0.85 }]}
        >
          <Text style={styles.statValue}>{s.value}</Text>
          <Text style={styles.statLabel} numberOfLines={1}>
            {s.label}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

/** Figma header progress — label, segmented bar (gold = done) and a hint. */
export function HeroProgress({
  label,
  done,
  total,
  hint,
  centered,
}: {
  label?: string;
  done: number;
  total: number;
  hint?: string;
  centered?: boolean;
}) {
  return (
    <View style={{ gap: spacing.sm }}>
      {label ? <Text style={[styles.progressLabel, centered && styles.center]}>{label}</Text> : null}
      <View style={styles.segments}>
        {Array.from({ length: total }, (_, i) => (
          <View key={i} style={[styles.segment, i < done && styles.segmentDone]} />
        ))}
      </View>
      {hint ? <Text style={[styles.hint, centered && styles.center, centered && styles.hintGold]}>{hint}</Text> : null}
    </View>
  );
}

/** Figma header feature list — gold-outlined icon tile + white label. */
export function HeroFeature({ icon: Icon, label }: { icon: IconComponent; label: string }) {
  return (
    <View style={styles.feature}>
      <View style={styles.featureIcon}>
        <Icon size={18} color={colors.onPrimaryHighlight} />
      </View>
      <Text style={styles.featureText}>{label}</Text>
    </View>
  );
}

export function HeroNote({ children }: { children: React.ReactNode }) {
  return <Text style={styles.hint}>{children}</Text>;
}

/** Figma form card — white, bordered, 20 radius, optional section title. */
export function FormCard({
  title,
  children,
  style,
}: {
  title?: string;
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View style={[styles.card, style]}>
      {title ? <Text style={styles.cardTitle}>{title}</Text> : null}
      {children}
    </View>
  );
}

/** Figma grey info banner above forms. */
export function InfoBanner({ title, children }: { title?: string; children: React.ReactNode }) {
  return (
    <View style={styles.banner}>
      {title ? <Text style={styles.bannerTitle}>{title}</Text> : null}
      {typeof children === "string" ? <Text style={styles.bannerText}>{children}</Text> : children}
    </View>
  );
}

/** Figma prompt card — accent icon circle, title, body and an action (Explore homes, List a property…). */
export function CtaCard({
  icon: Icon,
  title,
  message,
  actionLabel,
  onAction,
  tone = "primary",
  style,
}: {
  icon: IconComponent;
  title: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
  /** "primary" = full-width accent button; "tinted" = compact accentSoft button. */
  tone?: "primary" | "tinted";
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View style={[styles.cta, style]}>
      <View style={styles.ctaIcon}>
        <Icon size={26} color={colors.accent} />
      </View>
      <Text style={styles.ctaTitle}>{title}</Text>
      <Text style={styles.ctaBody}>{message}</Text>
      {actionLabel && onAction ? (
        <Button
          label={actionLabel}
          variant={tone === "tinted" ? "tinted" : "primary"}
          onPress={onAction}
          style={tone === "tinted" ? styles.ctaTinted : styles.ctaFull}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  cta: {
    alignItems: "center",
    gap: spacing.sm,
    padding: spacing.lg,
    paddingTop: spacing.xxl,
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    borderCurve: "continuous",
    borderWidth: 1,
    borderColor: colors.border,
  },
  ctaIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.accentSoft,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.xs,
  },
  ctaTitle: { ...type.heading, color: colors.ink, textAlign: "center" },
  ctaBody: { ...type.caption, color: colors.inkMuted, textAlign: "center" },
  ctaFull: { alignSelf: "stretch", marginTop: spacing.sm },
  ctaTinted: { marginTop: spacing.sm, paddingHorizontal: spacing.xxl },
  stats: { flexDirection: "row", gap: spacing.sm },
  stat: {
    flex: 1,
    gap: 2,
    padding: spacing.md,
    borderRadius: 14,
    borderCurve: "continuous",
    backgroundColor: "rgba(255,255,255,0.12)",
  },
  statValue: { fontSize: 22, fontWeight: "700", color: colors.onPrimary },
  statLabel: { fontSize: 12, color: colors.onPrimarySubtle },
  progressLabel: { ...type.labelM, color: colors.onPrimary },
  segments: { flexDirection: "row", gap: 6 },
  segment: { flex: 1, height: 4, borderRadius: 2, backgroundColor: "rgba(255,255,255,0.22)" },
  segmentDone: { backgroundColor: colors.onPrimaryHighlight },
  hint: { fontSize: 12, lineHeight: 16, color: colors.onPrimarySubtle },
  hintGold: { color: colors.onPrimaryHighlight, fontWeight: "600" },
  center: { textAlign: "center" },
  feature: { flexDirection: "row", alignItems: "center", gap: spacing.md },
  featureIcon: {
    width: 32,
    height: 32,
    borderRadius: radius.sm,
    backgroundColor: "rgba(255,255,255,0.12)",
    alignItems: "center",
    justifyContent: "center",
  },
  featureText: { ...type.label, color: colors.onPrimary },
  card: {
    gap: spacing.lg,
    padding: spacing.lg,
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    borderCurve: "continuous",
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardTitle: { ...type.headingL, color: colors.ink },
  banner: {
    gap: 4,
    padding: spacing.lg,
    borderRadius: radius.lg,
    borderCurve: "continuous",
    backgroundColor: colors.surfaceSubtle,
  },
  bannerTitle: { ...type.labelStrong, color: colors.primary },
  bannerText: { ...type.caption, color: colors.inkSecondary },
});
