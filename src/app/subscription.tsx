import { useQuery } from "@tanstack/react-query";
import { handleClientError, notifyInfo } from "@/lib/handle-client-error";
import React, { useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import {
  Accordion,
  Button,
  ErrorState,
  ListRow,
  ListSection,
  ListSkeleton,
  Screen,
  StatusBadge,
  toast,
} from "@/components/ds";
import { EmptyState } from "@/components/ui/empty-state";
import { Check, CreditCard } from "@/components/ui/icons";
import { RazorpayCheckoutModal, type RazorpayCheckoutSuccess } from "@/components/ui/razorpay-checkout-modal";
import {
  DEALER_SUBSCRIPTION_PLANS,
  formatPlanPrice,
  getPartnerPlan,
  type PartnerPlanId,
} from "@/constants/partner-plans";
import { useApp } from "@/context/AppContext";
import { ListingPacksPanel } from "@/features/listing-packs/ListingPacksPanel";
import { isApiMode } from "@/lib/api/config";
import {
  apiCreateSubscriptionOrder,
  apiGetSubscriptionOverview,
  apiVerifySubscriptionPayment,
  type DealerSubscriptionRecord,
  type SubscriptionOrder,
} from "@/lib/api/services/billing";
import {
  clearPendingRazorpayCheckout,
  pendingFromRazorpaySuccess,
  savePendingRazorpayCheckout,
} from "@/lib/payments/pending-razorpay-checkout";
import { colors, radius, shadow, spacing, type } from "@/theme/tokens";

const FAQS = [
  {
    key: "monthly",
    title: "Is this monthly or a one-time payment?",
    body: "It's a monthly subscription. Your plan renews every 30 days, and you can cancel any time before renewal.",
  },
  {
    key: "what",
    title: "What happens when I subscribe?",
    body: "Everything in the plan switches on as soon as your payment is verified.",
  },
  {
    key: "payment",
    title: "How do I pay?",
    body: "Payments go through Razorpay. You can use UPI, a credit or debit card, or net banking.",
  },
  {
    key: "packs",
    title: "Can I buy extra listing packs?",
    body: "Yes. When packs are offered, they add one-time listing slots on top of your plan.",
  },
  {
    key: "cancel",
    title: "How do I cancel?",
    body: "Email support@sqftgo.com before your next billing date. Your plan stays active until the current period ends.",
  },
];

const HISTORY_PREVIEW = 3;

function formatDate(iso: string | null | undefined): string {
  if (!iso) return "—";
  return new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric" }).format(new Date(iso));
}

function resolveSubscriptionPlan(sub: DealerSubscriptionRecord | null | undefined) {
  if (!sub) return undefined;
  return getPartnerPlan(sub.planId) ?? getPartnerPlan(sub.amountPaise <= 2_000 ? "pilot" : "starter");
}

export default function DealerSubscriptionScreen() {
  const { userName, userEmail, canAccessDealerDashboard } = useApp();
  const [busyPlan, setBusyPlan] = useState<PartnerPlanId | null>(null);
  const [checkout, setCheckout] = useState<SubscriptionOrder | null>(null);
  const [showAllHistory, setShowAllHistory] = useState(false);

  const query = useQuery({
    queryKey: ["dealer", "subscription"],
    queryFn: apiGetSubscriptionOverview,
    enabled: isApiMode && canAccessDealerDashboard,
  });
  const overview = query.data;

  if (!canAccessDealerDashboard || !isApiMode) {
    return (
      <Screen title="Plans & billing">
        <EmptyState
          icon={CreditCard}
          title={canAccessDealerDashboard ? "Needs a live API" : "For approved dealers"}
          message={
            canAccessDealerDashboard
              ? "This session is offline preview, so live plans can't load. Set EXPO_PUBLIC_API_URL, restart Expo, and sign in as this dealer."
              : "Plans and listing packs are available once your dealer account is approved."
          }
        />
      </Screen>
    );
  }

  const sub = overview?.subscription;
  const active = sub?.status === "active";
  const activePlan = active ? resolveSubscriptionPlan(sub) : undefined;
  const unlimited = Boolean(activePlan && activePlan.listingLimit == null);
  const periodEndLabel = sub?.cancelAtPeriodEnd ? "Active until" : "Renews on";
  const payments = overview?.recentPayments ?? [];
  const visiblePayments = showAllHistory ? payments : payments.slice(0, HISTORY_PREVIEW);

  const startCheckout = async (planId: PartnerPlanId) => {
    if (!overview?.billingEnabled) {
      notifyInfo("Online payments aren't available right now. Please try again later.");
      return;
    }
    setBusyPlan(planId);
    try {
      const order = await apiCreateSubscriptionOrder(planId);
      if (!order.keyId) throw new Error("Payment setup is incomplete. Please try again later.");
      setCheckout(order);
    } catch (e) {
      setBusyPlan(null);
      handleClientError(e, { title: "Couldn't start checkout", fallback: "Please try again." });
    }
  };

  const onCheckoutSuccess = async (response: RazorpayCheckoutSuccess) => {
    setCheckout(null);
    try {
      await savePendingRazorpayCheckout(pendingFromRazorpaySuccess("subscription", response));
      await apiVerifySubscriptionPayment({
        razorpayOrderId: response.razorpay_order_id,
        razorpayPaymentId: response.razorpay_payment_id,
        razorpaySignature: response.razorpay_signature,
      });
      await clearPendingRazorpayCheckout();
      toast("Plan active");
      await query.refetch();
    } catch (e) {
      handleClientError(e, {
        title: "Payment received, verification pending",
        fallback: "Pull to refresh in a moment to see your plan.",
      });
    } finally {
      setBusyPlan(null);
    }
  };

  return (
    <Screen
      title="Plans & billing"
      variant="navy"
      refreshing={query.isRefetching}
      onRefresh={() => void query.refetch()}
      contentStyle={{ gap: spacing.xl }}
    >
      {query.isPending ? (
        <ListSkeleton rows={3} />
      ) : query.isError ? (
        <ErrorState message="Check your connection and try again." onRetry={() => void query.refetch()} />
      ) : (
        <>
          <View style={[styles.status, active && styles.statusActive]}>
            <View style={styles.statusTop}>
              <Text style={styles.statusTitle}>{activePlan ? activePlan.name : "No active plan"}</Text>
              <StatusBadge label={active ? "Active" : "Inactive"} tone={active ? "success" : "neutral"} />
            </View>
            {active && activePlan ? (
              <Text style={styles.statusText}>
                {periodEndLabel} {formatDate(sub?.currentPeriodEnd)}
              </Text>
            ) : (
              <Text style={styles.statusText}>
                {overview?.billingEnabled
                  ? "Subscribe to unlock unlimited listings and dealer tools."
                  : "Online payments are paused right now."}
              </Text>
            )}
          </View>

          <Text style={styles.sectionHeading}>Available plans</Text>

          {DEALER_SUBSCRIPTION_PLANS.map((plan) => {
            const isCurrent = activePlan?.id === plan.id;
            return (
              <View key={plan.id} style={[styles.plan, plan.highlighted && styles.planHighlighted]}>
                <View style={styles.planTop}>
                  <View style={styles.statusTop}>
                    <Text style={styles.planName}>{plan.name}</Text>
                    {plan.badge ? <StatusBadge label={plan.badge} tone="accent" /> : null}
                  </View>
                  <Text style={styles.planPrice}>
                    {formatPlanPrice(plan.amountPaise)}
                    <Text style={styles.planPeriod}> {plan.periodLabel}</Text>
                  </Text>
                  <Text style={styles.planTagline}>{plan.tagline}</Text>
                </View>
                <View style={styles.planBody}>
                  {plan.features.map((f) => (
                    <View key={f} style={styles.feature}>
                      <View style={styles.check}>
                        <Check size={12} color={colors.success} />
                      </View>
                      <Text style={styles.featureText}>{f}</Text>
                    </View>
                  ))}
                  <Button
                    label={isCurrent ? "Current plan" : `Subscribe · ${formatPlanPrice(plan.amountPaise)} ${plan.periodLabel}`}
                    onPress={() => void startCheckout(plan.id)}
                    loading={busyPlan === plan.id}
                    disabled={isCurrent || !overview?.billingEnabled}
                    variant={isCurrent ? "secondary" : "primary"}
                    size="lg"
                    fullWidth
                    style={{ marginTop: spacing.sm }}
                  />
                </View>
              </View>
            );
          })}

          {unlimited ? null : <ListingPacksPanel canBuy={canAccessDealerDashboard} />}

          {payments.length > 0 ? (
            <View style={{ gap: spacing.sm }}>
              <ListSection title="Payment history">
                {visiblePayments.map((p) => (
                  <ListRow
                    key={p.id}
                    title={`${getPartnerPlan(p.planId)?.name ?? "Plan"} · ${formatPlanPrice(p.amountPaise)}`}
                    subtitle={formatDate(p.paidAt ?? p.createdAt)}
                    value={p.status}
                  />
                ))}
              </ListSection>
              {payments.length > HISTORY_PREVIEW ? (
                <Button
                  label={showAllHistory ? "Show less" : `Show all ${payments.length}`}
                  variant="tertiary"
                  size="sm"
                  onPress={() => setShowAllHistory((v) => !v)}
                />
              ) : null}
            </View>
          ) : null}

          <Accordion title="Questions" items={FAQS} />
        </>
      )}

      {checkout ? (
        <RazorpayCheckoutModal
          visible
          keyId={checkout.keyId}
          orderId={checkout.orderId}
          amount={checkout.amount}
          currency={checkout.currency}
          description={`${checkout.plan.name} partner plan`}
          prefillName={userName}
          prefillEmail={userEmail}
          onSuccess={onCheckoutSuccess}
          onDismiss={() => {
            setCheckout(null);
            setBusyPlan(null);
          }}
          onError={(message) => {
            setCheckout(null);
            setBusyPlan(null);
            handleClientError(message, { title: "Payment failed", fallback: "Try again." });
          }}
        />
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  status: {
    backgroundColor: colors.surfaceSubtle,
    borderRadius: radius.lg,
    borderCurve: "continuous",
    padding: spacing.lg,
    gap: spacing.xs,
  },
  statusActive: { backgroundColor: colors.successSoft },
  statusTop: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: spacing.sm },
  statusTitle: { ...type.heading, color: colors.ink, flex: 1 },
  statusText: { ...type.body, color: colors.inkSecondary },
  sectionHeading: { ...type.labelStrong, color: colors.inkSecondary, marginTop: spacing.xs },
  plan: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.card,
    borderCurve: "continuous",
    overflow: "hidden",
    boxShadow: shadow.card,
  },
  planHighlighted: { borderColor: colors.primary },
  planTop: { backgroundColor: colors.primary, padding: spacing.lg, gap: spacing.xs },
  planBody: { padding: spacing.lg, gap: spacing.md },
  planName: { ...type.headingL, color: colors.onPrimary, flex: 1 },
  planPrice: { fontSize: 30, lineHeight: 36, fontWeight: "700", color: colors.onPrimary, fontVariant: ["tabular-nums"] },
  planPeriod: { ...type.body, color: colors.onPrimarySubtle },
  planTagline: { ...type.body, color: colors.onPrimarySubtle },
  check: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: colors.successSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  feature: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  featureText: { ...type.body, color: colors.ink, flex: 1 },
});
