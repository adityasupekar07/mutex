import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import {
  listProjectsByUser,
  listUserOrders,
  listUserTasks,
  updateUserName,
} from "@/lib/db";
import { toErrorResponse } from "@/lib/errors/http";
import { runWithRequestContext } from "@/lib/logger";
import { checkRateLimit } from "@/lib/rate-limit";
import { verifyTrustedOrigin } from "@/lib/security/origin";
import { updateAccountSchema } from "@/lib/validation/schemas";

export async function GET(req: Request) {
  return runWithRequestContext(req, async () => {
    try {
      const user = await getCurrentUser();
      if (!user) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }

      const [tasks, projects, orders] = await Promise.all([
        listUserTasks(user.id),
        listProjectsByUser(user.id),
        listUserOrders(user.id),
      ]);

      return NextResponse.json({ user, tasks, projects, orders });
    } catch (error) {
      return toErrorResponse(error, "Unable to load account details.");
    }
  });
}

export async function PATCH(req: Request) {
  return runWithRequestContext(req, async () => {
    try {
      const originErr = verifyTrustedOrigin(req);
      if (originErr) return originErr;

      const user = await getCurrentUser();
      if (!user) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }

      const rl = checkRateLimit(`account:${user.id}`, 20, 10 * 60 * 1000);
      if (!rl.allowed) {
        return NextResponse.json(
          { error: "Too many account updates. Please wait a moment." },
          { status: 429, headers: { "Retry-After": String(rl.retryAfterSeconds) } }
        );
      }

      const parsed = updateAccountSchema.safeParse(
        await req.json().catch(() => null)
      );
      if (!parsed.success) {
        return NextResponse.json(
          { error: parsed.error.issues[0]?.message ?? "Invalid account payload." },
          { status: 400 }
        );
      }

      const updated = await updateUserName(user.id, parsed.data.name);
      if (!updated) {
        return NextResponse.json({ error: "Account not found." }, { status: 404 });
      }

      return NextResponse.json({
        user: {
          ...user,
          name: updated.name,
        },
      });
    } catch (error) {
      return toErrorResponse(error, "Unable to update account.");
    }
  });
}
