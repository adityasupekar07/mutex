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

export default function AccountDashboard() {
  const [data, setData] = useState<AccountPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [nameInput, setNameInput] = useState("");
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
      const res = await fetch("/api/plans/purchase", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          planId,
          idempotencyKey: crypto.randomUUID(),
        }),
      });
      const json = (await res.json()) as {
        plan?: UserPlan;
        credits?: number;
        order?: MongoOrderDoc;
        error?: string;
      };
      if (!res.ok || !json.order) {
        setError(json.error ?? "Unable to complete plan upgrade.");
        return;
      }

      setMessage(
        `Upgraded to ${PLANS[planId].name}! Added +${json.order.creditsAdded} credits.`
      );
      await refreshAccount();
    } catch {
      setError("Network error while upgrading plan.");
    } finally {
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

      {/* Profile + Credits Summary */}
      <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
        <section className="rounded-2xl border border-neutral-300/70 bg-transparent p-6">
          <div className="flex items-center justify-between gap-4 border-b border-neutral-300/60 pb-4">
            <div className="flex items-center gap-3.5">
              {user.avatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={user.avatarUrl}
                  alt={user.name}
                  className="h-12 w-12 rounded-full border border-neutral-300 object-cover"
                />
              ) : (
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-neutral-800 font-mono text-base font-bold text-white">
                  {user.name.slice(0, 2).toUpperCase()}
                </span>
              )}
              <div>
                <h2 className="text-lg font-bold text-[#111111]">
                  {user.name}
                </h2>
                <p className="text-xs text-neutral-600">{user.email}</p>
              </div>
            </div>

            <span className="rounded-full border border-neutral-300 px-3 py-1 font-mono text-[10px] font-semibold uppercase text-neutral-700">
              {user.authProvider === "google"
                ? "Google Auth"
                : user.authProvider === "both"
                  ? "Google + Email"
                  : "Email Auth"}
            </span>
          </div>

          <form onSubmit={handleUpdateName} className="mt-5 flex flex-wrap items-end gap-3">
            <div className="min-w-[220px] flex-1">
              <label
                htmlFor="account-name"
                className="mb-1.5 block font-mono text-[10px] font-semibold tracking-wider text-neutral-500 uppercase"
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
              {savingName ? "Saving..." : "Save Name"}
            </button>
          </form>
        </section>

        <section className="flex flex-col justify-between rounded-2xl border border-neutral-300/70 bg-transparent p-6">
          <div className="flex items-start justify-between">
            <div>
              <p className="font-mono text-[10px] font-semibold tracking-wider text-neutral-500 uppercase">
                Current Plan &amp; Balance
              </p>
              <p className="mt-2 text-3xl font-bold tracking-tight text-[#111111]">
                {user.credits}{" "}
                <span className="text-base font-medium text-neutral-500">
                  credits
                </span>
              </p>
            </div>
            <span className="rounded-full border border-emerald-300 bg-emerald-50/80 px-3 py-1 font-mono text-xs font-bold text-emerald-800 uppercase">
              {PLANS[user.plan]?.name ?? user.plan}
            </span>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-neutral-300/60 pt-4 text-xs text-neutral-600">
            <span>Transcribe: 2 credits · Export MP4: 1 credit</span>
            <Link
              href="/dashboard"
              className="font-semibold text-[#111111] underline underline-offset-4"
            >
              Open Studio →
            </Link>
          </div>
        </section>
      </div>

      {/* Buy Plans */}
      <section>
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
                  ${(order.amountCents / 100).toFixed(2)}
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
