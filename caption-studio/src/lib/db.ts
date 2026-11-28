import "server-only";
import crypto from "node:crypto";
import { MongoServerError } from "mongodb";
import {
  getOrdersCollection,
  getProjectsCollection,
  getTasksCollection,
  getUsersCollection,
  type AuthProvider,
  type MongoOrderDoc,
  type MongoTaskDoc,
  type TaskStatus,
  type TaskType,
  type UserPlan,
} from "@/lib/mongodb";
import { cacheDel, cacheWrap } from "@/lib/cache";
import { PLANS } from "@/lib/plans";
import type { CaptionSegment, CaptionStyle } from "@/types/captions";

export type DbUser = {
  id: string;
  name: string;
  email: string;
  password_hash: string;
  created_at: string;
  tokenVersion?: number;
  avatarUrl?: string;
  authProvider?: AuthProvider;
  googleId?: string;
  plan?: UserPlan;
  credits?: number;
  emailVerified?: boolean;
};

export type ProjectRecord = {
  id: string;
  userId: string;
  title: string;
  segments: CaptionSegment[];
  style: CaptionStyle;
  createdAt: string;
  updatedAt: string;
};

export class DuplicateEmailError extends Error {
  constructor(message = "An account with this email already exists.") {
    super(message);
    this.name = "DuplicateEmailError";
  }
}

export async function findUserByEmail(email: string): Promise<DbUser | null> {
  const users = await getUsersCollection();
  const doc = await users.findOne(
    { email: email.toLowerCase().trim() },
    { projection: { _id: 0 } }
  );
  return doc ?? null;
}

const USER_CACHE_TTL_SECONDS = 30;
const LIST_CACHE_TTL_SECONDS = 60;

export async function findUserById(
  id: string
): Promise<Omit<DbUser, "password_hash"> | null> {
  return cacheWrap(`cs:user:${id}`, USER_CACHE_TTL_SECONDS, async () => {
    const users = await getUsersCollection();
    const doc = await users.findOne(
      { id },
      { projection: { _id: 0, password_hash: 0 } }
    );
    return doc ?? null;
  });
}

export async function createUser(input: {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
}): Promise<Omit<DbUser, "password_hash">> {
  const users = await getUsersCollection();
  const createdAt = new Date().toISOString();
  const normalizedEmail = input.email.toLowerCase().trim();
  const cleanName = input.name.trim();

  try {
    await users.insertOne({
      id: input.id,
      name: cleanName,
      email: normalizedEmail,
      password_hash: input.passwordHash,
      created_at: createdAt,
      tokenVersion: 0,
      authProvider: "password",
      plan: "free",
      credits: 10,
      emailVerified: true,
    });
  } catch (error) {
    if (error instanceof MongoServerError && error.code === 11000) {
      throw new DuplicateEmailError();
    }
    throw error;
  }

  return {
    id: input.id,
    name: cleanName,
    email: normalizedEmail,
    created_at: createdAt,
    tokenVersion: 0,
    authProvider: "password",
    plan: "free",
    credits: 10,
    emailVerified: true,
  };
}

/**
 * Finds or creates a user from a verified Google OAuth profile, linking by email if present.
 */
export async function upsertGoogleUser(input: {
  googleId: string;
  email: string;
  name: string;
  avatarUrl?: string;
}): Promise<DbUser> {
  const users = await getUsersCollection();
  const normalizedEmail = input.email.toLowerCase().trim();
  const cleanName = input.name.trim() || normalizedEmail.split("@")[0] || "Creator";

  const existing = await users.findOne(
    { $or: [{ googleId: input.googleId }, { email: normalizedEmail }] },
    { projection: { _id: 0 } }
  );

  if (existing) {
    const nextProvider: AuthProvider =
      existing.authProvider === "password" || Boolean(existing.password_hash)
        ? "both"
        : "google";

    const updated = await users.findOneAndUpdate(
      { id: existing.id },
      {
        $set: {
          googleId: input.googleId,
          authProvider: nextProvider,
          emailVerified: true,
          ...(input.avatarUrl ? { avatarUrl: input.avatarUrl } : {}),
          ...(existing.plan ? {} : { plan: "free" as UserPlan }),
          ...(typeof existing.credits === "number" ? {} : { credits: 10 }),
        },
      },
      { returnDocument: "after", projection: { _id: 0 } }
    );

    if (updated) {
      await cacheDel(`cs:user:${existing.id}`);
      return updated;
    }
  }

  const newUser: DbUser = {
    id: crypto.randomUUID(),
    name: cleanName,
    email: normalizedEmail,
    password_hash: "",
    created_at: new Date().toISOString(),
    tokenVersion: 0,
    authProvider: "google",
    googleId: input.googleId,
    avatarUrl: input.avatarUrl,
    plan: "free",
    credits: 10,
    emailVerified: true,
  };

  await users.insertOne(newUser);
  return newUser;
}

