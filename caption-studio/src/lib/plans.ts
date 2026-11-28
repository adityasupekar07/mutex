import type { UserPlan } from "@/lib/mongodb";

export const TASK_COSTS = {
  transcribe: 2,
  export: 1,
  project_save: 0,
} as const;

export type PlanDefinition = {
  id: UserPlan;
  name: string;
  priceCents: number;
  priceInrPaise: number;
  priceLabel: string;
  creditsAdded: number;
  description: string;
  features: string[];
};

export const PLANS: Record<UserPlan, PlanDefinition> = {
  free: {
    id: "free",
    name: "Starter Free",
    priceCents: 0,
    priceInrPaise: 0,
    priceLabel: "₹0",
    creditsAdded: 10,
    description: "Try frame-synced 2–3 word captions and MP4 exports.",
    features: [
      "10 starter credits included",
      "14 studio fonts & drag-and-drop placement",
      "Single-line MP4 burn-in & .SRT export",
    ],
  },
  pro: {
    id: "pro",
    name: "Creator Pro",
    priceCents: 1900,
    priceInrPaise: 49900,
    priceLabel: "₹499",
    creditsAdded: 100,
    description: "Built for weekly Shorts, Reels, and YouTube creators.",
    features: [
      "+100 credits added immediately",
      "50+ AI transcriptions or 100 MP4 exports",
      "Saved project history & priority rendering",
    ],
  },
  studio: {
    id: "studio",
    name: "Studio Max",
    priceCents: 4900,
    priceInrPaise: 149900,
    priceLabel: "₹1,499",
    creditsAdded: 500,
    description: "High-volume captioning & export credits for teams.",
    features: [
      "+500 credits added immediately",
      "Full task audit history & project library",
      "YouTube & Instagram publishing workflows",
    ],
  },
};
