import Constants from "expo-constants";
import { useRouter, type Href } from "expo-router";
import React, { useMemo, useState } from "react";
import { Linking, Pressable, StyleSheet, Text, View } from "react-native";

import { Toggle } from "@/components/ds/Toggle";

import { EmptyState, HeroStats } from "@/components/ds";
import { ListRow, ListSection } from "@/components/ds/ListRow";
import { Screen } from "@/components/ds/Screen";
import CitySelectionModal from "@/components/ui/CitySelectionModal";
import { appAlert } from "@/components/ui/app-alert";
import {
  Bell,
  Calendar,
  FileText,
  HelpCircle,
  Lock,
  LogOut,
  Mail,
  MapPin,
  MessageSquare,
  Shield,
  Store,
  User,
} from "@/components/ui/icons";
import { useApp } from "@/context/AppContext";
import { useMyServiceBookings } from "@/features/activity/BookingsPanel";
import { initialsFromName } from "@/lib/format";
import { colors, type } from "@/theme/tokens";

export default function SettingsScreen() {
  const router = useRouter();
  const {
    notifPrefs,
    setNotifPrefs,
    selectedCity,
    signOut,
    platformSettings,
    userEmail,
    isLoggedIn,
    canAccessDealerDashboard,
    userName,
    visits,
    inquiries,
  } = useApp();
  const [cityOpen, setCityOpen] = useState(false);
  const bookings = useMyServiceBookings(isLoggedIn);
  const email = userEmail.toLowerCase();
  const visitCount = useMemo(
    () => visits.filter((v) => v.buyerEmail.toLowerCase() === email).length,
    [visits, email],
  );
  const inquiryCount = useMemo(
    () => inquiries.filter((i) => i.buyerEmail.toLowerCase() === email).length,
    [inquiries, email],
  );

  if (!isLoggedIn) {
    return (
      <Screen title="Settings" fallbackHref={"/(tabs)/profile" as Href}>
        <EmptyState
          icon={Lock}
          title="Sign in required"
          message="Sign in to manage your account, city and notification preferences."
          actionLabel="Sign in"
          onAction={() =>
            router.push({ pathname: "/auth", params: { mode: "sign-in" } } as unknown as Href)
          }
        />
      </Screen>
    );
  }

  const confirmSignOut = () =>
    appAlert("Sign out?", "You can keep browsing as a guest.", [
      { text: "Cancel", style: "cancel" },
      { text: "Sign out", style: "destructive", onPress: signOut },
    ]);

  const requestDeletion = () =>
    appAlert(
      "Delete account",
      `Account deletion is handled by our support team. We'll open an email to ${platformSettings.supportEmail} from ${userEmail}.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Email support",
          onPress: () =>
            void Linking.openURL(
              `mailto:${platformSettings.supportEmail}?subject=${encodeURIComponent("Account deletion request")}&body=${encodeURIComponent(`Please delete the SqftGo account for ${userEmail}.`)}`,
            ),
        },
      ],
    );

  const toggle = (key: keyof typeof notifPrefs) => (
    <Toggle value={notifPrefs[key]} onChange={(v) => setNotifPrefs({ [key]: v })} accessibilityLabel={key} />
  );

  const stats = [
    { label: "Visits", value: visitCount, href: "/my-visits" },
    { label: "Inquiries", value: inquiryCount, href: "/my-inquiries" },
    { label: "Bookings", value: bookings.data?.length ?? 0, href: "/my-service-bookings" },
  ];

  return (
    <Screen
      title="Settings"
      variant="navy"
      fallbackHref={"/(tabs)/profile" as Href}
      hero={
        <>
          <Pressable
            onPress={() => router.push("/settings/profile" as Href)}
            accessibilityRole="button"
            accessibilityLabel="Edit profile"
            style={styles.profile}
          >
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{initialsFromName(userName || userEmail)}</Text>
            </View>
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={styles.name} numberOfLines={1}>
                {userName || "Your account"}
              </Text>
              <Text style={styles.email} numberOfLines={1}>
                {userEmail}
              </Text>
              <Text style={styles.edit}>Edit profile  ›</Text>
            </View>
          </Pressable>
          <HeroStats
            items={stats.map((s) => ({ ...s, onPress: () => router.push(s.href as Href) }))}
          />
        </>
      }
    >
      <ListSection title="Account">
        <ListRow
          icon={User}
          title="Personal profile"
          subtitle={userEmail}
          onPress={() => router.push("/settings/profile" as Href)}
        />
        <ListRow icon={Lock} title="Change password" onPress={() => router.push("/settings/password" as Href)} />
        <ListRow icon={MapPin} title="Preferred city" value={selectedCity} onPress={() => setCityOpen(true)} />
      </ListSection>

      {canAccessDealerDashboard ? (
        <ListSection title="Business" footer="Your public dealer card is managed separately from personal account details.">
          <ListRow
            icon={Store}
            title="Business profile"
            subtitle="Firm, contact, hours and specialties"
            onPress={() => router.push("/dealer-settings" as Href)}
          />
        </ListSection>
      ) : null}

      <ListSection
        title="Notifications"
        footer="These preferences are saved on this device only. Server push routing isn't available yet."
      >
        <ListRow icon={Bell} title="New inquiries" accessory={toggle("inquiries")} showChevron={false} />
        <ListRow icon={Calendar} title="Visit updates" accessory={toggle("visits")} showChevron={false} />
        <ListRow icon={MessageSquare} title="Messages" accessory={toggle("messages")} showChevron={false} />
      </ListSection>

      <ListSection title="Support">
        <ListRow icon={HelpCircle} title="Help & support" onPress={() => router.push("/help" as Href)} />
        <ListRow icon={Shield} title="Privacy Policy" onPress={() => router.push("/legal/privacy" as Href)} />
        <ListRow icon={FileText} title="Terms of Service" onPress={() => router.push("/legal/terms" as Href)} />
      </ListSection>

      <ListSection>
        <ListRow icon={LogOut} title="Sign out" destructive showChevron={false} onPress={confirmSignOut} />
        <ListRow icon={Mail} title="Delete account" destructive showChevron={false} onPress={requestDeletion} />
      </ListSection>

      <Text style={styles.version}>SqftGo v{Constants.expoConfig?.version ?? "1.0.0"}</Text>

      <CitySelectionModal visible={cityOpen} onClose={() => setCityOpen(false)} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  profile: { flexDirection: "row", alignItems: "center", gap: 14 },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: { fontSize: 22, fontWeight: "700", color: colors.primary },
  name: { fontSize: 18, fontWeight: "700", color: colors.onPrimary },
  email: { fontSize: 13, color: colors.onPrimarySubtle },
  edit: { fontSize: 13, fontWeight: "600", color: colors.onPrimaryHighlight },
  version: { ...type.caption, color: colors.inkMuted, textAlign: "center" },
});
