import { MongoClient, type Collection, type Db } from "mongodb";
import type { CaptionSegment, CaptionStyle } from "@/types/captions";

export type MongoUserDoc = {
  id: string;
  name: string;
  email: string;
  password_hash: string;
  created_at: string;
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
  const uri = process.env.MONGODB_URI?.trim();
  if (uri) return uri;

  if (process.env.NODE_ENV === "production") {
    throw new Error("MONGODB_URI must be set in production.");
  }

  return "mongodb://127.0.0.1:27017";
}

function getMongoDbName(): string {
  return process.env.MONGODB_DB?.trim() || "caption_studio";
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
