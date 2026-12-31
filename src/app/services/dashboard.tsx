import { useQuery } from "@tanstack/react-query";
import { useRouter, type Href } from "expo-router";
import React from "react";
import { View } from "react-native";

import { useProviderBlock } from "@/components/provider-block";
import { ErrorState, ListRow, ListSection, Screen, StatTile, StatTileRow, StatTilesSkeleton } from "@/components/ds";
import { Bell, Briefcase, Calendar, Settings, Store, User, Users } from "@/components/ui/icons";
import { providerBookingMetrics } from "@/lib/api/services/provider";
import { formatInr } from "@/lib/booking-status";
import { colors, spacing } from "@/theme/tokens";

export default function ServiceDashboardScreen() {
  const router = useRouter();
  const blocked = useProviderBlock("Service dashboard");
  const metrics = useQuery({
    queryKey: ["provider-metrics"],
    queryFn: providerBookingMetrics,
    enabled: blocked == null,
  });

  if (blocked) return blocked;
  if (metrics.isLoading) {
    return (
      <Screen title="Service dashboard" fallbackHref="/(tabs)/services">
        <StatTilesSkeleton count={4} />
      </Screen>
    );
  }
  if (metrics.isError || !metrics.data) {
    return (
      <Screen title="Service dashboard" fallbackHref="/(tabs)/services">
        <ErrorState onRetry={() => void metrics.refetch()} />
      </Screen>
    );
  }

  const data = metrics.data;
  const open = (href: string) => router.push(href as Href);

  return (
    <Screen
      title="Service dashboard"
      subtitle="Bookings, customers and availability"
      fallbackHref="/(tabs)/services"
      refreshing={metrics.isRefetching}
      onRefresh={() => void metrics.refetch()}
    >
      <StatTileRow wrap>
        <StatTile label="Total bookings" value={data.total} onPress={() => open("/services/bookings?view=all")} />
        <StatTile label="Pending" value={data.pending} dotColor={colors.warning} onPress={() => open("/services/bookings?view=requests")} />
        <StatTile label="Confirmed" value={data.confirmed} dotColor={colors.primary} onPress={() => open("/services/bookings?view=confirmed")} />
        <StatTile label="Completed" value={data.completed} dotColor={colors.success} onPress={() => open("/services/bookings?view=completed")} />
        <StatTile label="Cancelled" value={data.cancelled} dotColor={colors.inkMuted} onPress={() => open("/services/bookings?view=cancelled")} />
        <StatTile label="Rejected" value={data.rejected} dotColor={colors.danger} onPress={() => open("/services/bookings?view=rejected")} />
        <StatTile label="Customers" value={data.customers} onPress={() => open("/services/customers")} />
        <StatTile
          label="Completed value"
          value={formatInr(Number(data.completedValue))}
          hint="Quoted on completed visits. Payments are not collected in the app."
        />
        <StatTile label="Upcoming" value={data.upcoming} dotColor={colors.primary} onPress={() => open("/services/availability")} />
        <StatTile label="In progress" value={data.inProgress} dotColor={colors.accent} onPress={() => open("/services/bookings?view=in_progress")} />
      </StatTileRow>

      <View style={{ height: spacing.md }} />
      <ListSection title="Manage">
        <ListRow icon={Calendar} title="Booking requests" subtitle="Pending and reschedule replies" onPress={() => open("/services/bookings?view=requests")} />
        <ListRow icon={Briefcase} title="All bookings" subtitle="Search, filter and open every request" onPress={() => open("/services/bookings?view=all")} />
        <ListRow icon={Bell} title="Booking responses" subtitle="Requests waiting on you" onPress={() => open("/services/bookings?view=responses")} />
        <ListRow icon={Calendar} title="Calendar and availability" subtitle="Hours, blocked dates and confirmed visits" onPress={() => open("/services/availability")} />
        <ListRow icon={Store} title="My services" subtitle="Names, prices and duration" onPress={() => open("/services/catalog")} />
        <ListRow icon={Users} title="Customers" subtitle="People who have requested a booking" onPress={() => open("/services/customers")} />
        <ListRow icon={Bell} title="Notifications" subtitle="Booking updates sent to this account" onPress={() => open("/services/notifications")} />
        <ListRow icon={User} title="Business profile" subtitle="Name, contact, location and verification" onPress={() => open("/services/manage")} />
        <ListRow icon={Settings} title="Settings" subtitle="Account and business preferences" onPress={() => open("/services/settings")} />
      </ListSection>
    </Screen>
  );
}
