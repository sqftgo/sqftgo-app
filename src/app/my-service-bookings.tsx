import { useRouter, type Href } from "expo-router";
import React from "react";

import { HeroStats } from "@/components/ds";
import { Screen } from "@/components/ds/Screen";
import { EmptyState } from "@/components/ui/empty-state";
import { Lock } from "@/components/ui/icons";
import { useApp } from "@/context/AppContext";
import { BookingsPanel, useMyServiceBookings } from "@/features/activity/BookingsPanel";
import { spacing } from "@/theme/tokens";

export default function MyServiceBookingsScreen() {
  const router = useRouter();
  const { isLoggedIn } = useApp();
  const bookings = useMyServiceBookings(isLoggedIn);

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

  const rows = bookings.data ?? [];
  const count = (...statuses: string[]) => rows.filter((b) => statuses.includes(b.status)).length;

  return (
    <Screen
      title="Service bookings"
      subtitle="Requests you sent to partners"
      variant="navy"
      fallbackHref="/(tabs)/services"
      scroll={false}
      contentStyle={{ paddingTop: spacing.lg }}
      hero={
        <HeroStats
          items={[
            { label: "Pending", value: count("pending", "reschedule_requested", "reschedule_proposed") },
            { label: "Confirmed", value: count("confirmed", "in_progress") },
            { label: "Completed", value: count("completed") },
          ]}
        />
      }
    >
      <BookingsPanel />
    </Screen>
  );
}
