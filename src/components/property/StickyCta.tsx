import React from "react";
import { StyleSheet, Text, View } from "react-native";

import { BottomActionBar } from "@/components/ds/Blocks";
import { Button } from "@/components/ds/Button";
import { MessageSquare } from "@/components/ui/icons";
import { colors, shadow, type } from "@/theme/tokens";

interface StickyCtaProps {
  price: string;
  period?: string;
  primaryLabel: string;
  onPrimary: () => void;
  /** Optional secondary action (Inquire). */
  onSecondary?: () => void;
  secondaryLabel?: string;
}

/** Property detail footer — Figma Block/Bottom action bar with a price summary. */
export function StickyCta({ price, period, primaryLabel, onPrimary, onSecondary, secondaryLabel }: StickyCtaProps) {
  return (
    <BottomActionBar style={styles.bar}>
      <View style={styles.price}>
        <Text style={styles.priceText} numberOfLines={1}>
          {price}
        </Text>
        <Text style={styles.period}>{period ?? "Total price"}</Text>
      </View>
      {onSecondary ? (
        <Button
          label={secondaryLabel ?? "Inquire"}
          variant="secondary"
          icon={MessageSquare}
          onPress={onSecondary}
        />
      ) : null}
      <Button label={primaryLabel} onPress={onPrimary} />
    </BottomActionBar>
  );
}

const styles = StyleSheet.create({
  bar: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: "center",
    gap: 12,
    boxShadow: shadow.raised,
  },
  price: { flex: 1, minWidth: 0 },
  priceText: { ...type.headingL, color: colors.ink, fontVariant: ["tabular-nums"] },
  period: { ...type.caption, color: colors.inkMuted },
});
