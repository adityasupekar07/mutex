import "server-only";
import crypto from "node:crypto";
import { MongoServerError } from "mongodb";
import { getProjectsCollection, getUsersCollection } from "@/lib/mongodb";
import type { CaptionSegment, CaptionStyle } from "@/types/captions";

export type DbUser = {
  id: string;
  name: string;
  email: string;
  password_hash: string;
  created_at: string;
  tokenVersion?: number;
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
  };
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
