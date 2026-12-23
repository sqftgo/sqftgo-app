import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useRef, useState } from "react";
import { KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AppHeader } from "@/components/ds/AppHeader";
import { Button } from "@/components/ds/Button";
import { KeyboardScrollProvider } from "@/components/ds/keyboard-scroll";
import { TextField } from "@/components/ds/TextField";
import { useApp } from "@/context/AppContext";
import { useEnsureInputVisible } from "@/hooks/use-ensure-input-visible";
import type { ScrollViewInstance } from "@/lib/rn-instances";
import { handleClientError, notifyInfo } from "@/lib/handle-client-error";
import { colors, radius, spacing, type } from "@/theme/tokens";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Figma "Forgot password" — email a reset link, then return to sign in. */
export default function ForgotPasswordScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ email?: string }>();
  const { forgotPassword } = useApp();

  const [email, setEmail] = useState(typeof params.email === "string" ? params.email : "");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const scrollRef = useRef<ScrollViewInstance | null>(null);
  const { ensureVisible, onScroll, scrollEventThrottle } = useEnsureInputVisible(scrollRef);

  const back = () => {
    if (router.canGoBack()) router.back();
    else router.replace({ pathname: "/auth", params: { mode: "sign-in" } });
  };

  const send = async () => {
    const target = email.trim();
    if (!EMAIL_RE.test(target)) {
      setError("Enter the email on your account.");
      return;
    }
    setBusy(true);
    try {
      const res = await forgotPassword(target);
      if (res.ok) {
        notifyInfo(
          "If an account exists for that email, you'll get a link. Open it to set a new password, then sign in.",
        );
        back();
      } else {
        handleClientError(res.message ?? "Please try again.", { title: "Couldn't send reset link" });
      }
    } catch (err) {
      handleClientError(err, { title: "Couldn't send reset link", fallback: "Please try again." });
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={styles.root}>
      <AppHeader type="back" title="Forgot password?" onBack={back} />
      <KeyboardAvoidingView behavior="padding" style={styles.flex}>
        <KeyboardScrollProvider ensureVisible={ensureVisible}>
        <ScrollView
          ref={scrollRef}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          onScroll={onScroll}
          scrollEventThrottle={scrollEventThrottle}
        >
          <View style={styles.card}>
            <Text style={styles.cardNote}>We&apos;ll send you a reset link.</Text>
            <TextField
              label="Email address"
              value={email}
              onChangeText={(v) => {
                setEmail(v);
                if (error) setError(null);
              }}
              placeholder="name@example.com"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="email"
              textContentType="emailAddress"
              error={error ?? undefined}
              editable={!busy}
              required
              returnKeyType="send"
              onSubmitEditing={() => void send()}
            />
          </View>

          <View style={styles.reminder}>
            <Text style={styles.reminderText}>Remember your password?</Text>
            <Pressable onPress={back} hitSlop={8} accessibilityRole="button">
              <Text style={styles.reminderLink}>Sign in</Text>
            </Pressable>
          </View>
        </ScrollView>
        </KeyboardScrollProvider>

        <View style={[styles.bottomBar, { paddingBottom: Math.max(insets.bottom, spacing.md) }]}>
          <Button label="Send reset link" size="lg" loading={busy} onPress={() => void send()} fullWidth />
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  flex: { flex: 1 },
  content: {
    paddingTop: spacing.lg,
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.xxl,
    gap: spacing.lg,
  },
  card: {
    padding: spacing.lg,
    gap: spacing.lg,
    borderRadius: radius.lg,
    borderCurve: "continuous",
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  cardNote: { ...type.caption, color: colors.inkMuted },
  reminder: {
    padding: 14,
    gap: 6,
    borderRadius: radius.md,
    borderCurve: "continuous",
    backgroundColor: colors.primarySoft,
  },
  reminderText: { ...type.label, color: colors.inkSecondary },
  reminderLink: { ...type.labelM, color: colors.accent },
  bottomBar: {
    paddingTop: spacing.md,
    paddingHorizontal: spacing.xl,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
});
