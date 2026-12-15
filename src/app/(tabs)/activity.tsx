import { useFocusEffect } from "@react-navigation/native";
import { useRouter, type Href } from "expo-router";
import React, { useCallback, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { Screen } from "@/components/ds/Screen";
import { SegmentedControl } from "@/components/ds/SegmentedControl";
import { useApp } from "@/context/AppContext";
import { InquiriesPanel } from "@/features/activity/InquiriesPanel";
import { VisitsPanel } from "@/features/activity/VisitsPanel";
import { colors, layout, spacing, type } from "@/theme/tokens";

type Section = "visits" | "inquiries";

const PANELS: Record<Section, React.ComponentType> = {
  visits: VisitsPanel,
  inquiries: InquiriesPanel,
};

export default function ActivityScreen() {
  const router = useRouter();
  const { refreshVisits, refreshInquiries } = useApp();
  const [section, setSection] = useState<Section>("visits");
  const Panel = PANELS[section];

  useFocusEffect(
    useCallback(() => {
      void refreshVisits();
      void refreshInquiries();
    }, [refreshVisits, refreshInquiries]),
  );

  return (
    <Screen title="Activity" root scroll={false}>
      <View style={styles.switcher}>
        <SegmentedControl<Section>
          segments={[
            { value: "visits", label: "Visits" },
            { value: "inquiries", label: "Inquiries" },
          ]}
          value={section}
          onChange={setSection}
        />
        <Pressable
          onPress={() => router.push("/my-service-bookings" as Href)}
          accessibilityRole="button"
          hitSlop={8}
          style={styles.bookingsLink}
        >
          <Text style={styles.bookingsText}>View service bookings</Text>
        </Pressable>
      </View>
      <Panel />
    </Screen>
  );
}

const styles = StyleSheet.create({
  switcher: {
    paddingHorizontal: layout.gutter,
    paddingTop: spacing.sm,
    paddingBottom: spacing.md,
    gap: spacing.sm,
  },
  bookingsLink: { alignSelf: "flex-end" },
  bookingsText: {
    ...type.caption,
    color: colors.accent,
    fontFamily: "Inter_600SemiBold",
    fontWeight: "600",
  },
});
