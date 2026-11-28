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
