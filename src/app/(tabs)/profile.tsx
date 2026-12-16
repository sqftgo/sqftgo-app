import { Image } from "expo-image";
import { useRouter, type Href } from "expo-router";
import React, { useMemo } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button } from "@/components/ds/Button";
import { ListRow, ListSection } from "@/components/ds/ListRow";
import { Screen } from "@/components/ds/Screen";
import { useRequireAuth } from "@/components/ds/AuthGate";
import { appAlert } from "@/components/ui/app-alert";
import {
  BarChart3,
  Briefcase,
  Building,
  Building2,
  Calendar,
  ChevronRight,
  Clock,
  Compass,
  CreditCard,
  Eye,
  FileText,
  Heart,
  HelpCircle,
  Group,
  LogOut,
  Maps,
  MessageSquare,
  Pencil,
  Plus,
  Settings,
  Shield,
  Store,
  User,
  Users,
} from "@/components/ui/icons";
import { useApp } from "@/context/AppContext";
import { DealerHeader } from "@/features/dealer/DealerHeader";
import { useMyServiceBookings } from "@/features/activity/BookingsPanel";
import { useMyServiceProfile } from "@/hooks/use-my-service-profile";
import { initialsFromName } from "@/lib/format";
import { ownsDirectory, ownsProperty } from "@/lib/ownership";
import { colors, radius, spacing, type } from "@/theme/tokens";

