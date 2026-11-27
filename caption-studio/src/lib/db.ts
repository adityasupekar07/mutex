import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

export type DbUser = {
  id: string;
  name: string;
  email: string;
  password_hash: string;
  created_at: string;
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
