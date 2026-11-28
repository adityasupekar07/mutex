import "server-only";
import { MongoClient, type Collection, type Db } from "mongodb";
import { getServerEnv } from "@/lib/env";
import type { CaptionSegment, CaptionStyle } from "@/types/captions";

export type UserPlan = "free" | "pro" | "studio";
export type AuthProvider = "password" | "google" | "both";

export type MongoUserDoc = {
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
};

export type MongoProjectDoc = {
  id: string;
  userId: string;
  title: string;
  segments: CaptionSegment[];
  style: CaptionStyle;
  createdAt: string;
  updatedAt: string;
};

export type TaskType = "transcribe" | "export" | "project_save";
export type TaskStatus = "completed" | "failed";

export type MongoTaskDoc = {
  id: string;
  userId: string;
  type: TaskType;
  title: string;
  videoName?: string;
  durationSeconds?: number;
  segmentsCount?: number;
  creditsUsed: number;
  status: TaskStatus;
  createdAt: string;
};

export type MongoOrderDoc = {
  id: string;
  userId: string;
  planId: UserPlan;
  amountCents: number;
  creditsAdded: number;
  idempotencyKey: string;
  status: "completed";
  createdAt: string;
};

declare global {
  var __captionStudioMongoClientPromise: Promise<MongoClient> | undefined;
  var __captionStudioMongoIndexesPromise: Promise<void> | undefined;
}

function getMongoUri(): string {
  return getServerEnv().resolvedMongoUri;
}

function getMongoDbName(): string {
  return getServerEnv().MONGODB_DB;
}

async function getClient(): Promise<MongoClient> {
  if (!globalThis.__captionStudioMongoClientPromise) {
    const client = new MongoClient(getMongoUri(), {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
    });
    globalThis.__captionStudioMongoClientPromise = client.connect();
  }
  return globalThis.__captionStudioMongoClientPromise;
}

async function ensureIndexes(db: Db): Promise<void> {
  if (!globalThis.__captionStudioMongoIndexesPromise) {
    globalThis.__captionStudioMongoIndexesPromise = Promise.all([
      db.collection("users").createIndex({ email: 1 }, { unique: true }),
      db.collection("users").createIndex({ id: 1 }, { unique: true }),
      db
        .collection("users")
        .createIndex({ googleId: 1 }, { unique: true, sparse: true }),
      db
        .collection("projects")
        .createIndex({ id: 1, userId: 1 }, { unique: true }),
      db.collection("projects").createIndex({ userId: 1, updatedAt: -1 }),
      db.collection("tasks").createIndex({ id: 1, userId: 1 }, { unique: true }),
      db.collection("tasks").createIndex({ userId: 1, createdAt: -1 }),
      db
        .collection("orders")
        .createIndex({ userId: 1, idempotencyKey: 1 }, { unique: true }),
      db.collection("orders").createIndex({ userId: 1, createdAt: -1 }),
    ]).then(() => undefined);
  }
  return globalThis.__captionStudioMongoIndexesPromise;
}

/**
 * Returns the connected MongoDB database instance with required indexes ensured.
 */
export async function getMongoDb(): Promise<Db> {
  const client = await getClient();
  const db = client.db(getMongoDbName());
  await ensureIndexes(db);
  return db;
}

export async function getUsersCollection(): Promise<Collection<MongoUserDoc>> {
  const db = await getMongoDb();
  return db.collection<MongoUserDoc>("users");
}

export async function getProjectsCollection(): Promise<
  Collection<MongoProjectDoc>
> {
  const db = await getMongoDb();
  return db.collection<MongoProjectDoc>("projects");
}

export async function getTasksCollection(): Promise<Collection<MongoTaskDoc>> {
  const db = await getMongoDb();
  return db.collection<MongoTaskDoc>("tasks");
}

export async function getOrdersCollection(): Promise<
  Collection<MongoOrderDoc>
> {
  const db = await getMongoDb();
  return db.collection<MongoOrderDoc>("orders");
}
