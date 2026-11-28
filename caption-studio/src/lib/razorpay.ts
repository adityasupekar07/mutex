import { getServerEnv } from "@/lib/env";
import {
  getPlanAmountSubunits,
  verifyRazorpayPaymentSignature,
} from "@/lib/razorpay-utils";

export { getPlanAmountSubunits, verifyRazorpayPaymentSignature };

export type RazorpayOrderResponse = {
  id: string;
  entity: "order";
  amount: number;
  amount_paid: number;
  amount_due: number;
  currency: string;
  receipt: string;
  status: "created" | "attempted" | "paid";
  notes?: Record<string, string>;
};

export type RazorpayPaymentResponse = {
  id: string;
  entity: "payment";
  amount: number;
  currency: string;
  status: "created" | "authorized" | "captured" | "refunded" | "failed";
  order_id: string;
  captured?: boolean;
};

export function getRazorpayConfig(): {
  keyId: string;
  keySecret: string;
  currency: "INR" | "USD";
} | null {
  const env = getServerEnv();
  const keyId = env.RAZORPAY_KEY_ID?.trim() ?? "";
  const keySecret = env.RAZORPAY_KEY_SECRET?.trim() ?? "";
  if (!keyId || !keySecret) {
    return null;
  }
  return {
    keyId,
    keySecret,
    currency: env.RAZORPAY_CURRENCY ?? "INR",
  };
}

function buildBasicAuthHeader(keyId: string, keySecret: string): string {
  return `Basic ${Buffer.from(`${keyId}:${keySecret}`).toString("base64")}`;
}

export async function createRazorpayOrder(input: {
  userId: string;
  planId: "pro" | "studio";
}): Promise<{
  order: RazorpayOrderResponse;
  keyId: string;
  currency: "INR" | "USD";
  amount: number;
}> {
  const config = getRazorpayConfig();
  if (!config) {
    throw new Error(
      "Razorpay is not configured. Set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in .env.local."
    );
  }

  const amount = getPlanAmountSubunits(input.planId, config.currency);
  const receipt = `cs_${input.planId}_${Date.now()}`.slice(0, 40);

  const res = await fetch("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: buildBasicAuthHeader(config.keyId, config.keySecret),
    },
    body: JSON.stringify({
      amount,
      currency: config.currency,
      receipt,
      notes: {
        userId: input.userId,
        planId: input.planId,
      },
    }),
  });

  if (!res.ok) {
    const errBody = await res.text().catch(() => "");
    throw new Error(
      `Failed to create Razorpay order (${res.status}): ${errBody || res.statusText}`
    );
  }

  const order = (await res.json()) as RazorpayOrderResponse;
  return {
    order,
    keyId: config.keyId,
    currency: config.currency,
    amount,
  };
}

export async function fetchRazorpayOrder(
  orderId: string
): Promise<RazorpayOrderResponse> {
  const config = getRazorpayConfig();
  if (!config) {
    throw new Error(
      "Razorpay is not configured. Set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in .env.local."
    );
  }

  const res = await fetch(
    `https://api.razorpay.com/v1/orders/${encodeURIComponent(orderId)}`,
    {
      method: "GET",
      headers: {
        Authorization: buildBasicAuthHeader(config.keyId, config.keySecret),
      },
    }
  );

  if (!res.ok) {
    throw new Error(`Unable to verify Razorpay order (${res.status}).`);
  }

  return (await res.json()) as RazorpayOrderResponse;
}

export async function fetchRazorpayPayment(
  paymentId: string
): Promise<RazorpayPaymentResponse> {
  const config = getRazorpayConfig();
  if (!config) {
    throw new Error(
      "Razorpay is not configured. Set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in .env.local."
    );
  }

  const res = await fetch(
    `https://api.razorpay.com/v1/payments/${encodeURIComponent(paymentId)}`,
    {
      method: "GET",
      headers: {
        Authorization: buildBasicAuthHeader(config.keyId, config.keySecret),
      },
    }
  );

  if (!res.ok) {
    throw new Error(`Unable to verify Razorpay payment (${res.status}).`);
  }

  return (await res.json()) as RazorpayPaymentResponse;
}
