import { type Href } from "expo-router";
import React from "react";

import { EmptyState, Screen } from "@/components/ds";
import { ShieldCheck } from "@/components/ui/icons";

/**
 * Dealer KYC is temporarily disabled in the mobile app.
 * Route kept so deep links / bookmarks do not 404; re-enable by restoring the form UI.
 */
export default function DealerKycScreen() {
  return (
    <Screen title="Dealer KYC" subtitle="Verify your identity to unlock dealer tools" variant="navy" fallbackHref={"/(dealer)" as Href}>
      <EmptyState
        icon={ShieldCheck}
        title="KYC temporarily unavailable"
        message="Identity verification is paused for now. You can keep using dealer tools without submitting KYC documents."
      />
    </Screen>
  );
}
