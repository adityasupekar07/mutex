import { describe, expect, it } from "vitest";
import {
  ConflictError,
  ForbiddenError,
  normalizeError,
  ValidationError,
} from "@/lib/errors";
import { verifyVideoUpload } from "@/lib/security/file-signature";
import {
  loginSchema,
  projectIdSchema,
  purchasePlanSchema,
  registerSchema,
  saveProjectSchema,
  updateAccountSchema,
} from "@/lib/validation/schemas";

describe("Zod validation schemas", () => {
  it("rejects unexpected fields on loginSchema", () => {
    const res = loginSchema.safeParse({
      email: "user@example.com",
      password: "Password123",
      role: "admin",
    });
    expect(res.success).toBe(false);
  });

  it("rejects short passwords on registerSchema", () => {
    const res = registerSchema.safeParse({
      name: "Alice",
      email: "alice@example.com",
      password: "123",
    });
    expect(res.success).toBe(false);
  });

  it("validates UUID on projectIdSchema", () => {
    expect(projectIdSchema.safeParse("not-a-uuid").success).toBe(false);
    expect(
      projectIdSchema.safeParse("550e8400-e29b-41d4-a716-446655440000").success
    ).toBe(true);
  });

  it("rejects empty segments and invalid hex colors on saveProjectSchema", () => {
    expect(
      saveProjectSchema.safeParse({
        title: "Demo",
        segments: [],
      }).success
    ).toBe(false);

    expect(
      saveProjectSchema.safeParse({
        title: "Demo",
        segments: [{ id: 1, start: 0, end: 1, text: "Hi" }],
        style: { textColor: "red" },
      }).success
    ).toBe(false);
  });

  it("validates account update and plan purchase schemas", () => {
    expect(updateAccountSchema.safeParse({ name: "  " }).success).toBe(false);
    expect(updateAccountSchema.safeParse({ name: "Aditya" }).success).toBe(true);
    expect(
      purchasePlanSchema.safeParse({
        planId: "free",
        idempotencyKey: "12345678",
      }).success
    ).toBe(false);
    expect(
      purchasePlanSchema.safeParse({
        planId: "pro",
        idempotencyKey: "idem-key-12345678",
      }).success
    ).toBe(true);
  });
});

describe("Error normalization", () => {
  it("preserves AppError status codes and public messages", () => {
    expect(normalizeError(new ValidationError("Bad input"))).toEqual({
      statusCode: 400,
      code: "VALIDATION_ERROR",
      publicMessage: "Bad input",
      retryAfterSeconds: undefined,
    });
    expect(normalizeError(new ForbiddenError("Blocked"))).toEqual({
      statusCode: 403,
      code: "FORBIDDEN",
      publicMessage: "Blocked",
      retryAfterSeconds: undefined,
    });
    expect(normalizeError(new ConflictError("Exists"))).toEqual({
      statusCode: 409,
      code: "CONFLICT",
      publicMessage: "Exists",
      retryAfterSeconds: undefined,
    });
  });

  it("masks unexpected internal errors", () => {
    const res = normalizeError(
      new Error("MongoServerError: E11000 mongodb://secret-host"),
      "Safe fallback"
    );
    expect(res).toEqual({
      statusCode: 500,
      code: "INTERNAL_ERROR",
      publicMessage: "Safe fallback",
    });
  });
});

describe("Video magic-byte signature verification", () => {
  it("rejects spoofed MP4 payloads without ftyp header", async () => {
    const fakeMp4 = new File([new TextEncoder().encode("not a real mp4 file")], "fake.mp4", {
      type: "video/mp4",
    });
    const res = await verifyVideoUpload(fakeMp4);
    expect(res.ok).toBe(false);
  });

  it("accepts valid MP4 ftyp header", async () => {
    const bytes = new Uint8Array([
      0x00, 0x00, 0x00, 0x18,
      0x66, 0x74, 0x79, 0x70, // ftyp
      0x69, 0x73, 0x6f, 0x6d, // isom
      0x00, 0x00, 0x02, 0x00,
    ]);
    const realMp4 = new File([bytes], "clip.mp4", { type: "video/mp4" });
    const res = await verifyVideoUpload(realMp4);
    expect(res).toEqual({ ok: true, ext: ".mp4" });
  });

  it("accepts valid WebM EBML header", async () => {
    const bytes = new Uint8Array([
      0x1a, 0x45, 0xdf, 0xa3, // EBML
      0x9f, 0x42, 0x86, 0x81,
      0x01, 0x42, 0xf7, 0x81,
    ]);
    const realWebm = new File([bytes], "clip.webm", { type: "video/webm" });
    const res = await verifyVideoUpload(realWebm);
    expect(res).toEqual({ ok: true, ext: ".webm" });
  });
});
