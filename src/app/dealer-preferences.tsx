import Constants from "expo-constants";
import { useRouter, type Href } from "expo-router";
import React from "react";
import { Linking, StyleSheet, Text } from "react-native";

import { ListRow, ListSection } from "@/components/ds/ListRow";
import { Screen } from "@/components/ds/Screen";
import { Toggle } from "@/components/ds/Toggle";
import { appAlert } from "@/components/ui/app-alert";
import {
  Bell,
  Calendar,
  FileText,
  HelpCircle,
  Lock,
  LogOut,
  MessageSquare,
  Shield,
  Trash2,
  User,
} from "@/components/ui/icons";
import { useApp } from "@/context/AppContext";
import { handleClientError, notifyInfo } from "@/lib/handle-client-error";
import { colors, spacing, type } from "@/theme/tokens";

/** Figma "Dealer · Settings" — account, notifications, support and sign-out for dealers. */
export default function DealerPreferencesScreen() {
  const router = useRouter();
  const { notifPrefs, setNotifPrefs, signOut, platformSettings, userEmail, forgotPassword } = useApp();
  const go = (href: string) => router.push(href as Href);

  const toggle = (key: keyof typeof notifPrefs, label: string) => (
    <Toggle value={notifPrefs[key]} onChange={(v) => setNotifPrefs({ [key]: v })} accessibilityLabel={label} />
  );

  const sendReset = async () => {
    const res = await forgotPassword(userEmail);
    if (res.ok) notifyInfo(`We sent a link to ${userEmail} to set a new password.`);
    else handleClientError(res.message ?? "Please try again.", { title: "Couldn't send reset link" });
  };

  const confirmSignOut = () =>
    appAlert("Sign out?", "You can keep browsing as a guest.", [
      { text: "Cancel", style: "cancel" },
      { text: "Sign out", style: "destructive", onPress: signOut },
    ]);

  const requestDeactivation = () =>
    appAlert(
      "Deactivate account",
      `Deactivation is handled by our support team. We'll open an email to ${platformSettings.supportEmail} from ${userEmail}.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Email support",
          onPress: () =>
            void Linking.openURL(
              `mailto:${platformSettings.supportEmail}?subject=${encodeURIComponent("Dealer account deactivation")}&body=${encodeURIComponent(`Please deactivate the SqftGo dealer account for ${userEmail}.`)}`,
            ),
        },
      ],
    );

  return (
    <Screen title="Settings" variant="navy" fallbackHref={"/(dealer)/profile" as Href}>
      <ListSection title="Account">
        <ListRow icon={User} title="Personal profile" subtitle={userEmail} onPress={() => go("/settings/profile")} />
        <ListRow icon={Lock} title="Password reset email" onPress={() => void sendReset()} />
      </ListSection>

      <ListSection title="Notifications" footer="Alerts for activity on your listings.">
        <ListRow icon={Bell} title="New leads" accessory={toggle("inquiries", "New leads")} showChevron={false} />
        <ListRow icon={Calendar} title="Site visits" accessory={toggle("visits", "Site visits")} showChevron={false} />
        <ListRow
          icon={MessageSquare}
          title="Messages"
          accessory={toggle("messages", "Messages")}
          showChevron={false}
        />
      </ListSection>

      <ListSection title="Support">
        <ListRow icon={HelpCircle} title="Help & support" onPress={() => go("/help")} />
        <ListRow icon={Shield} title="Privacy Policy" onPress={() => go("/legal/privacy")} />
        <ListRow icon={FileText} title="Terms of Service" onPress={() => go("/legal/terms")} />
      </ListSection>

      <ListSection>
        <ListRow icon={LogOut} title="Sign out" destructive showChevron={false} onPress={confirmSignOut} />
        <ListRow icon={Trash2} title="Deactivate account" destructive showChevron={false} onPress={requestDeactivation} />
      </ListSection>

      <Text style={styles.version}>SqftGo v{Constants.expoConfig?.version ?? "1.0.0"}</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  version: { ...type.caption, color: colors.inkMuted, textAlign: "center", marginTop: spacing.sm },
});
