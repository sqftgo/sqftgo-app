import { useRouter, type Href } from "expo-router";
import React from "react";

import { Screen } from "@/components/ds/Screen";
import { EmptyState } from "@/components/ui/empty-state";
import { Lock } from "@/components/ui/icons";
import { useApp } from "@/context/AppContext";
import { InquiriesPanel } from "@/features/activity/InquiriesPanel";

export default function MyInquiriesScreen() {
  const router = useRouter();
  const { isLoggedIn } = useApp();

  if (!isLoggedIn) {
    return (
      <Screen title="My inquiries">
        <EmptyState
          icon={Lock}
          title="Sign in required"
          message="Sign in to see the inquiries you've sent to dealers."
          actionLabel="Sign in"
          onAction={() => router.push({ pathname: "/auth", params: { mode: "sign-in" } } as unknown as Href)}
        />
      </Screen>
    );
  }

  return (
    <Screen title="My inquiries" scroll={false}>
      <InquiriesPanel />
    </Screen>
  );
}
