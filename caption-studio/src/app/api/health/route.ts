import { NextResponse } from "next/server";
import { getLogger, runWithRequestContext } from "@/lib/logger";
import { getMongoDb } from "@/lib/mongodb";

/**
 * Liveness (`?probe=live`) and Readiness (`GET /api/health`) endpoint.
 * Never exposes connection URIs, hostnames, or internal topology.
 */
export async function GET(req: Request) {
  return runWithRequestContext(req, async () => {
    const url = new URL(req.url);
    const probe = url.searchParams.get("probe");

    if (probe === "live") {
      return NextResponse.json({ status: "ok" }, { status: 200 });
    }

    try {
      const db = await getMongoDb();
      await db.command({ ping: 1 });
      return NextResponse.json(
        {
          status: "ok",
          checks: { database: "ok" },
        },
        { status: 200 }
      );
    } catch (error) {
      getLogger().error(
        { err: error instanceof Error ? error.message : String(error) },
        "Readiness check failed: database unavailable"
      );
      return NextResponse.json(
        {
          status: "degraded",
          checks: { database: "unavailable" },
        },
        { status: 503 }
      );
    }
  });
}
