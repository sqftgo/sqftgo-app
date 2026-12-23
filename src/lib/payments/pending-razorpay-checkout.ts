import AsyncStorage from "@react-native-async-storage/async-storage";

export type PendingRazorpayKind = "listing" | "subscription";

export type PendingRazorpayCheckout = {
  kind: PendingRazorpayKind;
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
  savedAt: string;
};

const STORAGE_KEY = "@sqftgo/pending_razorpay_checkout_v1";

export async function savePendingRazorpayCheckout(
  entry: Omit<PendingRazorpayCheckout, "savedAt">,
) {
  const payload: PendingRazorpayCheckout = { ...entry, savedAt: new Date().toISOString() };
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(payload)).catch(() => {});
}

export async function clearPendingRazorpayCheckout() {
  await AsyncStorage.removeItem(STORAGE_KEY).catch(() => {});
}

export async function readPendingRazorpayCheckout(): Promise<PendingRazorpayCheckout | null> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PendingRazorpayCheckout;
    if (
      !parsed?.kind ||
      !parsed.razorpayOrderId ||
      !parsed.razorpayPaymentId ||
      !parsed.razorpaySignature
    ) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function pendingFromRazorpaySuccess(
  kind: PendingRazorpayKind,
  response: {
    razorpay_order_id: string;
    razorpay_payment_id: string;
    razorpay_signature: string;
  },
): Omit<PendingRazorpayCheckout, "savedAt"> {
  return {
    kind,
    razorpayOrderId: response.razorpay_order_id,
    razorpayPaymentId: response.razorpay_payment_id,
    razorpaySignature: response.razorpay_signature,
  };
}