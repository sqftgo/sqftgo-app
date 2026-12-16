import { Redirect, useRouter, type Href } from "expo-router";
import React from "react";
import { StyleSheet, Text, View } from "react-native";

import { AppHeader } from "@/components/ds/AppHeader";
import { Button } from "@/components/ds/Button";
import { useBack } from "@/components/ds/Screen";
import { PageSearch } from "@/components/ui/icons";
import { useApp } from "@/context/AppContext";
import { colors, spacing, type } from "@/theme/tokens";

/** Figma "Not found". */
export default function NotFoundScreen() {
  const router = useRouter();
  const { isLoggedIn, userRole } = useApp();
  const home = userRole === "broker" ? ("/(dealer)" as Href) : ("/(tabs)" as Href);
  const back = useBack(home);

  // Guests stuck here after logout should never stay on not-found.
  if (!isLoggedIn) {
    return <Redirect href={{ pathname: "/auth", params: { mode: "sign-in" } } as unknown as Href} />;
  }

  return (
    <View style={styles.root}>
      <AppHeader title="Not found" onBack={back} />
      <View style={styles.content}>
        <View style={styles.illustration}>
          <PageSearch size={48} color={colors.primary} />
        </View>
        <Text style={styles.title} accessibilityRole="header">
          This page doesn&apos;t exist
        </Text>
        <Text style={styles.message}>The link may be broken or the listing may have been removed.</Text>
        <Button label="Go to home" size="lg" onPress={() => router.replace(home)} style={styles.cta} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  content: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.lg,
    paddingHorizontal: 40,
    paddingBottom: 96,
  },
  illustration: {
    width: 112,
    height: 112,
    borderRadius: 42,
    borderCurve: "continuous",
    backgroundColor: colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
  },
  title: { ...type.title, color: colors.ink, textAlign: "center" },
  message: { ...type.body, color: colors.inkMuted, textAlign: "center" },
  cta: { width: 200 },
});