export default function ProfileScreen() {
  const router = useRouter();
  const requireAuth = useRequireAuth();
  const {
    isLoggedIn,
    canAccessDealerDashboard,
    signOut,
    userEmail,
    userName,
    profile,
    inquiries,
    dealerAccess,
    userRole,
    directoryProfiles,
    platformSettings,
    myListingsCount,
    serviceAccess,
    visits,
    properties,
  } = useApp();
  const insets = useSafeAreaInsets();
  const bookingsQuery = useMyServiceBookings(isLoggedIn);

  const go = (href: string) => router.push(href as Href);

  const confirmSignOut = () =>
    appAlert("Sign out?", "You can keep browsing as a guest.", [
      { text: "Cancel", style: "cancel" },
      { text: "Sign out", style: "destructive", onPress: signOut },
    ]);

  const myDirectory = useMemo(() => {
    if (!isLoggedIn) return undefined;
    if (profile?.directoryProfileId) {
      const byId = directoryProfiles.find((d) => d.id === profile.directoryProfileId);
      if (byId) return byId;
    }
    return directoryProfiles.find((d) => ownsDirectory(d, { userId: profile?.id, email: userEmail }));
  }, [directoryProfiles, isLoggedIn, profile, userEmail]);

  const { profile: serviceProfile } = useMyServiceProfile();
  const serviceRow = serviceProfile ? (
    <ListRow
      icon={Briefcase}
      title="Service business"
      subtitle={serviceProfile.firmName}
      onPress={() => go(serviceAccess === "approved" ? "/services/dashboard" : "/services/manage")}
    />
  ) : (
    <ListRow
      icon={Briefcase}
      title="List your service business"
      subtitle="Movers, interiors, legal and more"
      onPress={() => {
        requireAuth("Sign in to list your service business on SqftGo.", () => go("/services/register"));
      }}
    />
  );

  const email = userEmail.toLowerCase();
  const openLeads = useMemo(
    () =>
      inquiries.filter(
        (i) => i.brokerEmail.toLowerCase() === email && (i.status === "new" || i.status === "read"),
      ).length,
    [inquiries, email],
  );

  const supportSection = (
    <ListSection title="Support">
      <ListRow icon={HelpCircle} title="Help & support" onPress={() => go("/help")} />
      <ListRow icon={Shield} title="Privacy Policy" onPress={() => go("/legal/privacy")} />
      <ListRow icon={FileText} title="Terms of Service" onPress={() => go("/legal/terms")} />
    </ListSection>
  );

  const discoverSection = (
    <ListSection title="Discover">
      <ListRow icon={Heart} title="Your shortlist" subtitle="Saved listings" onPress={() => go("/shortlist")} />
      <ListRow icon={Building2} title="New projects" onPress={() => go("/projects")} />
      <ListRow icon={Compass} title="Cities" subtitle="Markets, localities and homes" onPress={() => go("/destinations")} />
      <ListRow icon={Users} title="Dealers & agents" onPress={() => go("/brokers")} />
    </ListSection>
  );

  if (!isLoggedIn) {
    return (
      <Screen title="Profile" root>
        <View style={styles.guestCard}>
          <View style={styles.guestIcon}>
            <Heart size={26} color={colors.accent} />
          </View>
          <Text style={styles.guestTitle}>Your home search, in one place</Text>
          <Text style={styles.guestBody}>
            Sign in to book site visits, message dealers and list your property.
          </Text>
          <View style={styles.guestActions}>
            <Button
              label="Sign in"
              onPress={() => router.push({ pathname: "/auth", params: { mode: "sign-in" } })}
              fullWidth
            />
            <Button
              label="Create account"
              variant="secondary"
              onPress={() => router.push({ pathname: "/auth", params: { mode: "sign-up" } })}
              fullWidth
            />
          </View>
        </View>
        {discoverSection}
        {supportSection}
      </Screen>
    );
  }

  const avatarUri = canAccessDealerDashboard ? (myDirectory?.avatarUrl ?? profile?.avatar) : profile?.avatar;
  const displayName = (canAccessDealerDashboard ? myDirectory?.ownerName : undefined) || userName || userEmail;

  if (canAccessDealerDashboard) {
    return (
      <Screen
        title="Profile"
        root
        variant="navy"
        customHeader={
          <DealerHeader title="Profile" subtitle="Account and business settings">
            <View style={styles.dealerCard}>
              <View style={styles.dealerRow}>
                <View style={styles.dealerAvatar}>
                  {avatarUri ? (
                    <Image source={{ uri: avatarUri }} style={StyleSheet.absoluteFill} contentFit="cover" transition={150} />
                  ) : (
                    <Text style={[styles.initials, { color: colors.primary }]}>{initialsFromName(displayName)}</Text>
                  )}
                </View>
                <View style={{ flex: 1, gap: 2 }}>
                  <Text style={styles.dealerName} numberOfLines={1}>
                    {displayName}
                  </Text>
                  {myDirectory?.firmName ? (
                    <Text style={styles.dealerSub} numberOfLines={1}>
                      {myDirectory.firmName}
                    </Text>
                  ) : null}
                  <Text style={styles.dealerSub} numberOfLines={1} selectable>
                    {userEmail}
                  </Text>
                </View>
              </View>
              <Button label="Edit business profile" icon={Pencil} onPress={() => go("/dealer-settings")} fullWidth />
              {myDirectory?.id ? (
                <Button
                  label="View public profile"
                  icon={Eye}
                  variant="secondary"
                  onPress={() => router.push({ pathname: "/broker/[id]", params: { id: myDirectory.id } })}
                  fullWidth
                />
              ) : null}
            </View>
          </DealerHeader>
        }
      >
        <ListSection title="Business">
          <ListRow
            icon={Store}
            title="Business profile"
            subtitle="Firm, contact and specialties"
            onPress={() => go("/dealer-settings")}
          />
          <ListRow icon={Shield} title="KYC & RERA" subtitle="PAN, Aadhaar and RERA ID" onPress={() => go("/dealer-kyc")} />
          <ListRow icon={CreditCard} title="Plans & billing" onPress={() => go("/subscription")} />
          <ListRow
            icon={User}
            title="Personal account"
            subtitle="Email, security, notifications, privacy"
            onPress={() => go("/settings/profile")}
          />
        </ListSection>

        <ListSection title="Manage" footer="Shortcuts — Inbox and Analytics are also in the dealer tabs.">
          <ListRow icon={Plus} title="Add property" onPress={() => go("/post-property")} />
          <ListRow icon={Building2} title="My projects" onPress={() => go("/dealer-projects")} />
          <ListRow icon={FileText} title="Drafts" onPress={() => go("/dealer-drafts")} />
          <ListRow icon={Settings} title="Settings" onPress={() => go("/dealer-preferences")} />
          <ListRow icon={Calendar} title="Site visits" onPress={() => go("/manage-visits")} />
          <ListRow
            icon={MessageSquare}
            title="Inbox"
            value={openLeads > 0 ? String(openLeads) : undefined}
            onPress={() => router.navigate("/(dealer)/inquiries" as Href)}
          />
          <ListRow icon={BarChart3} title="Analytics" onPress={() => router.navigate("/(dealer)/analytics" as Href)} />
          {serviceRow}
        </ListSection>

        {supportSection}

        <Pressable
          onPress={confirmSignOut}
          accessibilityRole="button"
          style={({ pressed }) => [styles.signOut, pressed && { backgroundColor: colors.dangerSoft }]}
        >
          <LogOut size={18} color={colors.danger} />
          <Text style={[styles.signOutText, { color: colors.danger }]}>Sign out</Text>
        </Pressable>
      </Screen>
    );
  }

  const visitCount = visits.filter((v) => v.buyerEmail.toLowerCase() === email).length;
  const inquiryCount = inquiries.filter((i) => i.buyerEmail.toLowerCase() === email).length;
  const bookingCount = bookingsQuery.data?.length ?? 0;
  const liveCount = properties.filter(
    (p) => p.status === "Active" && ownsProperty(p, { userId: profile?.id, email: userEmail }),
  ).length;
  const freeSlots = Math.max(0, platformSettings.maxListingsPerUser - myListingsCount);

  // Profile completion: the five things a dealer sees about a buyer.
  const checks = [
    { done: Boolean(userName?.trim()), hint: "your name" },
    { done: Boolean(profile?.phone && profile?.mobileVerified !== false), hint: "your mobile" },
    { done: Boolean(profile?.city?.trim()), hint: "your city" },
    { done: Boolean(profile?.bio?.trim()), hint: "a short intro" },
    { done: Boolean(profile?.avatar), hint: "a photo" },
  ];
  const doneCount = checks.filter((c) => c.done).length;
  const missing = checks.filter((c) => !c.done).map((c) => c.hint);
  // Name the next two things to add, e.g. "your city and a short intro".
  const missingHint = missing.length > 1 ? `${missing[0]} and ${missing[1]}` : missing[0];

  const stats = [
    { label: "Visits", value: visitCount, onPress: () => go("/(tabs)/activity") },
    { label: "Inquiries", value: inquiryCount, onPress: () => go("/(tabs)/activity") },
    { label: "Bookings", value: bookingCount, onPress: () => go("/my-service-bookings") },
  ];

  const shortcuts = [
    { label: "Saved", Icon: Heart, href: "/shortlist" },
    { label: "Projects", Icon: Building, href: "/projects" },
    { label: "Cities", Icon: Maps, href: "/destinations" },
    { label: "Dealers", Icon: Group, href: "/brokers" },
  ];

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
      <View style={[styles.hero, { paddingTop: insets.top + spacing.sm }]}>
        <View style={styles.titleRow}>
          <Text style={styles.heroTitle} accessibilityRole="header">
            Profile
          </Text>
          <Pressable
            onPress={() => go("/settings")}
            accessibilityRole="button"
            accessibilityLabel="Settings"
            style={({ pressed }) => [styles.settingsBtn, pressed && { opacity: 0.85 }]}
          >
            <Settings size={20} color={colors.primary} />
          </Pressable>
        </View>

        <Pressable
          onPress={() => go("/settings/profile")}
          accessibilityRole="button"
          accessibilityLabel={`${displayName}, edit profile`}
          style={styles.user}
        >
          <View style={styles.heroAvatar}>
            {avatarUri ? (
              <Image source={{ uri: avatarUri }} style={StyleSheet.absoluteFill} contentFit="cover" transition={150} />
            ) : (
              <Text style={styles.heroInitials}>{initialsFromName(displayName)}</Text>
            )}
          </View>
          <View style={styles.userCopy}>
            <Text style={styles.heroName} numberOfLines={1}>
              {displayName}
            </Text>
            <Text style={styles.heroEmail} numberOfLines={1}>
              {userEmail}
            </Text>
            <Text style={styles.heroEdit}>Edit profile</Text>
          </View>
        </Pressable>

        {doneCount < checks.length ? (
          <Pressable
            onPress={() => go("/settings/profile")}
            accessibilityRole="button"
            accessibilityLabel={`Profile ${doneCount * 20}% complete. Add ${missingHint}.`}
            style={styles.completion}
          >
            <Text style={styles.completionTitle}>Profile {doneCount * 20}% complete</Text>
            <View style={styles.bars}>
              {checks.map((_, i) => (
                <View key={i} style={[styles.bar, i < doneCount && styles.barOn]} />
              ))}
            </View>
            <Text style={styles.completionHint}>Add {missingHint}  ›</Text>
          </Pressable>
        ) : null}

        <View style={styles.stats}>
          {stats.map((s) => (
            <Pressable
              key={s.label}
              onPress={s.onPress}
              accessibilityRole="button"
              accessibilityLabel={`${s.value} ${s.label}`}
              style={({ pressed }) => [styles.stat, pressed && { opacity: 0.85 }]}
            >
              <Text style={styles.statValue}>{s.value}</Text>
              <Text style={styles.statLabel}>{s.label}</Text>
            </Pressable>
          ))}
        </View>
      </View>

      <View style={styles.content}>
        {dealerAccess === "pending" && userRole !== "broker" ? (
          <Pressable onPress={() => go("/dealer-pending")} style={styles.notice} accessibilityRole="button">
            <View style={styles.noticeIcon}>
              <Clock size={18} color={colors.warning} />
            </View>
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={styles.noticeTitle}>Dealer application under review</Text>
              <Text style={styles.noticeBody}>You can keep using all customer features meanwhile.</Text>
            </View>
          </Pressable>
        ) : null}

        {platformSettings.allowUserListings ? (
          <View style={styles.group}>
            <Text style={styles.groupTitle}>Your property</Text>
            <View style={styles.listingsCard}>
              <Pressable
                onPress={() => go("/my-listings")}
                accessibilityRole="button"
                style={styles.listingsHeading}
              >
                <View style={{ flex: 1, gap: 2 }}>
                  <Text style={styles.listingsTitle}>My listings</Text>
                  <Text style={styles.listingsSub}>
                    {freeSlots} free slot{freeSlots === 1 ? "" : "s"} left · {liveCount} live
                  </Text>
                </View>
                <ChevronRight size={20} color={colors.placeholder} />
              </Pressable>
              <Button
                label="List a property free"
                size="lg"
                onPress={() => go(freeSlots > 0 ? "/post-property" : "/my-listings")}
                fullWidth
              />
            </View>
          </View>
        ) : null}

        <View style={styles.group}>
          <Text style={styles.groupTitle}>Discover</Text>
          <View style={styles.shortcuts}>
            {shortcuts.map(({ label, Icon, href }) => (
              <Pressable
                key={label}
                onPress={() => go(href)}
                accessibilityRole="button"
                accessibilityLabel={label}
                style={({ pressed }) => [styles.shortcut, pressed && { backgroundColor: colors.surfaceSubtle }]}
              >
                <View style={styles.shortcutIcon}>
                  <Icon size={20} color={colors.primary} />
                </View>
                <Text style={styles.shortcutLabel} numberOfLines={1}>
                  {label}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        <View style={styles.group}>
          <Text style={styles.groupTitle}>Grow with SqftGo</Text>
          {dealerAccess === "none" || dealerAccess === "pending" ? (
            <Pressable
              onPress={() => go(dealerAccess === "none" ? "/dealer-register" : "/dealer-pending")}
              accessibilityRole="button"
              style={({ pressed }) => [styles.promo, pressed && { opacity: 0.94 }]}
            >
              <Text style={styles.promoTitle}>
                {dealerAccess === "none" ? "Become a dealer" : "Dealer application"}
              </Text>
              <Text style={styles.promoText}>
                {dealerAccess === "none"
                  ? "List more properties and get leads from buyers."
                  : "Your application is under review."}
              </Text>
              <Text style={styles.promoLink}>{dealerAccess === "none" ? "Apply now  ›" : "View status  ›"}</Text>
            </Pressable>
          ) : null}
          <ListSection>{serviceRow}</ListSection>
        </View>

        {supportSection}

        <Pressable
          onPress={confirmSignOut}
          accessibilityRole="button"
          style={({ pressed }) => [styles.signOut, pressed && { backgroundColor: colors.surfaceSubtle }]}
        >
          <LogOut size={20} color={colors.accent} />
          <Text style={styles.signOutText}>Sign out</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  dealerCard: {
    backgroundColor: "rgba(255,255,255,0.1)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.14)",
    borderRadius: radius.card,
    borderCurve: "continuous",
    padding: spacing.lg,
    gap: spacing.md,
  },
  dealerRow: { flexDirection: "row", alignItems: "center", gap: spacing.md },
  dealerAvatar: {
    width: 60,
    height: 60,
    borderRadius: radius.md,
    overflow: "hidden",
    backgroundColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  dealerName: { fontSize: 18, lineHeight: 24, fontWeight: "700", color: colors.onPrimary },
  dealerSub: { fontSize: 13, lineHeight: 18, color: colors.onPrimarySubtle },

  guestCard: {
    alignItems: "center",
    gap: spacing.md,
    padding: spacing.xxl,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderCurve: "continuous",
    borderWidth: 1,
    borderColor: colors.border,
  },
  guestIcon: {
    width: 56,
    height: 56,
    borderRadius: radius.md,
    borderCurve: "continuous",
    backgroundColor: colors.accentSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  guestTitle: { ...type.title, color: colors.ink, textAlign: "center" },
  guestBody: { ...type.body, color: colors.inkMuted, textAlign: "center" },
  guestActions: { alignSelf: "stretch", gap: spacing.sm, marginTop: spacing.sm },
  initials: { ...type.title, color: colors.onPrimary },
  notice: {
    flexDirection: "row",
    gap: spacing.md,
    alignItems: "flex-start",
    padding: spacing.lg,
    backgroundColor: colors.warningSoft,
    borderRadius: radius.md,
    borderCurve: "continuous",
    borderWidth: 1,
    borderColor: colors.warningBorder,
  },
  noticeIcon: {
    width: 36,
    height: 36,
    borderRadius: radius.sm,
    borderCurve: "continuous",
    backgroundColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  noticeTitle: { ...type.emphasis, color: colors.warning },
  noticeBody: { ...type.caption, color: colors.inkSecondary },
  root: { flex: 1, backgroundColor: colors.bg },
  scroll: { paddingBottom: spacing.xxl },
  hero: {
    gap: spacing.lg,
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.xxl,
    backgroundColor: colors.primary,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  titleRow: { flexDirection: "row", alignItems: "center", gap: spacing.md },
  heroTitle: { ...type.hero, fontSize: 26, flex: 1, color: colors.onPrimary },
  settingsBtn: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    borderCurve: "continuous",
    backgroundColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  user: { flexDirection: "row", alignItems: "center", gap: 14 },
  heroAvatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  heroInitials: { ...type.title, color: colors.primary },
  userCopy: { flex: 1, gap: 3 },
  heroName: { fontFamily: "Inter_700Bold", fontSize: 20, fontWeight: "700", color: colors.onPrimary },
  heroEmail: { ...type.caption, color: colors.onPrimarySubtle },
  heroEdit: { ...type.labelS, color: colors.onPrimaryHighlight },
  completion: {
    gap: spacing.sm,
    padding: 14,
    borderRadius: radius.lg,
    borderCurve: "continuous",
    backgroundColor: colors.onPrimaryFill,
  },
  completionTitle: { ...type.labelS, color: colors.onPrimary },
  bars: { flexDirection: "row", gap: 6 },
  bar: { flex: 1, height: 6, borderRadius: 3, backgroundColor: "rgba(255, 255, 255, 0.2)" },
  barOn: { backgroundColor: colors.onPrimaryHighlight },
  completionHint: { fontFamily: "Inter_400Regular", fontSize: 12, color: colors.onPrimarySubtle },
  stats: { flexDirection: "row", gap: spacing.sm },
  stat: {
    flex: 1,
    gap: 2,
    padding: spacing.md,
    borderRadius: 14,
    borderCurve: "continuous",
    backgroundColor: colors.onPrimaryFill,
  },
  statValue: { ...type.title, color: colors.onPrimary, fontVariant: ["tabular-nums"] },
  statLabel: { fontFamily: "Inter_400Regular", fontSize: 12, color: colors.onPrimarySubtle },
  content: { gap: spacing.xl, paddingTop: spacing.lg, paddingHorizontal: spacing.xl },
  group: { gap: spacing.sm },
  groupTitle: { ...type.micro, color: colors.inkMuted, textTransform: "uppercase" },
  listingsCard: {
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.lg,
    borderCurve: "continuous",
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  listingsHeading: { flexDirection: "row", alignItems: "center", gap: spacing.md },
  listingsTitle: { ...type.emphasis, color: colors.ink },
  listingsSub: { ...type.caption, color: colors.inkMuted },
  shortcuts: { flexDirection: "row", gap: spacing.sm },
  shortcut: {
    flex: 1,
    alignItems: "center",
    gap: 10,
    padding: 14,
    paddingHorizontal: spacing.xs,
    borderRadius: radius.lg,
    borderCurve: "continuous",
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  shortcutIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.primaryTint,
    alignItems: "center",
    justifyContent: "center",
  },
  shortcutLabel: { ...type.labelS, color: colors.ink },
  promo: {
    gap: spacing.sm,
    padding: 18,
    borderRadius: radius.card,
    borderCurve: "continuous",
    backgroundColor: colors.primary,
  },
  promoTitle: { ...type.headingL, color: colors.onPrimary },
  promoText: { ...type.caption, color: colors.onPrimarySubtle },
  promoLink: { ...type.labelM, color: colors.onPrimaryHighlight },
  signOut: {
    height: 52,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
    borderRadius: radius.md,
    borderCurve: "continuous",
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  signOutText: { ...type.labelStrong, color: colors.accent },
});
