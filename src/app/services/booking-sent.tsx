import { useLocalSearchParams, useRouter, type Href } from "expo-router";
import React from "react";
import { StyleSheet } from "react-native";

import { ConfirmationCard, Screen } from "@/components/ds";
import { Calendar } from "@/components/ui/icons";
import { spacing } from "@/theme/tokens";

/** Figma 03 · Booking request sent — shown after "Request booking" on a service profile. */
export default function BookingRequestSentScreen() {
  const router = useRouter();
  const { id, firm } = useLocalSearchParams<{ id?: string; firm?: string }>();
  const profileHref = (id ? `/service/${id}` : "/(tabs)/services") as Href;
  const short = firm?.split(" ").slice(0, 2).join(" ");

  const backToProfile = () => {
    if (router.canGoBack()) router.back();
    else router.replace(profileHref);
  };

  return (
    <Screen
      title="Request sent"
      subtitle={firm}
      fallbackHref={profileHref}
      contentStyle={styles.content}
    >
      <ConfirmationCard
        icon={Calendar}
        title="Booking request sent"
        message="The provider confirms your preferred time from their dashboard."
        actionLabel={short ? `Back to ${short}` : "Back to profile"}
        onAction={backToProfile}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { paddingTop: 120, paddingBottom: spacing.xl },
});
