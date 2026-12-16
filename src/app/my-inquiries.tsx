import { useRouter, type Href } from "expo-router";
import React, { useMemo } from "react";

import { CtaCard, HeroStats } from "@/components/ds";
import { Screen } from "@/components/ds/Screen";
import { EmptyState } from "@/components/ui/empty-state";
import { Lock, Search } from "@/components/ui/icons";
import { useApp } from "@/context/AppContext";
import { InquiriesPanel } from "@/features/activity/InquiriesPanel";
import { spacing } from "@/theme/tokens";

/** Figma 04 · My inquiries — navy header with counts, then the buyer's sent messages. */
export default function MyInquiriesScreen() {
  const router = useRouter();
  const { isLoggedIn, inquiries, userEmail } = useApp();

  const mine = useMemo(
    () => inquiries.filter((i) => i.buyerEmail.toLowerCase() === userEmail.toLowerCase()),
    [inquiries, userEmail],
  );
  const homes = useMemo(() => new Set(mine.map((i) => i.propertyId)).size, [mine]);

  if (!isLoggedIn) {
    return (
      <Screen title="My inquiries" fallbackHref="/(tabs)/profile">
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
    <Screen
      title="My inquiries"
      subtitle="Messages you sent as a buyer"
      variant="navy"
      fallbackHref="/(tabs)/profile"
      scroll={false}
      contentStyle={{ paddingTop: spacing.lg }}
      hero={
        <HeroStats
          items={[
            { label: "Sent", value: mine.length },
            { label: "Homes asked about", value: homes },
          ]}
        />
      }
    >
      <InquiriesPanel
        footer={
          <CtaCard
            icon={Search}
            title="Still looking?"
            message="Compare more homes and ask dealers directly."
            actionLabel="Explore homes"
            onAction={() => router.push("/(tabs)/explore" as Href)}
          />
        }
      />
    </Screen>
  );
}