export async function incrementUserTokenVersion(userId: string): Promise<void> {
  const users = await getUsersCollection();
  await users.updateOne({ id: userId }, { $inc: { tokenVersion: 1 } });
  await cacheDel(`cs:user:${userId}`);
}

export async function listProjectsByUser(
  userId: string
): Promise<ProjectRecord[]> {
  return cacheWrap(`cs:projects:${userId}`, LIST_CACHE_TTL_SECONDS, async () => {
    const projects = await getProjectsCollection();
    return projects
      .find({ userId }, { projection: { _id: 0 } })
      .sort({ updatedAt: -1 })
      .toArray();
  });
}

export async function saveProject(input: {
  id?: string;
  userId: string;
  title: string;
  segments: CaptionSegment[];
  style: CaptionStyle;
}): Promise<ProjectRecord> {
  const projects = await getProjectsCollection();
  const now = new Date().toISOString();
  const cleanTitle = input.title.trim() || "Untitled Project";

  if (input.id) {
    const updated = await projects.findOneAndUpdate(
      { id: input.id, userId: input.userId },
      {
        $set: {
          title: cleanTitle,
          segments: input.segments,
          style: input.style,
          updatedAt: now,
        },
      },
      { returnDocument: "after", projection: { _id: 0 } }
    );

    if (updated) {
      await cacheDel(`cs:projects:${input.userId}`);
      return updated;
    }
  }

  const newDoc: ProjectRecord = {
    id: crypto.randomUUID(),
    userId: input.userId,
    title: cleanTitle,
    segments: input.segments,
    style: input.style,
    createdAt: now,
    updatedAt: now,
  };

  await projects.insertOne(newDoc);
  await cacheDel(`cs:projects:${input.userId}`);
  return newDoc;
}

export async function deleteProject(
  id: string,
  userId: string
): Promise<boolean> {
  const projects = await getProjectsCollection();
  const result = await projects.deleteOne({ id, userId });
  if (result.deletedCount > 0) {
    await cacheDel(`cs:projects:${userId}`);
    return true;
  }
  return false;
}

export async function updateUserName(
  userId: string,
  name: string
): Promise<Omit<DbUser, "password_hash"> | null> {
  const users = await getUsersCollection();
  const updated = await users.findOneAndUpdate(
    { id: userId },
    { $set: { name: name.trim() } },
    { returnDocument: "after", projection: { _id: 0, password_hash: 0 } }
  );
  if (updated) {
    await cacheDel(`cs:user:${userId}`);
  }
  return updated ?? null;
}

/**
 * Atomically deducts credits if the user has at least `cost` credits remaining.
 * Backfills starter credits once for legacy accounts created before credits existed.
 */
export async function deductUserCredits(
  userId: string,
  cost: number
): Promise<{ ok: true; credits: number } | { ok: false; credits: number }> {
  const users = await getUsersCollection();
  await users.updateOne(
    { id: userId, credits: { $exists: false } },
    { $set: { credits: 10, plan: "free" } }
  );

  const updated = await users.findOneAndUpdate(
    { id: userId, credits: { $gte: cost } },
    { $inc: { credits: -cost } },
    { returnDocument: "after", projection: { _id: 0, credits: 1 } }
  );

  if (updated) {
    await cacheDel(`cs:user:${userId}`);
    return { ok: true, credits: updated.credits ?? 0 };
  }

  const current = await users.findOne(
    { id: userId },
    { projection: { _id: 0, credits: 1 } }
  );
  return { ok: false, credits: current?.credits ?? 0 };
}

export async function refundUserCredits(
  userId: string,
  cost: number
): Promise<void> {
  if (cost <= 0) return;
  const users = await getUsersCollection();
  await users.updateOne({ id: userId }, { $inc: { credits: cost } });
  await cacheDel(`cs:user:${userId}`);
}

export async function recordUserTask(input: {
  userId: string;
  type: TaskType;
  title: string;
  videoName?: string;
  durationSeconds?: number;
  segmentsCount?: number;
  creditsUsed: number;
  status: TaskStatus;
}): Promise<MongoTaskDoc> {
  const tasks = await getTasksCollection();
  const doc: MongoTaskDoc = {
    id: crypto.randomUUID(),
    userId: input.userId,
    type: input.type,
    title: input.title,
    ...(input.videoName ? { videoName: input.videoName } : {}),
    ...(typeof input.durationSeconds === "number"
      ? { durationSeconds: input.durationSeconds }
      : {}),
    ...(typeof input.segmentsCount === "number"
      ? { segmentsCount: input.segmentsCount }
      : {}),
    creditsUsed: input.creditsUsed,
    status: input.status,
    createdAt: new Date().toISOString(),
  };
  await tasks.insertOne(doc);
  await cacheDel(`cs:tasks:${input.userId}:40`);
  return doc;
}

