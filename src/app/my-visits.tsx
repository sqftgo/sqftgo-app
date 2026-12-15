import { useRouter, type Href } from "expo-router";
import React from "react";

import { Screen } from "@/components/ds/Screen";
import { EmptyState } from "@/components/ui/empty-state";
import { Lock } from "@/components/ui/icons";
import { useApp } from "@/context/AppContext";
import { VisitsPanel } from "@/features/activity/VisitsPanel";

export default function MyVisitsScreen() {
  const router = useRouter();
  const { isLoggedIn } = useApp();

  if (!isLoggedIn) {
    return (
      <Screen title="My visits" fallbackHref="/(tabs)/profile">
        <EmptyState
          icon={Lock}
          title="Sign in required"
          message="Sign in to see and manage the site visits you've booked."
          actionLabel="Sign in"
          onAction={() => router.push({ pathname: "/auth", params: { mode: "sign-in" } } as unknown as Href)}
        />
      </Screen>
    );
  }

  return (
    <Screen title="My visits" fallbackHref="/(tabs)/profile" scroll={false}>
      <VisitsPanel />
    </Screen>
  );
}
