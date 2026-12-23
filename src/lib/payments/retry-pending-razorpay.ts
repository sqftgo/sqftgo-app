import { apiVerifySubscriptionPayment } from "@/lib/api/services/billing";
import { apiVerifyListingPackPayment } from "@/lib/api/services/listing-plans";
import {
  clearPendingRazorpayCheckout,
  readPendingRazorpayCheckout,
} from "@/lib/payments/pending-razorpay-checkout";

export type RetryPendingResult =
  | { status: "none" }
  | { status: "fulfilled"; kind: string }
  | { status: "failed"; kind: string };

export async function retryPendingRazorpayCheckout(): Promise<RetryPendingResult> {
  const pending = await readPendingRazorpayCheckout();
  if (!pending) return { status: "none" };

  const body = {
    razorpayOrderId: pending.razorpayOrderId,
    razorpayPaymentId: pending.razorpayPaymentId,
    razorpaySignature: pending.razorpaySignature,
  };

  try {
    if (pending.kind === "listing") {
      await apiVerifyListingPackPayment(body);
    } else if (pending.kind === "subscription") {
      await apiVerifySubscriptionPayment(body);
    } else {
      await clearPendingRazorpayCheckout();
      return { status: "failed", kind: String(pending.kind) };
    }
    await clearPendingRazorpayCheckout();
    return { status: "fulfilled", kind: pending.kind };
  } catch {
    return { status: "failed", kind: pending.kind };
  }
}