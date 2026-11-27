import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import type { CaptionSegment, CaptionStyle } from "@/types/captions";

export type DbUser = {
  id: string;
  name: string;
  email: string;
  password_hash: string;
  created_at: string;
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

let dbInstance: DatabaseSync | null = null;

function getDb(): DatabaseSync {
  if (dbInstance) return dbInstance;

  const dataDir = path.join(process.cwd(), "data");
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }

  const dbPath = path.join(dataDir, "caption-studio.db");
  const db = new DatabaseSync(dbPath);

  db.exec(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS projects (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      title TEXT NOT NULL,
      segments_json TEXT NOT NULL,
      style_json TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
  `);

  dbInstance = db;
  return db;
}

export function findUserByEmail(email: string): DbUser | null {
  const db = getDb();
  const row = db
    .prepare("SELECT id, name, email, password_hash, created_at FROM users WHERE email = ?")
    .get(email.toLowerCase().trim());

  return (row as DbUser | undefined) ?? null;
}

export function findUserById(id: string): Omit<DbUser, "password_hash"> | null {
  const db = getDb();
  const row = db
    .prepare("SELECT id, name, email, created_at FROM users WHERE id = ?")
    .get(id);

  return (row as Omit<DbUser, "password_hash"> | undefined) ?? null;
}

export function createUser(input: {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
}): Omit<DbUser, "password_hash"> {
  const db = getDb();
  const createdAt = new Date().toISOString();
  const normalizedEmail = input.email.toLowerCase().trim();

  db.prepare(
    "INSERT INTO users (id, name, email, password_hash, created_at) VALUES (?, ?, ?, ?, ?)"
  ).run(input.id, input.name.trim(), normalizedEmail, input.passwordHash, createdAt);

  return {
    id: input.id,
    name: input.name.trim(),
    email: normalizedEmail,
    created_at: createdAt,
  };
}

export function listProjectsByUser(userId: string): ProjectRecord[] {
  const db = getDb();
  const rows = db
    .prepare(
      "SELECT id, user_id, title, segments_json, style_json, created_at, updated_at FROM projects WHERE user_id = ? ORDER BY updated_at DESC"
    )
    .all(userId);

  return rows.map((row) => ({
    id: String(row.id),
    userId: String(row.user_id),
    title: String(row.title),
    segments: JSON.parse(String(row.segments_json)) as CaptionSegment[],
    style: JSON.parse(String(row.style_json)) as CaptionStyle,
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  }));
}

export function saveProject(input: {
  id?: string;
  userId: string;
  title: string;
  segments: CaptionSegment[];
  style: CaptionStyle;
}): ProjectRecord {
  const db = getDb();
  const now = new Date().toISOString();
  const cleanTitle = input.title.trim() || "Untitled Project";
  const segmentsJson = JSON.stringify(input.segments);
  const styleJson = JSON.stringify(input.style);

  if (input.id) {
    const existing = db
      .prepare("SELECT id, created_at FROM projects WHERE id = ? AND user_id = ?")
      .get(input.id, input.userId);

    if (existing) {
      db.prepare(
        "UPDATE projects SET title = ?, segments_json = ?, style_json = ?, updated_at = ? WHERE id = ? AND user_id = ?"
      ).run(cleanTitle, segmentsJson, styleJson, now, input.id, input.userId);

      return {
        id: input.id,
        userId: input.userId,
        title: cleanTitle,
        segments: input.segments,
        style: input.style,
        createdAt: String(existing.created_at),
        updatedAt: now,
      };
    }
  }

  const newId = crypto.randomUUID();
  db.prepare(
    "INSERT INTO projects (id, user_id, title, segments_json, style_json, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)"
  ).run(newId, input.userId, cleanTitle, segmentsJson, styleJson, now, now);

  return {
    id: newId,
    userId: input.userId,
    title: cleanTitle,
    segments: input.segments,
    style: input.style,
    createdAt: now,
    updatedAt: now,
  };
}

export function deleteProject(id: string, userId: string): boolean {
  const db = getDb();
  const result = db
    .prepare("DELETE FROM projects WHERE id = ? AND user_id = ?")
    .run(id, userId);
  return Number(result.changes) > 0;
}
