import { useRouter, type Href } from "expo-router";
import { handleClientError, notifyInfo } from "@/lib/handle-client-error";
import React, { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { EmptyState, FormCard, InfoBanner } from "@/components/ds";
import { Button } from "@/components/ds/Button";
import { Screen, useBack } from "@/components/ds/Screen";
import { TextField } from "@/components/ds/TextField";
import { toast } from "@/components/ds/Toast";
import { CheckCircle, Lock } from "@/components/ui/icons";
import { useApp } from "@/context/AppContext";
import { colors, spacing, type } from "@/theme/tokens";

const MIN_PASSWORD_LENGTH = 8;

export default function ChangePasswordScreen() {
  const router = useRouter();
  const back = useBack("/settings" as Href);
  const { updatePassword, forgotPassword, userEmail, isLoggedIn } = useApp();
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState<{ current?: string; next?: string; confirm?: string }>({});
  const [saving, setSaving] = useState(false);

  if (!isLoggedIn) {
    return (
      <Screen title="Change password" fallbackHref={"/settings" as Href}>
        <EmptyState
          icon={Lock}
          title="Sign in required"
          message="Sign in to change your account password."
          actionLabel="Sign in"
          onAction={() =>
            router.push({ pathname: "/auth", params: { mode: "sign-in" } } as unknown as Href)
          }
        />
      </Screen>
    );
  }

  const submit = async () => {
    const e: typeof errors = {};
    if (!current) e.current = "Enter your current password.";
    if (next.length < MIN_PASSWORD_LENGTH) e.next = `Use at least ${MIN_PASSWORD_LENGTH} characters.`;
    else if (next === current) e.next = "Choose a password different from your current one.";
    if (confirm !== next) e.confirm = "Passwords don't match.";
    setErrors(e);
    if (Object.keys(e).length) return;

    setSaving(true);
    const result = await updatePassword({ currentPassword: current, newPassword: next });
    setSaving(false);
    if (!result.ok) {
      const msg = result.message ?? "Please try again.";
      if (/current password/i.test(msg)) setErrors({ current: msg });
      else handleClientError(msg, { title: "Couldn't change password" });
      return;
    }
    toast("Password changed");
    back();
  };

  const sendReset = async () => {
    const res = await forgotPassword(userEmail);
    if (res.ok) {
      notifyInfo(`We sent a link to ${userEmail} to set a new password.`);
    } else {
      handleClientError(res.message ?? "Please try again.", { title: "Couldn't send reset link" });
    }
  };

  return (
    <Screen
      title="Change password"
      subtitle="Keep your account safe"
      variant="navy"
      fallbackHref={"/settings" as Href}
      hero={
        <View style={styles.lockWrap}>
          <View style={styles.lock}>
            <Lock size={24} color={colors.onPrimaryHighlight} />
          </View>
        </View>
      }
      footer={<Button label="Update password" size="lg" loading={saving} onPress={() => void submit()} fullWidth />}
    >
      <FormCard>
        <TextField
          label="Current password"
          value={current}
          onChangeText={setCurrent}
          password
          autoComplete="current-password"
          textContentType="password"
          error={errors.current}
        />
        <TextField
          label="New password"
          value={next}
          onChangeText={setNext}
          password
          autoComplete="new-password"
          textContentType="newPassword"
          hint={`At least ${MIN_PASSWORD_LENGTH} characters.`}
          error={errors.next}
        />
        <TextField
          label="Confirm new password"
          value={confirm}
          onChangeText={setConfirm}
          password
          autoComplete="new-password"
          textContentType="newPassword"
          error={errors.confirm}
          returnKeyType="go"
          onSubmitEditing={() => void submit()}
        />
      </FormCard>

      <InfoBanner>
        <Text style={styles.bannerText}>Signed up with Google, or forgot your password?</Text>
        <Pressable onPress={() => void sendReset()} hitSlop={8} accessibilityRole="button">
          <Text style={styles.link}>Email me a reset link</Text>
        </Pressable>
      </InfoBanner>

      <FormCard style={styles.tips}>
        <Text style={styles.tipsTitle}>A strong password</Text>
        {TIPS.map((t) => (
          <View key={t} style={styles.tip}>
            <CheckCircle size={18} color={colors.success} />
            <Text style={styles.tipText}>{t}</Text>
          </View>
        ))}
      </FormCard>
    </Screen>
  );
}

const TIPS = [
  `Has at least ${MIN_PASSWORD_LENGTH} characters`,
  "Is different from your other accounts",
  "Is never shared, even with a dealer",
];

const styles = StyleSheet.create({
  lockWrap: { alignItems: "center" },
  lock: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "rgba(255,255,255,0.12)",
    alignItems: "center",
    justifyContent: "center",
  },
  bannerText: { ...type.label, color: colors.inkSecondary },
  link: { ...type.labelM, color: colors.accent, marginTop: spacing.xs },
  tips: { gap: spacing.sm },
  tipsTitle: { ...type.labelStrong, color: colors.ink },
  tip: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  tipText: { ...type.caption, color: colors.inkSecondary },
});
