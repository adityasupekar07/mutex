import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { MongoClient } from "mongodb";

function loadEnvLocal() {
  const envPath = path.join(process.cwd(), ".env.local");
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    const val = trimmed.slice(eq + 1).trim();
    if (!(key in process.env)) {
      process.env[key] = val;
    }
  }
}

async function main() {
  loadEnvLocal();

  const sqlitePath = path.join(process.cwd(), "data", "caption-studio.db");
  if (!fs.existsSync(sqlitePath)) {
    console.log("No SQLite database found at data/caption-studio.db; skipping.");
    return;
  }

  const mongoUri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017";
  const mongoDbName = process.env.MONGODB_DB || "caption_studio";

  const sqlite = new DatabaseSync(sqlitePath, { readOnly: true });
  const client = new MongoClient(mongoUri, { serverSelectionTimeoutMS: 5000 });
  await client.connect();

  try {
    const db = client.db(mongoDbName);
    const usersCol = db.collection("users");
    const projectsCol = db.collection("projects");

    await Promise.all([
      usersCol.createIndex({ email: 1 }, { unique: true }),
      usersCol.createIndex({ id: 1 }, { unique: true }),
      projectsCol.createIndex({ id: 1, userId: 1 }, { unique: true }),
      projectsCol.createIndex({ userId: 1, updatedAt: -1 }),
    ]);

    const userRows = sqlite
      .prepare("SELECT id, name, email, password_hash, created_at FROM users")
      .all();

    let usersInserted = 0;
    for (const row of userRows) {
      const res = await usersCol.updateOne(
        { id: String(row.id) },
        {
          $setOnInsert: {
            id: String(row.id),
            name: String(row.name),
            email: String(row.email).toLowerCase().trim(),
            password_hash: String(row.password_hash),
            created_at: String(row.created_at),
          },
        },
        { upsert: true }
      );
      if (res.upsertedCount > 0) usersInserted += 1;
    }

    const projectRows = sqlite
      .prepare(
        "SELECT id, user_id, title, segments_json, style_json, created_at, updated_at FROM projects"
      )
      .all();

    let projectsInserted = 0;
    for (const row of projectRows) {
      const res = await projectsCol.updateOne(
        { id: String(row.id), userId: String(row.user_id) },
        {
          $setOnInsert: {
            id: String(row.id),
            userId: String(row.user_id),
            title: String(row.title),
            segments: JSON.parse(String(row.segments_json)),
            style: JSON.parse(String(row.style_json)),
            createdAt: String(row.created_at),
            updatedAt: String(row.updated_at),
          },
        },
        { upsert: true }
      );
      if (res.upsertedCount > 0) projectsInserted += 1;
    }

    console.log(
      `Migration complete: ${userRows.length} SQLite users (${usersInserted} inserted), ${projectRows.length} SQLite projects (${projectsInserted} inserted).`
    );
  } finally {
    sqlite.close();
    await client.close();
  }
}

main().catch((err) => {
  console.error("SQLite-to-Mongo migration failed:", err);
  process.exit(1);
});
