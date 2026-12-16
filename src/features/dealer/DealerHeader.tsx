import { useRouter, type Href } from "expo-router";
import React, { useMemo } from "react";
import { StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { IconButton } from "@/components/ds/IconButton";
import { Inbox, type IconComponent } from "@/components/ui/icons";
import { useApp } from "@/context/AppContext";
import type { DirectoryProfile, Inquiry, Property, SiteVisit } from "@/data/types";
import { initialsFromName } from "@/lib/format";
import { ownedPropertyIds, ownsDirectory, ownsInquiry, ownsProperty, ownsVisit } from "@/lib/ownership";
import { colors, spacing } from "@/theme/tokens";

export interface DealerData {
  directory?: DirectoryProfile;
  firmName: string;
  ownerName: string;
  firstName: string;
  listings: Property[];
  inquiries: Inquiry[];
  visits: SiteVisit[];
  newLeads: number;
}

/** The signed-in dealer's directory profile plus the listings, leads and visits they own. */
export function useDealerData(): DealerData {
  const { properties, inquiries, visits, userEmail, userName, profile, directoryProfiles } = useApp();
  return useMemo(() => {
    const owner = { userId: profile?.id, email: userEmail };
    const directory =
      (profile?.directoryProfileId && directoryProfiles.find((d) => d.id === profile.directoryProfileId)) ||
      directoryProfiles.find((d) => ownsDirectory(d, owner));
    const ownedIds = ownedPropertyIds(properties, owner);
    const listings = properties.filter((p) => ownsProperty(p, owner));
    const mine = inquiries
      .filter((i) => ownsInquiry(i, { email: userEmail, ownedPropertyIds: ownedIds }))
      .sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""));
    const myVisits = visits.filter((v) => ownsVisit(v, { email: userEmail, ownedPropertyIds: ownedIds }));
    const ownerName = directory?.ownerName || profile?.name || userName || "Dealer";
    return {
      directory,
      firmName: directory?.firmName || ownerName,
      ownerName,
      firstName: ownerName.split(" ")[0],
      listings,
      inquiries: mine,
      visits: myVisits,
      newLeads: mine.filter((i) => !i.status || i.status === "new").length,
    };
  }, [properties, inquiries, visits, userEmail, userName, profile, directoryProfiles]);
}

/**
 * Figma dealer tab header: firm badge + "Dealer portal" with an inbox shortcut,
 * then a large title, subtitle and optional hero content, on navy with a rounded bottom.
 */
export function DealerHeader({
  title,
  subtitle,
  eyebrow,
  action,
  children,
}: {
  title: string;
  subtitle?: string;
  /** Replaces the firm row with a small label above the title (Overview). */
  eyebrow?: string;
  /** Top-right control; defaults to the Inbox shortcut. */
  action?: { icon: IconComponent; label: string; onPress: () => void; badge?: boolean };
  children?: React.ReactNode;
}) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { firmName, newLeads } = useDealerData();
  const act = action ?? {
    icon: Inbox,
    label: "Inbox",
    badge: newLeads > 0,
    onPress: () => router.navigate("/(dealer)/inquiries" as Href),
  };

  return (
    <View style={[styles.root, { paddingTop: insets.top + spacing.md }]}>
      <View style={styles.topRow}>
        {eyebrow ? (
          <View style={styles.flex}>
            <Text style={styles.eyebrow}>{eyebrow}</Text>
            <Text style={styles.bigTitle} numberOfLines={1} accessibilityRole="header">
              {title}
            </Text>
          </View>
        ) : (
          <View style={[styles.flex, styles.firmRow]}>
            <View style={styles.firmBadge}>
              <Text style={styles.firmInitials}>{initialsFromName(firmName)}</Text>
            </View>
            <View style={styles.flex}>
              <Text style={styles.firmName} numberOfLines={1}>
                {firmName}
              </Text>
              <Text style={styles.eyebrow}>Dealer portal</Text>
            </View>
          </View>
        )}
        <View>
          <IconButton icon={act.icon} variant="glass" onPress={act.onPress} accessibilityLabel={act.label} />
          {act.badge ? <View style={styles.dot} /> : null}
        </View>
      </View>
      {eyebrow ? null : (
        <View>
          <Text style={styles.bigTitle} accessibilityRole="header">
            {title}
          </Text>
          {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
        </View>
      )}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.xxl,
    gap: spacing.lg,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    borderCurve: "continuous",
  },
  flex: { flex: 1 },
  topRow: { flexDirection: "row", alignItems: "center", gap: spacing.md },
  firmRow: { flexDirection: "row", alignItems: "center", gap: spacing.md },
  firmBadge: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: "rgba(255,255,255,0.14)",
    alignItems: "center",
    justifyContent: "center",
  },
  firmInitials: { fontSize: 13, fontWeight: "700", color: colors.onPrimary },
  firmName: { fontSize: 15, lineHeight: 20, fontWeight: "700", color: colors.onPrimary },
  eyebrow: { fontSize: 12, lineHeight: 16, color: colors.onPrimarySubtle },
  bigTitle: { fontSize: 28, lineHeight: 34, fontWeight: "700", color: colors.onPrimary },
  subtitle: { fontSize: 13, lineHeight: 18, color: colors.onPrimarySubtle },
  dot: {
    position: "absolute",
    top: 8,
    right: 8,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.accent,
    borderWidth: 1.5,
    borderColor: colors.primary,
  },
});
