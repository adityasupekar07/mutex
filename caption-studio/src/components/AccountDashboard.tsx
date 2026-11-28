"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { SessionUser } from "@/lib/auth";
import type {
  MongoOrderDoc,
  MongoTaskDoc,
  UserPlan,
} from "@/lib/mongodb";
import type { ProjectRecord } from "@/lib/db";
import { PLANS } from "@/lib/plans";

type AccountPayload = {
  user: SessionUser;
  tasks: MongoTaskDoc[];
  projects: ProjectRecord[];
  orders: MongoOrderDoc[];
};

type RazorpayPaymentSuccess = {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
};

type RazorpayCheckoutOptions = {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  prefill?: {
    name?: string;
    email?: string;
  };
  theme?: {
    color?: string;
  };
  modal?: {
    ondismiss?: () => void;
  };
  handler: (response: RazorpayPaymentSuccess) => void | Promise<void>;
};

type RazorpayInstance = {
  open: () => void;
  on: (
    event: "payment.failed",
    handler: (resp: { error?: { description?: string } }) => void
  ) => void;
};

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayCheckoutOptions) => RazorpayInstance;
  }
}

function loadRazorpayCheckoutScript(): Promise<boolean> {
  if (typeof window === "undefined") return Promise.resolve(false);
  if (window.Razorpay) return Promise.resolve(true);

  return new Promise((resolve) => {
    const existing = document.querySelector<HTMLScriptElement>(
      'script[src="https://checkout.razorpay.com/v1/checkout.js"]'
    );
    if (existing) {
      existing.addEventListener("load", () => resolve(Boolean(window.Razorpay)));
      existing.addEventListener("error", () => resolve(false));
      return;
    }

    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(Boolean(window.Razorpay));
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export default function AccountDashboard() {
  const [data, setData] = useState<AccountPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [nameInput, setNameInput] = useState("");
  const [editingName, setEditingName] = useState(false);
  const [savingName, setSavingName] = useState(false);
  const [buyingPlan, setBuyingPlan] = useState<UserPlan | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function refreshAccount() {
    const res = await fetch("/api/account");
    if (!res.ok) {
      setError("Unable to load account details.");
      return;
    }
    const payload = (await res.json()) as AccountPayload;
    setData(payload);
    setNameInput(payload.user.name);
  }

  useEffect(() => {
    let active = true;
    fetch("/api/account")
      .then(async (res) => {
        if (!active) return;
        if (!res.ok) {
          setError("Unable to load account details.");
          return;
        }
        const payload = (await res.json()) as AccountPayload;
        if (!active) return;
        setData(payload);
        setNameInput(payload.user.name);
      })
      .catch(() => {
        if (active) setError("Network error while loading account.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  async function handleUpdateName(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!nameInput.trim() || savingName) return;
    setError("");
    setMessage("");
    setSavingName(true);

    try {
      const res = await fetch("/api/account", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: nameInput.trim() }),
      });
      const json = (await res.json()) as {
        user?: SessionUser;
        error?: string;
      };
      if (!res.ok || !json.user) {
        setError(json.error ?? "Failed to update name.");
        return;
      }
      setData((prev) => (prev ? { ...prev, user: json.user! } : prev));
      setEditingName(false);
      setMessage("Profile name updated.");
    } catch {
      setError("Network error while updating profile.");
    } finally {
      setSavingName(false);
    }
  }

  async function handleBuyPlan(planId: "pro" | "studio") {
    if (buyingPlan) return;
    setError("");
    setMessage("");
    setBuyingPlan(planId);

    try {
      const orderRes = await fetch("/api/payments/razorpay/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planId }),
      });

      const orderJson = (await orderRes.json()) as {
        orderId?: string;
        amount?: number;
        currency?: string;
        keyId?: string;
        planName?: string;
        creditsAdded?: number;
        prefill?: { name?: string; email?: string };
        error?: string;
      };

      if (
        !orderRes.ok ||
        !orderJson.orderId ||
        !orderJson.keyId ||
        !orderJson.amount ||
        !orderJson.currency
      ) {
        setError(orderJson.error ?? "Unable to start Razorpay checkout.");
        setBuyingPlan(null);
        return;
      }

      const loaded = await loadRazorpayCheckoutScript();
      if (!loaded || !window.Razorpay) {
        setError("Failed to load Razorpay Checkout. Please check your connection.");
        setBuyingPlan(null);
        return;
      }

      const rzp = new window.Razorpay({
        key: orderJson.keyId,
        amount: orderJson.amount,
        currency: orderJson.currency,
        name: "Caption Studio",
        description: `${orderJson.planName ?? PLANS[planId].name} (+${orderJson.creditsAdded ?? PLANS[planId].creditsAdded} credits)`,
        order_id: orderJson.orderId,
        prefill: orderJson.prefill,
        theme: { color: "#111111" },
        modal: {
          ondismiss: () => {
            setBuyingPlan(null);
          },
        },
        handler: async (paymentResp) => {
          try {
            const verifyRes = await fetch("/api/payments/razorpay/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                planId,
                ...paymentResp,
              }),
            });

            const verifyJson = (await verifyRes.json()) as {
              order?: MongoOrderDoc;
              error?: string;
            };

            if (!verifyRes.ok || !verifyJson.order) {
              setError(verifyJson.error ?? "Payment verification failed.");
              return;
            }

            setMessage(
              `Payment successful! Upgraded to ${PLANS[planId].name} and added +${verifyJson.order.creditsAdded} credits.`
            );
            await refreshAccount();
          } catch {
            setError("Network error while verifying Razorpay payment.");
          } finally {
            setBuyingPlan(null);
          }
        },
      });

      rzp.on("payment.failed", (resp) => {
        setError(resp.error?.description ?? "Razorpay payment failed.");
        setBuyingPlan(null);
      });

      rzp.open();
    } catch {
      setError("Network error while starting Razorpay checkout.");
      setBuyingPlan(null);
    }
  }

  if (loading) {
    return (
      <div className="rounded-2xl border border-neutral-300/70 bg-transparent p-8 text-sm text-neutral-600">
        Loading account, credits, and task history...
      </div>
    );
  }

  if (!data) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50/80 p-6 text-sm text-red-700">
        {error || "Unable to load account."}
      </div>
    );
  }

  const { user, tasks, projects, orders } = data;

  return (
    <div className="space-y-8">
      {message && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/85 px-4 py-3 text-sm font-medium text-emerald-800">
          {message}
        </div>
      )}
      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50/85 px-4 py-3 text-sm font-medium text-red-700"
        >
          {error}
        </div>
      )}

      {/* Transparent Profile Card */}
      <section className="mx-auto max-w-2xl rounded-3xl border border-neutral-300/75 bg-transparent p-7 sm:p-9">
        <div className="flex flex-col items-center text-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={user.avatarUrl || "/profile-logo.jpg"}
            alt={user.name}
            className="h-24 w-24 rounded-full border-4 border-white/80 bg-white object-cover shadow-md"
          />

          <h2 className="mt-4 text-2xl font-bold tracking-tight text-[#111111]">
            {user.name}
          </h2>
          <p className="mt-1 text-sm text-neutral-600">
            {PLANS[user.plan]?.name ?? user.plan} Plan ·{" "}
            {user.authProvider === "google"
              ? "Google Account"
              : user.authProvider === "both"
                ? "Google + Email"
                : "Email Account"}
          </p>

          {/* 4-Column Stats Row */}
          <div className="mt-6 grid w-full grid-cols-4 gap-3 border-y border-neutral-300/60 py-4">
            <div>
              <p className="text-lg font-bold text-[#111111]">{user.credits}</p>
              <p className="text-[11px] text-neutral-500">Credits</p>
            </div>
            <div>
              <p className="text-lg font-bold text-[#111111]">{tasks.length}</p>
              <p className="text-[11px] text-neutral-500">Tasks</p>
            </div>
            <div>
              <p className="text-lg font-bold text-[#111111]">
                {projects.length}
              </p>
              <p className="text-[11px] text-neutral-500">Saved Cuts</p>
            </div>
            <div>
              <p className="text-lg font-bold text-[#111111]">
                {orders.length}
              </p>
              <p className="text-[11px] text-neutral-500">Orders</p>
            </div>
          </div>

          {/* 3 Transparent Pill Action Buttons */}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/dashboard"
              className="rounded-full border border-neutral-300/80 bg-transparent px-5 py-2 text-xs font-semibold text-[#111111] transition hover:border-neutral-800"
            >
              Open Studio
            </Link>
            <button
              type="button"
              onClick={() => setEditingName((prev) => !prev)}
              className="rounded-full border border-neutral-300/80 bg-transparent px-5 py-2 text-xs font-semibold text-[#111111] transition hover:border-neutral-800"
            >
              {editingName ? "Cancel Edit" : "Edit Name"}
            </button>
            <a
              href="#plans-section"
              className="rounded-full border border-neutral-300/80 bg-transparent px-5 py-2 text-xs font-semibold text-[#111111] transition hover:border-neutral-800"
            >
              Buy Credits
            </a>
          </div>
        </div>

        {editingName && (
          <form
            onSubmit={handleUpdateName}
            className="mt-6 flex flex-wrap items-end gap-3 rounded-2xl border border-neutral-300/70 bg-transparent p-4"
          >
            <div className="min-w-[200px] flex-1">
              <label
                htmlFor="account-name"
                className="mb-1.5 block font-mono text-[10px] font-semibold tracking-wider text-neutral-600 uppercase"
              >
                Display Name
              </label>
              <input
                id="account-name"
                type="text"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                className="w-full rounded-xl border border-neutral-300/80 bg-transparent px-3.5 py-2 text-sm text-[#111111] outline-none transition focus:border-neutral-800"
              />
            </div>
            <button
              type="submit"
              disabled={savingName || !nameInput.trim()}
              className="rounded-full bg-neutral-800 px-5 py-2 text-xs font-semibold text-white transition hover:bg-neutral-700 disabled:opacity-50"
            >
              {savingName ? "Saving..." : "Save"}
            </button>
          </form>
        )}

        {/* About & Account Metadata */}
        <div className="mt-6 border-t border-neutral-300/60 pt-5 text-left">
          <h3 className="text-sm font-bold text-[#111111]">About</h3>
          <p className="mt-1.5 text-xs leading-relaxed text-neutral-700">
            Caption Studio creator workspace with MongoDB-backed task history,
            atomic credits (Transcribe: 2 credits, MP4 Export: 1 credit), and
            saved caption styles synced across sessions.
          </p>
          <div className="mt-4 space-y-1 font-mono text-[11px] text-neutral-600">
            <p>Email: {user.email}</p>
            <p>
              Member since:{" "}
              {new Date(user.createdAt).toLocaleDateString()}
            </p>
          </div>
        </div>
      </section>

      {/* Buy Plans */}
      <section id="plans-section">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-mono text-xs font-semibold tracking-widest text-neutral-500 uppercase">
            Plans &amp; Top-Up Credits
          </h2>
          <span className="font-mono text-[11px] text-neutral-500">
            Instant credit delivery
          </span>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {(["free", "pro", "studio"] as const).map((planId) => {
            const plan = PLANS[planId];
            const isCurrent = user.plan === plan.id;
            return (
              <div
                key={plan.id}
                className={`flex flex-col justify-between rounded-2xl border p-5 ${
                  plan.id === "pro"
                    ? "border-neutral-800 bg-white/35"
                    : "border-neutral-300/70 bg-transparent"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-bold text-[#111111]">
                      {plan.name}
                    </h3>
                    {isCurrent && (
                      <span className="rounded-full bg-neutral-800 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-white uppercase">
                        Active
                      </span>
                    )}
                  </div>
                  <p className="mt-2 text-2xl font-bold text-[#111111]">
                    {plan.priceLabel}
                    {plan.id !== "free" && (
                      <span className="ml-1.5 text-xs font-medium text-neutral-500">
                        / +{plan.creditsAdded} credits
                      </span>
                    )}
                  </p>
                  <p className="mt-1.5 text-xs text-neutral-600">
                    {plan.description}
                  </p>
                  <ul className="mt-4 space-y-1.5 text-xs text-neutral-700">
                    {plan.features.map((feat) => (
                      <li key={feat} className="flex items-center gap-2">
                        <span className="text-emerald-600">✓</span>
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {plan.id !== "free" ? (
                  <button
                    type="button"
                    onClick={() => void handleBuyPlan(plan.id as "pro" | "studio")}
                    disabled={buyingPlan === plan.id}
                    className="mt-5 w-full rounded-full bg-neutral-800 px-4 py-2 text-xs font-semibold text-white transition hover:bg-neutral-700 disabled:opacity-50"
                  >
                    {buyingPlan === plan.id
                      ? "Processing..."
                      : `Buy ${plan.name} (+${plan.creditsAdded} credits)`}
                  </button>
                ) : (
                  <div className="mt-5 rounded-full border border-neutral-300/80 px-4 py-2 text-center text-xs font-medium text-neutral-500">
                    Included on signup
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Previous Tasks History & Saved Projects */}
      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <section className="rounded-2xl border border-neutral-300/70 bg-transparent p-5">
          <div className="flex items-center justify-between border-b border-neutral-300/60 pb-3">
            <h2 className="text-sm font-semibold text-[#111111]">
              Previous Tasks &amp; Activity ({tasks.length})
            </h2>
            <span className="font-mono text-[10px] text-neutral-500 uppercase">
              MongoDB History
            </span>
          </div>

          {tasks.length === 0 ? (
            <p className="mt-4 text-xs text-neutral-500">
              No tasks recorded yet. Transcribe or export a video in the studio to
              see your history here.
            </p>
          ) : (
            <div className="mt-3 max-h-80 space-y-2.5 overflow-y-auto pr-1">
              {tasks.map((task) => (
                <div
                  key={task.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-neutral-300/70 px-3.5 py-2.5"
                >
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-[#111111]">
                      {task.title}
                    </p>
                    <p className="mt-0.5 font-mono text-[10px] text-neutral-500">
                      {task.type.toUpperCase()}
                      {typeof task.segmentsCount === "number"
                        ? ` · ${task.segmentsCount} cues`
                        : ""}
                      {" · "}
                      {new Date(task.createdAt).toLocaleString()}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <span
                      className={`inline-block rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold uppercase ${
                        task.status === "completed"
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-red-50 text-red-700"
                      }`}
                    >
                      {task.status}
                    </span>
                    <p className="mt-0.5 font-mono text-[10px] text-neutral-500">
                      {task.creditsUsed > 0 ? `-${task.creditsUsed} cr` : "Free"}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-neutral-300/70 bg-transparent p-5">
          <div className="flex items-center justify-between border-b border-neutral-300/60 pb-3">
            <h2 className="text-sm font-semibold text-[#111111]">
              Purchases &amp; Saved Cuts
            </h2>
            <span className="font-mono text-[10px] text-neutral-500 uppercase">
              {orders.length} orders · {projects.length} cuts
            </span>
          </div>

          <div className="mt-3 space-y-2.5">
            {orders.map((order) => (
              <div
                key={order.id}
                className="flex items-center justify-between rounded-xl border border-emerald-200/80 bg-emerald-50/40 px-3.5 py-2.5 text-xs"
              >
                <div>
                  <p className="font-semibold text-[#111111]">
                    {PLANS[order.planId]?.name ?? order.planId} (+{order.creditsAdded} cr)
                  </p>
                  <p className="font-mono text-[10px] text-neutral-500">
                    {new Date(order.createdAt).toLocaleString()}
                  </p>
                </div>
                <span className="font-mono font-semibold text-emerald-800">
                  {order.currency === "USD" ? "$" : "₹"}
                  {(order.amountCents / 100).toFixed(2)}
                </span>
              </div>
            ))}

            {projects.slice(0, 6).map((proj) => (
              <div
                key={proj.id}
                className="flex items-center justify-between rounded-xl border border-neutral-300/70 px-3.5 py-2.5 text-xs"
              >
                <div className="min-w-0">
                  <p className="truncate font-semibold text-[#111111]">
                    {proj.title}
                  </p>
                  <p className="font-mono text-[10px] text-neutral-500">
                    {proj.segments.length} cues · Updated{" "}
                    {new Date(proj.updatedAt).toLocaleDateString()}
                  </p>
                </div>
                <Link
                  href="/dashboard"
                  className="shrink-0 font-mono text-[10px] font-semibold text-[#111111] underline"
                >
                  Open
                </Link>
              </div>
            ))}

            {orders.length === 0 && projects.length === 0 && (
              <p className="text-xs text-neutral-500">
                No orders or saved projects yet.
              </p>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
