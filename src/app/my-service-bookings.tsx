import { useRouter, type Href } from "expo-router";
import React from "react";

import { Screen } from "@/components/ds/Screen";
import { EmptyState } from "@/components/ui/empty-state";
import { Lock } from "@/components/ui/icons";
import { useApp } from "@/context/AppContext";
import { BookingsPanel } from "@/features/activity/BookingsPanel";

export default function MyServiceBookingsScreen() {
  const router = useRouter();
  const { isLoggedIn } = useApp();

  if (!isLoggedIn) {
    return (
      <Screen title="Service bookings" fallbackHref="/(tabs)/services">
        <EmptyState
          icon={Lock}
          title="Sign in required"
          message="Sign in to see the booking requests you sent to partners."
          actionLabel="Sign in"
          onAction={() => router.push({ pathname: "/auth", params: { mode: "sign-in" } } as unknown as Href)}
        />
      </Screen>
    );
  }

  return (
    <Screen title="Service bookings" subtitle="Requests you sent to partners" fallbackHref="/(tabs)/services" scroll={false}>
      <BookingsPanel />
    </Screen>
  );
}
