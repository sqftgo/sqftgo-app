import React from "react";
import { StyleSheet, Text, View } from "react-native";

import { Button } from "@/components/ds/Button";
import { WifiOff, X } from "@/components/ui/icons";
import { colors, spacing, type } from "@/theme/tokens";

/** Figma 12 · Feedback/Error state — ringed icon, title, message, primary + optional secondary action. */
export function ErrorState({
  title = "Couldn't load this",
  message,
  onRetry,
  retryLabel = "Try again",
  secondaryLabel,
  onSecondary,
  footnote,
  offline,
}: {
  title?: string;
  message?: string;
  onRetry?: () => void;
  retryLabel?: string;
  secondaryLabel?: string;
  onSecondary?: () => void;
  /** Small print under the buttons, e.g. an error code. */
  footnote?: string;
  offline?: boolean;
}) {
  const Icon = offline ? WifiOff : X;
  return (
    <View style={styles.wrap} accessibilityRole="alert">
      <View style={styles.circle}>
        <View style={styles.ring}>
          <Icon size={34} color={colors.danger} />
        </View>
      </View>
      <Text style={styles.title}>{offline ? "You're offline" : title}</Text>
      {message ? <Text style={styles.message}>{message}</Text> : null}
      {onRetry || onSecondary ? (
        <View style={styles.buttons}>
          {onRetry ? <Button label={retryLabel} onPress={onRetry} fullWidth /> : null}
          {onSecondary && secondaryLabel ? (
            <Button label={secondaryLabel} variant="secondary" onPress={onSecondary} fullWidth />
          ) : null}
        </View>
      ) : null}
      {footnote ? <Text style={styles.footnote}>{footnote}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: "center", gap: 14, paddingVertical: spacing["4xl"], paddingHorizontal: spacing["4xl"] },
  circle: {
    width: 104,
    height: 104,
    borderRadius: 52,
    backgroundColor: colors.dangerSoft,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 6,
  },
  ring: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  title: { ...type.title, color: colors.ink, textAlign: "center" },
  message: { ...type.label, fontFamily: "Inter_400Regular", fontWeight: "400", color: colors.inkMuted, textAlign: "center", maxWidth: 300 },
  buttons: { alignSelf: "stretch", gap: 10, paddingTop: 10 },
  footnote: { ...type.caption, fontSize: 12, lineHeight: 16, color: colors.inkMuted, textAlign: "center" },
});
