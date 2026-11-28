import { z } from "zod";

export const loginSchema = z
  .object({
    email: z.string().trim().email("Please enter a valid email address.").max(254),
    password: z.string().min(1, "Please enter your password.").max(256),
  })
  .strict();

const sanitizedName = z
  .string()
  .transform((v) => v.replace(/[\r\n\x00-\x1F\x7F]/g, " ").trim())
  .pipe(z.string().min(1, "Please enter your name.").max(100));

export const registerSchema = z
  .object({
    name: sanitizedName,
    email: z.string().trim().email("Please enter a valid email address.").max(254),
    password: z
      .string()
      .min(6, "Password must contain at least 6 characters.")
      .max(256),
  })
  .strict();

const fontFamilyEnum = z.enum([
  "sans",
  "serif",
  "mono",
  "display",
  "modern",
  "hand",
  "anton",
  "oswald",
  "montserrat",
  "poppins",
  "cinzel",
  "lora",
  "jetbrains",
  "bangers",
]);

export const captionWordStyleSchema = z.object({
  bold: z.boolean().optional(),
  italic: z.boolean().optional(),
  underline: z.boolean().optional(),
  uppercase: z.boolean().optional(),
  highlightColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
  textColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
  fontFamily: fontFamilyEnum.optional(),
  fontSize: z.number().min(10).max(120).finite().optional(),
});

export const captionSegmentSchema = z.object({
  id: z.union([z.number().finite(), z.string()]).transform((v) => Number(v) || 0),
  start: z.number().min(0).finite(),
  end: z.number().min(0).finite(),
  text: z.string().max(1000),
  wordStyles: z.record(z.string(), captionWordStyleSchema).optional(),
  horizontalOffset: z.number().min(0).max(100).finite().optional(),
  verticalOffset: z.number().min(0).max(100).finite().optional(),
});

export const captionStyleSchema = z.object({
  fontFamily: fontFamilyEnum,
  fontSize: z.number().min(10).max(120).finite(),
  fontWeight: z.enum(["normal", "bold", "extrabold"]),
  italic: z.boolean(),
  uppercase: z.boolean(),
  letterSpacing: z.number().min(-5).max(30).finite(),
  textAlign: z.enum(["left", "center", "right"]),
  textColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
  backgroundColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
  backgroundOpacity: z.number().min(0).max(1).finite(),
  position: z.enum(["top", "center", "bottom"]),
  verticalOffset: z.number().min(0).max(100).finite(),
  horizontalOffset: z.number().min(0).max(100).finite().optional(),
  frameRatio: z.enum(["original", "9:16", "16:9", "1:1", "4:5"]).optional(),
  outline: z.boolean(),
});

export const projectIdSchema = z.string().uuid("Invalid project ID.");

export const saveProjectSchema = z
  .object({
    id: z.string().uuid().optional(),
    title: z.string().trim().max(160).optional(),
    segments: z
      .array(captionSegmentSchema)
      .min(1, "Cannot save an empty caption project.")
      .max(5000),
    style: captionStyleSchema.partial().optional(),
  })
  .strict();

export const instagramPublishSchema = z
  .object({
    videoUrl: z
      .string()
      .trim()
      .url("Invalid video URL.")
      .refine(
        (u) => u.startsWith("https://"),
        "Instagram Reels API requires a publicly accessible HTTPS videoUrl."
      ),
    caption: z.string().max(2200).optional(),
  })
  .strict();

export const updateAccountSchema = z
  .object({
    name: sanitizedName,
  })
  .strict();

export const purchasePlanSchema = z
  .object({
    planId: z.enum(["pro", "studio"]),
    idempotencyKey: z.string().trim().min(8).max(128),
  })
  .strict();

export const razorpayOrderSchema = z
  .object({
    planId: z.enum(["pro", "studio"]),
  })
  .strict();

export const razorpayVerifySchema = z
  .object({
    planId: z.enum(["pro", "studio"]),
    razorpay_order_id: z.string().trim().min(6).max(128),
    razorpay_payment_id: z.string().trim().min(6).max(128),
    razorpay_signature: z.string().trim().min(16).max(256),
  })
  .strict();

export const verifyOtpRegisterSchema = z
  .object({
    email: z.string().trim().email("Please enter a valid email address.").max(254),
    otp: z
      .string()
      .trim()
      .regex(/^\d{6}$/, "Please enter the 6-digit verification code."),
  })
  .strict();

export const forgotPasswordSendOtpSchema = z
  .object({
    email: z.string().trim().email("Please enter a valid email address.").max(254),
  })
  .strict();

export const resetPasswordSchema = z
  .object({
    email: z.string().trim().email("Please enter a valid email address.").max(254),
    otp: z
      .string()
      .trim()
      .regex(/^\d{6}$/, "Please enter the 6-digit verification code."),
    newPassword: z
      .string()
      .min(6, "New password must contain at least 6 characters.")
      .max(256),
  })
  .strict();
