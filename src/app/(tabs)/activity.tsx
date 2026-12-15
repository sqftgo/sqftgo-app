import { useFocusEffect } from "@react-navigation/native";
import React, { useCallback, useState } from "react";
import { StyleSheet, View } from "react-native";

import { Screen } from "@/components/ds/Screen";
import { SegmentedControl } from "@/components/ds/SegmentedControl";
import { useApp } from "@/context/AppContext";
import { BookingsPanel } from "@/features/activity/BookingsPanel";
import { InquiriesPanel } from "@/features/activity/InquiriesPanel";
import { VisitsPanel } from "@/features/activity/VisitsPanel";
import { layout, spacing } from "@/theme/tokens";

type Section = "visits" | "inquiries" | "bookings";

const PANELS: Record<Section, React.ComponentType> = {
  visits: VisitsPanel,
  inquiries: InquiriesPanel,
  bookings: BookingsPanel,
};

export default function ActivityScreen() {
  const { refreshVisits, refreshInquiries } = useApp();
  const [section, setSection] = useState<Section>("visits");
  const Panel = PANELS[section];

  // Refresh when the tab is opened so visits and inquiries are current.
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
            { value: "bookings", label: "Bookings" },
          ]}
          value={section}
          onChange={setSection}
        />
      </View>
      <Panel />
    </Screen>
  );
}

const styles = StyleSheet.create({
  switcher: { paddingHorizontal: layout.gutter, paddingVertical: spacing.sm },
});
