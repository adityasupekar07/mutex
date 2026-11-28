import "server-only";
import crypto from "node:crypto";
import { MongoServerError } from "mongodb";
import {
  getProjectsCollection,
  getUsersCollection,
  type AuthProvider,
  type UserPlan,
} from "@/lib/mongodb";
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

export async function findUserById(
  id: string
): Promise<Omit<DbUser, "password_hash"> | null> {
  const users = await getUsersCollection();
  const doc = await users.findOne(
    { id },
    { projection: { _id: 0, password_hash: 0 } }
  );
  return doc ?? null;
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
          ...(input.avatarUrl ? { avatarUrl: input.avatarUrl } : {}),
          ...(existing.plan ? {} : { plan: "free" as UserPlan }),
          ...(typeof existing.credits === "number" ? {} : { credits: 10 }),
        },
      },
      { returnDocument: "after", projection: { _id: 0 } }
    );

    if (updated) return updated;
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
  };

  await users.insertOne(newUser);
  return newUser;
}

export async function incrementUserTokenVersion(userId: string): Promise<void> {
  const users = await getUsersCollection();
  await users.updateOne({ id: userId }, { $inc: { tokenVersion: 1 } });
}

export async function listProjectsByUser(
  userId: string
): Promise<ProjectRecord[]> {
  const projects = await getProjectsCollection();
  return projects
    .find({ userId }, { projection: { _id: 0 } })
    .sort({ updatedAt: -1 })
    .toArray();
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
  return newDoc;
}

export async function deleteProject(
  id: string,
  userId: string
): Promise<boolean> {
  const projects = await getProjectsCollection();
  const result = await projects.deleteOne({ id, userId });
  return result.deletedCount > 0;
}
