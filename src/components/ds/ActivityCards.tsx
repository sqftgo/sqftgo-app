import { Image } from "expo-image";
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { Calendar, ChevronRight, Clock, Home, type IconComponent } from "@/components/ui/icons";
import { colors, radius, spacing, type } from "@/theme/tokens";

import { StatusBadge, type BadgeTone } from "./StatusBadge";

/* Figma 07 · Cards — Card/Visit v2, Card/Booking v2, Card/Inquiry v2. */

export interface CardAction {
  label: string;
  onPress: () => void;
  icon?: IconComponent;
  /** primary = terracotta, default = ink, muted = grey (cancel). */
  tone?: "primary" | "default" | "muted";
  disabled?: boolean;
}

/** Equal-width action strip with hairline dividers, used at the foot of v2 cards. */
export function CardActions({ actions }: { actions: CardAction[] }) {
  if (actions.length === 0) return null;
  return (
    <View style={styles.actions}>
      {actions.map((a, i) => {
        const color = a.tone === "primary" ? colors.accent : a.tone === "muted" ? colors.inkMuted : colors.ink;
        const Icon = a.icon;
        return (
          <Pressable
            key={a.label}
            onPress={a.onPress}
            disabled={a.disabled}
            accessibilityRole="button"
            accessibilityLabel={a.label}
            style={({ pressed }) => [
              styles.actionBtn,
              i > 0 && styles.actionDivider,
              pressed && { backgroundColor: colors.surfaceSubtle },
              a.disabled && { opacity: 0.5 },
            ]}
          >
            {Icon ? <Icon size={16} color={color} /> : null}
            <Text style={[styles.actionLabel, { color }]} numberOfLines={1}>
              {a.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

function Thumb({ uri, size, r }: { uri?: string | null; size: number; r: number }) {
  return (
    <View style={[styles.thumb, { width: size, height: size, borderRadius: r }]}>
      {uri ? (
        <Image source={{ uri }} style={StyleSheet.absoluteFill} contentFit="cover" />
      ) : (
        <Home size={Math.round(size * 0.45)} color={colors.inkMuted} />
      )}
    </View>
  );
}

/** Card/Visit v2 — navy date block, status badge, property and Call / Reschedule / Cancel. */
export function VisitCard({
  month,
  day,
  weekday,
  time,
  status,
  statusTone,
  title,
  place,
  image,
  onPress,
  actions = [],
}: {
  month: string;
  day: string;
  weekday: string;
  time: string;
  status: string;
  statusTone?: BadgeTone;
  title: string;
  place?: string | null;
  image?: string | null;
  onPress?: () => void;
  actions?: CardAction[];
}) {
  return (
    <View style={styles.card}>
      <Pressable
        onPress={onPress}
        disabled={!onPress}
        accessibilityRole={onPress ? "button" : undefined}
        accessibilityLabel={`${title}, ${weekday} ${day} ${month} at ${time}, ${status}`}
        style={styles.visitMain}
      >
        <View style={styles.dateBlock}>
          <Text style={styles.dateMonth}>{month}</Text>
          <Text style={styles.dateDay}>{day}</Text>
          <Text style={styles.dateWeekday}>{weekday}</Text>
          <View style={styles.timeChip}>
            <Text style={styles.timeText} numberOfLines={1}>
              {time}
            </Text>
          </View>
        </View>
        <View style={styles.visitInfo}>
          <StatusBadge label={status} tone={statusTone} />
          <Text style={styles.visitTitle} numberOfLines={2}>
            {title}
          </Text>
          <View style={styles.row8}>
            <Thumb uri={image} size={32} r={radius.xxs} />
            {place ? (
              <Text style={styles.meta} numberOfLines={1}>
                {place}
              </Text>
            ) : null}
          </View>
        </View>
      </Pressable>
      <CardActions actions={actions} />
    </View>
  );
}

const STRIP: Record<BadgeTone, { bg: string; fg: string }> = {
  neutral: { bg: colors.surfaceSubtle, fg: colors.inkSecondary },
  light: { bg: colors.surfaceSubtle, fg: colors.ink },
  info: { bg: colors.primarySoft, fg: colors.primary },
  success: { bg: colors.successSoft, fg: colors.success },
  warning: { bg: colors.warningSoft, fg: colors.warning },
  danger: { bg: colors.dangerSoft, fg: colors.danger },
  accent: { bg: colors.accentSoft, fg: colors.accent },
  brand: { bg: colors.accentSoft, fg: colors.accent },
};

/** Card/Booking v2 — tinted status strip, title, quoted message, partner panel, actions. */
export function BookingCard({
  status,
  statusTone = "warning",
  when,
  title,
  message,
  partnerName,
  partnerMeta,
  partnerIcon: PartnerIcon,
  onPartnerPress,
  children,
  actions = [],
}: {
  status: string;
  statusTone?: BadgeTone;
  when?: string | null;
  title: string;
  message?: string | null;
  partnerName?: string | null;
  partnerMeta?: string | null;
  partnerIcon?: IconComponent;
  onPartnerPress?: () => void;
  /** Extra rows between the partner panel and actions (e.g. a proposed time). */
  children?: React.ReactNode;
  actions?: CardAction[];
}) {
  const strip = STRIP[statusTone];
  return (
    <View style={styles.card}>
      <View style={[styles.strip, { backgroundColor: strip.bg }]}>
        <Text style={[styles.stripStatus, { color: strip.fg }]} numberOfLines={1}>
          {status}
        </Text>
        {when ? (
          <View style={styles.row6}>
            <Clock size={14} color={strip.fg} />
            <Text style={[styles.stripWhen, { color: strip.fg }]} numberOfLines={1}>
              {when}
            </Text>
          </View>
        ) : null}
      </View>
      <View style={styles.bookingBody}>
        <Text style={styles.bookingTitle} numberOfLines={2}>
          {title}
        </Text>
        {message ? (
          <View style={styles.quoteRow}>
            <View style={styles.quoteAccent} />
            <Text style={styles.quoteText} numberOfLines={3}>
              {message}
            </Text>
          </View>
        ) : null}
        {partnerName ? (
          <View style={styles.partner}>
            {PartnerIcon ? (
              <View style={styles.partnerIcon}>
                <PartnerIcon size={22} color={colors.ink} />
              </View>
            ) : null}
            <View style={{ flex: 1, gap: 1, minWidth: 0 }}>
              <Text style={styles.partnerName} numberOfLines={1}>
                {partnerName}
              </Text>
              {partnerMeta ? (
                <Text style={styles.meta} numberOfLines={1}>
                  {partnerMeta}
                </Text>
              ) : null}
              {onPartnerPress ? (
                <Pressable onPress={onPartnerPress} accessibilityRole="link" hitSlop={8} style={styles.partnerLink}>
                  <Text style={styles.partnerLinkText}>View partner</Text>
                  <ChevronRight size={14} color={colors.accent} />
                </Pressable>
              ) : null}
            </View>
          </View>
        ) : null}
        {children}
      </View>
      <CardActions actions={actions} />
    </View>
  );
}

/** Card/Inquiry v2 — date, chat-bubble message, property row with chevron. */
export function InquiryCard({
  date,
  message,
  title,
  place,
  image,
  onPress,
}: {
  date: string;
  message: string;
  title: string;
  place?: string | null;
  image?: string | null;
  onPress?: () => void;
}) {
  return (
    <View style={styles.card}>
      <View style={styles.inquiryBody}>
        <View style={styles.row6}>
          <Calendar size={14} color={colors.inkMuted} />
          <Text style={styles.inquiryDate}>{date}</Text>
        </View>
        <View style={styles.bubble}>
          <Text style={styles.bubbleText} numberOfLines={5}>
            {message}
          </Text>
        </View>
      </View>
      <Pressable
        onPress={onPress}
        disabled={!onPress}
        accessibilityRole={onPress ? "button" : undefined}
        accessibilityLabel={`Open ${title}`}
        style={({ pressed }) => [styles.inquiryProperty, pressed && { backgroundColor: colors.surfaceSubtle }]}
      >
        <Thumb uri={image} size={48} r={radius.md} />
        <View style={{ flex: 1, gap: 2, minWidth: 0 }}>
          <Text style={styles.inquiryTitle} numberOfLines={1}>
            {title}
          </Text>
          {place ? (
            <Text style={styles.meta} numberOfLines={1}>
              {place}
            </Text>
          ) : null}
        </View>
        {onPress ? <ChevronRight size={18} color={colors.inkMuted} /> : null}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    borderCurve: "continuous",
    borderWidth: 1,
    borderColor: colors.border,
    overflow: "hidden",
  },
  meta: { ...type.caption, color: colors.inkMuted, flexShrink: 1 },
  row6: { flexDirection: "row", alignItems: "center", gap: 6 },
  row8: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  thumb: {
    backgroundColor: colors.surfaceSubtle,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    borderCurve: "continuous",
  },

  actions: { flexDirection: "row", borderTopWidth: 1, borderTopColor: colors.border },
  actionBtn: {
    flex: 1,
    height: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  actionDivider: { borderLeftWidth: 1, borderLeftColor: colors.border },
  actionLabel: { ...type.labelM },

  visitMain: { flexDirection: "row", gap: 14, padding: spacing.md },
  dateBlock: {
    width: 84,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: spacing.md,
    borderRadius: 14,
    borderCurve: "continuous",
    backgroundColor: colors.primary,
  },
  dateMonth: { ...type.micro, color: colors.onPrimary },
  dateDay: { ...type.hero, color: colors.onPrimary },
  dateWeekday: { ...type.caption, color: colors.onPrimary },
  timeChip: {
    marginTop: spacing.xs,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
    maxWidth: "100%",
  },
  timeText: { ...type.micro, color: colors.primary },
  visitInfo: { flex: 1, gap: spacing.sm, paddingVertical: 2, minWidth: 0 },
  visitTitle: { ...type.emphasis, color: colors.ink },

  strip: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingVertical: 10,
  },
  stripStatus: { ...type.labelM },
  stripWhen: { ...type.labelS },
  bookingBody: { gap: 14, padding: spacing.lg },
  bookingTitle: { ...type.headingL, color: colors.ink },
  quoteRow: { flexDirection: "row", gap: 10 },
  quoteAccent: { width: 3, borderRadius: 2, backgroundColor: colors.accent },
  quoteText: { ...type.label, color: colors.inkSecondary, flex: 1 },
  partner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 10,
    borderRadius: 14,
    borderCurve: "continuous",
    backgroundColor: colors.surfaceSubtle,
  },
  partnerIcon: {
    width: 40,
    height: 40,
    borderRadius: radius.sm,
    backgroundColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  partnerName: { ...type.labelStrong, color: colors.ink },
  partnerLink: { flexDirection: "row", alignItems: "center", gap: 2, paddingTop: spacing.xs, alignSelf: "flex-start" },
  partnerLinkText: { ...type.labelS, color: colors.accent },

  inquiryBody: { gap: spacing.md, padding: spacing.lg },
  inquiryDate: { ...type.micro, color: colors.inkMuted },
  bubble: {
    padding: 14,
    backgroundColor: colors.primarySoft,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    borderBottomRightRadius: radius.lg,
    borderBottomLeftRadius: 4,
  },
  bubbleText: { ...type.body, color: colors.ink },
  inquiryProperty: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    padding: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  inquiryTitle: { ...type.labelStrong, color: colors.ink },
});
