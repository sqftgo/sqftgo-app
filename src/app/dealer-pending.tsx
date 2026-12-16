import { useRouter, type Href } from "expo-router";
import React, { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { Button, HeroProgress, Screen, toast } from "@/components/ds";
import { CheckCircle2, ChevronRight, Clock, ShieldCheck } from "@/components/ui/icons";
import { useApp } from "@/context/AppContext";
import { colors, radius, spacing, type } from "@/theme/tokens";

export default function DealerPendingScreen() {
  const router = useRouter();
  const {
    dealerAccess,
    userRole,
    simulateDealerApproval,
    canAccessDealerDashboard,
    isApiMode,
    refreshSessionFromApi,
  } = useApp();
  const [checking, setChecking] = useState(false);

  if (canAccessDealerDashboard) {
    return (
      <Screen title="Dealer access" fallbackHref={"/" as Href}>
        <View style={[styles.hero, { backgroundColor: colors.successSoft }]}>
          <CheckCircle2 size={28} color={colors.success} />
          <Text style={styles.title}>You&apos;re approved</Text>
          <Text style={styles.body}>Your dealer tools are ready. Manage listings, leads and visits from the dashboard.</Text>
        </View>
        <Button label="Go to dashboard" onPress={() => router.replace("/(dealer)" as Href)} fullWidth />
      </Screen>
    );
  }

  const cardDone = dealerAccess === "pending" || dealerAccess === "approved";

  const checkStatus = async () => {
    setChecking(true);
    await refreshSessionFromApi();
    setChecking(false);
    toast("Status updated");
  };

  const approved = userRole === "broker";
  const steps = [
    {
      icon: CheckCircle2,
      tint: cardDone ? colors.success : colors.inkMuted,
      bg: cardDone ? colors.successSoft : colors.surfaceSubtle,
      title: "Business details",
      subtitle: cardDone ? "Submitted" : "Not submitted yet",
      onPress: cardDone ? undefined : () => router.push("/dealer-register" as Href),
    },
    {
      icon: ShieldCheck,
      tint: colors.primary,
      bg: colors.primaryTint,
      title: "Identity documents (KYC)",
      subtitle: "Optional, but speeds up review",
      onPress: () => router.push("/dealer-kyc" as Href),
    },
    {
      icon: Clock,
      tint: approved ? colors.success : colors.warning,
      bg: approved ? colors.successSoft : colors.warningSoft,
      title: "Team approval",
      subtitle: approved ? "Approved" : "Waiting for the SqftGo team",
      onPress: undefined as undefined | (() => void),
    },
  ];
  const doneCount = (cardDone ? 1 : 0) + (approved ? 1 : 0);

  return (
    <Screen
      title="Dealer access"
      variant="navy"
      fallbackHref={"/" as Href}
      hero={
        <View style={styles.heroBody}>
          <View style={styles.clock}>
            <Clock size={26} color={colors.onPrimaryHighlight} />
          </View>
          <Text style={styles.heroTitle}>Your application is in review</Text>
          <Text style={styles.heroText}>
            Browse, save homes and contact sellers while the SqftGo team checks your details.
          </Text>
          <View style={{ alignSelf: "stretch" }}>
            <HeroProgress done={doneCount} total={3} hint={`${doneCount} of 3 steps done`} centered />
          </View>
        </View>
      }
    >
      <Text style={styles.sectionLabel}>YOUR PROGRESS</Text>
      <View style={styles.timeline}>
        {steps.map((step, i) => (
          <Pressable
            key={step.title}
            onPress={step.onPress}
            disabled={!step.onPress}
            accessibilityRole={step.onPress ? "button" : undefined}
            style={({ pressed }) => [styles.step, pressed && { opacity: 0.85 }]}
          >
            <View style={styles.rail}>
              <View style={[styles.stepIcon, { backgroundColor: step.bg }]}>
                <step.icon size={18} color={step.tint} />
              </View>
              {i < steps.length - 1 ? <View style={styles.line} /> : null}
            </View>
            <View style={styles.stepCopy}>
              <Text style={styles.stepTitle}>{step.title}</Text>
              <Text style={styles.stepSubtitle}>{step.subtitle}</Text>
            </View>
            {step.onPress ? <ChevronRight size={20} color={colors.inkMuted} /> : null}
          </Pressable>
        ))}
      </View>

      <View style={{ gap: spacing.sm }}>
        <Button label="Continue browsing" size="lg" onPress={() => router.replace("/(tabs)" as Href)} fullWidth />
        {isApiMode && dealerAccess === "pending" ? (
          <Button label="Check status" variant="secondary" onPress={() => void checkStatus()} loading={checking} fullWidth />
        ) : null}
        {!isApiMode && dealerAccess === "pending" ? (
          <Button
            label="Approve this device (offline preview)"
            variant="tertiary"
            size="sm"
            onPress={() => {
              simulateDealerApproval();
              router.replace("/(dealer)" as Href);
            }}
          />
        ) : null}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: {
    backgroundColor: colors.warningSoft,
    borderRadius: radius.lg,
    borderCurve: "continuous",
    padding: spacing.xl,
    gap: spacing.sm,
  },
  title: { ...type.heading, color: colors.ink },
  body: { ...type.body, color: colors.inkSecondary },
  heroBody: { alignItems: "center", gap: spacing.md },
  clock: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "rgba(255,255,255,0.12)",
    alignItems: "center",
    justifyContent: "center",
  },
  heroTitle: { fontSize: 22, lineHeight: 28, fontWeight: "700", color: colors.onPrimary, textAlign: "center" },
  heroText: { ...type.caption, color: colors.onPrimarySubtle, textAlign: "center" },
  sectionLabel: { ...type.micro, color: colors.inkMuted, letterSpacing: 0.4, marginBottom: -spacing.sm },
  timeline: {
    padding: spacing.lg,
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    borderCurve: "continuous",
    borderWidth: 1,
    borderColor: colors.border,
  },
  step: { flexDirection: "row", alignItems: "flex-start", gap: spacing.md },
  rail: { alignItems: "center", alignSelf: "stretch" },
  stepIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  line: { flex: 1, width: 2, minHeight: 14, backgroundColor: colors.border, marginVertical: 2 },
  stepCopy: { flex: 1, gap: 2, paddingBottom: spacing.md, paddingTop: 4 },
  stepTitle: { ...type.labelStrong, color: colors.ink },
  stepSubtitle: { ...type.caption, color: colors.inkMuted },
});
