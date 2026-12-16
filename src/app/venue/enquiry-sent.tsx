import { useLocalSearchParams, useRouter, type Href } from "expo-router";
import React from "react";
import { StyleSheet } from "react-native";

import { ConfirmationCard, Screen } from "@/components/ds";
import { Calendar } from "@/components/ui/icons";
import { findWeddingVenue } from "@/data/wedding-venues";
import { spacing } from "@/theme/tokens";

/** Figma 03 · Venue enquiry sent — confirmation after the enquire pop-up. */
export default function VenueEnquirySentScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const found = id ? findWeddingVenue(id) : undefined;
  const name = found?.venue.name;

  // Back returns to the venue (the pop-up was replaced by this screen).
  const backToVenue = () => {
    if (router.canGoBack()) router.back();
    else router.replace((found ? `/venue/${found.venue.id}` : "/destinations") as Href);
  };

  return (
    <Screen
      title="Request sent"
      subtitle={name}
      fallbackHref={(found ? `/venue/${found.venue.id}` : "/destinations") as Href}
      contentStyle={styles.content}
    >
      <ConfirmationCard
        icon={Calendar}
        title="Enquiry sent"
        message={`The ${found?.city ?? "venue"} team will share a quote, date availability and a site visit invite.`}
        actionLabel={name ? `Back to ${name}` : "Back"}
        onAction={backToVenue}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { paddingTop: 120, paddingBottom: spacing.xl },
});
