import React, { useState } from "react";
import { LayoutAnimation, Pressable, StyleSheet, Text, View } from "react-native";

import { ChevronDown } from "@/components/ui/icons";
import { colors, radius, spacing, type } from "@/theme/tokens";

export interface AccordionItem {
  key: string;
  title: string;
  body: React.ReactNode;
}

/** Figma Accordion: grouped expandable rows, one open at a time; `numbered` adds the 1–n badges. */
export function Accordion({
  items,
  title,
  numbered,
}: {
  items: AccordionItem[];
  title?: string;
  numbered?: boolean;
}) {
  const [open, setOpen] = useState<string | null>(null);
  const toggle = (key: string) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setOpen((cur) => (cur === key ? null : key));
  };

  return (
    <View style={styles.section}>
      {title ? <Text style={styles.sectionTitle}>{title}</Text> : null}
      <View style={styles.card}>
        {items.map((item, i) => {
          const expanded = open === item.key;
          return (
            <View key={item.key}>
              {i > 0 ? <View style={styles.separator} /> : null}
              <Pressable
                onPress={() => toggle(item.key)}
                accessibilityRole="button"
                accessibilityState={{ expanded }}
                style={({ pressed }) => [styles.row, pressed && { backgroundColor: colors.surfaceSubtle }]}
              >
                {numbered ? (
                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>{i + 1}</Text>
                  </View>
                ) : null}
                <Text style={styles.title}>{item.title}</Text>
                <View style={expanded ? styles.chevronOpen : null}>
                  <ChevronDown size={20} color={colors.inkMuted} />
                </View>
              </Pressable>
              {expanded ? (
                <View style={styles.body}>
                  {typeof item.body === "string" ? <Text style={styles.bodyText}>{item.body}</Text> : item.body}
                </View>
              ) : null}
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: spacing.sm },
  sectionTitle: { ...type.micro, color: colors.inkMuted, textTransform: "uppercase" },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderCurve: "continuous",
    borderWidth: 1,
    borderColor: colors.border,
    overflow: "hidden",
  },
  separator: { height: 1, backgroundColor: colors.border, marginHorizontal: spacing.lg },
  row: {
    minHeight: 52,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    padding: spacing.lg,
  },
  badge: {
    width: 28,
    height: 28,
    borderRadius: radius.xxs,
    borderCurve: "continuous",
    backgroundColor: colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
  },
  badgeText: { ...type.labelS, color: colors.primary },
  title: { ...type.labelStrong, color: colors.ink, flex: 1 },
  chevronOpen: { transform: [{ rotate: "180deg" }] },
  body: { paddingHorizontal: spacing.lg, paddingBottom: spacing.lg },
  bodyText: { ...type.caption, color: colors.inkSecondary },
});