export async function listUserTasks(
  userId: string,
  limit = 40
): Promise<MongoTaskDoc[]> {
  return cacheWrap(
    `cs:tasks:${userId}:${limit}`,
    LIST_CACHE_TTL_SECONDS,
    async () => {
      const tasks = await getTasksCollection();
      return tasks
        .find({ userId }, { projection: { _id: 0 } })
        .sort({ createdAt: -1 })
        .limit(limit)
        .toArray();
    }
  );
}

export async function listUserOrders(
  userId: string,
  limit = 20
): Promise<MongoOrderDoc[]> {
  return cacheWrap(
    `cs:orders:${userId}:${limit}`,
    LIST_CACHE_TTL_SECONDS,
    async () => {
      const orders = await getOrdersCollection();
      return orders
        .find({ userId }, { projection: { _id: 0 } })
        .sort({ createdAt: -1 })
        .limit(limit)
        .toArray();
    }
  );
}

/**
 * Grants a plan upgrade and credits idempotently using `(userId, idempotencyKey)` uniqueness.
 */
export async function purchasePlanWithIdempotency(input: {
  userId: string;
  planId: "pro" | "studio";
  idempotencyKey: string;
  amountSubunits?: number;
  currency?: string;
  paymentProvider?: "razorpay" | "direct";
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
}): Promise<{
  order: MongoOrderDoc;
  plan: UserPlan;
  credits: number;
  replayed: boolean;
}> {
  const plan = PLANS[input.planId];
  const orders = await getOrdersCollection();
  const users = await getUsersCollection();

  const existing = await orders.findOne(
    { userId: input.userId, idempotencyKey: input.idempotencyKey },
    { projection: { _id: 0 } }
  );

  if (existing) {
    const userDoc = await users.findOne(
      { id: input.userId },
      { projection: { _id: 0, plan: 1, credits: 1 } }
    );
    return {
      order: existing,
      plan: userDoc?.plan ?? input.planId,
      credits: userDoc?.credits ?? existing.creditsAdded,
      replayed: true,
    };
  }

  const orderDoc: MongoOrderDoc = {
    id: crypto.randomUUID(),
    userId: input.userId,
    planId: plan.id,
    amountCents: input.amountSubunits ?? plan.priceInrPaise,
    ...(input.currency ? { currency: input.currency } : {}),
    ...(input.paymentProvider ? { paymentProvider: input.paymentProvider } : {}),
    ...(input.razorpayOrderId ? { razorpayOrderId: input.razorpayOrderId } : {}),
    ...(input.razorpayPaymentId ? { razorpayPaymentId: input.razorpayPaymentId } : {}),
    creditsAdded: plan.creditsAdded,
    idempotencyKey: input.idempotencyKey,
    status: "completed",
    createdAt: new Date().toISOString(),
  };

  try {
    await orders.insertOne(orderDoc);
  } catch (error) {
    if (error instanceof MongoServerError && error.code === 11000) {
      const replay = await orders.findOne(
        { userId: input.userId, idempotencyKey: input.idempotencyKey },
        { projection: { _id: 0 } }
      );
      const userDoc = await users.findOne(
        { id: input.userId },
        { projection: { _id: 0, plan: 1, credits: 1 } }
      );
      if (replay) {
        return {
          order: replay,
          plan: userDoc?.plan ?? input.planId,
          credits: userDoc?.credits ?? replay.creditsAdded,
          replayed: true,
        };
      }
    }
    throw error;
  }

  await users.updateOne(
    { id: input.userId, credits: { $exists: false } },
    { $set: { credits: 10 } }
  );

  const updatedUser = await users.findOneAndUpdate(
    { id: input.userId },
    {
      $set: { plan: plan.id },
      $inc: { credits: plan.creditsAdded },
    },
    { returnDocument: "after", projection: { _id: 0, plan: 1, credits: 1 } }
  );

  await cacheDel(`cs:user:${input.userId}`, `cs:orders:${input.userId}:20`);

  return {
    order: orderDoc,
    plan: updatedUser?.plan ?? plan.id,
    credits: updatedUser?.credits ?? plan.creditsAdded,
    replayed: false,
  };
}

/**
 * Updates a user's password hash after email OTP verification and invalidates old sessions.
 */
export async function resetUserPasswordByEmail(input: {
  email: string;
  passwordHash: string;
}): Promise<boolean> {
  const users = await getUsersCollection();
  const normalizedEmail = input.email.toLowerCase().trim();
  const existing = await users.findOne(
    { email: normalizedEmail },
    { projection: { _id: 0, id: 1, authProvider: 1 } }
  );
  if (!existing) return false;

  const nextProvider: AuthProvider =
    existing.authProvider === "google"
      ? "both"
      : (existing.authProvider ?? "password");

  await users.updateOne(
    { id: existing.id },
    {
      $set: {
        password_hash: input.passwordHash,
        authProvider: nextProvider,
        emailVerified: true,
      },
      $inc: { tokenVersion: 1 },
    }
  );
  await cacheDel(`cs:user:${existing.id}`);
  return true;
}
