export type PartnerPlanId = "pilot" | "starter" | "professional" | "enterprise";

export type PartnerPlan = {
  id: PartnerPlanId;
  name: string;
  tagline: string;
  amountPaise: number;
  currency: "INR";
  periodLabel: string;
  billingDays: number;
  listingLimit: number | null;
  features: string[];
  highlighted?: boolean;
  badge?: string;
};

const STARTER_FEATURES = [
  "Unlimited active listings",
  "Public dealer profile",
  "RERA & verified badges",
  "Advanced analytics",
  "Featured listing slots",
  "Priority support",
  "Extra listing packs",
] as const;

/** Amounts in paise — keep in sync with web `features/billing/plans.ts`. */
export const PARTNER_PLANS: PartnerPlan[] = [
  {
    id: "pilot",
    name: "Pilot",
    tagline: "Full dealer access at intro pricing",
    amountPaise: 2_000,
    currency: "INR",
    periodLabel: "/month",
    billingDays: 30,
    listingLimit: null,
    badge: "₹20",
    features: [...STARTER_FEATURES],
  },
  {
    id: "starter",
    name: "Starter",
    tagline: "Everything you need to list and grow",
    amountPaise: 9_900,
    currency: "INR",
    periodLabel: "/month",
    billingDays: 30,
    listingLimit: null,
    highlighted: true,
    badge: "All inclusive",
    features: [...STARTER_FEATURES],
  },
];

/** Plans shown on Plans & billing: Pilot ₹20 and Starter ₹99. */
export const DEALER_SUBSCRIPTION_PLANS = PARTNER_PLANS.filter(
  (p) => p.id === "pilot" || p.id === "starter"
);

export function getPartnerPlan(id: string): PartnerPlan | undefined {
  const hit = PARTNER_PLANS.find((p) => p.id === id);
  if (hit) return hit;
  if (id === "professional" || id === "enterprise") {
    return PARTNER_PLANS.find((p) => p.id === "starter");
  }
  return undefined;
}

export function formatPlanPrice(amountPaise: number): string {
  const rupees = amountPaise / 100;
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(rupees);
}
