import "server-only";
import nodemailer from "nodemailer";
import { getServerEnv } from "@/lib/env";

export function isEmailDeliveryConfigured(): boolean {
  const env = getServerEnv();
  const hasResend = Boolean(env.RESEND_API_KEY?.trim());
  const hasSmtp = Boolean(
    env.SMTP_USER?.trim() && env.SMTP_PASS?.trim()
  );
  return hasResend || hasSmtp;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function stripHeaderControls(value: string): string {
  return value.replace(/[\r\n\x00-\x1F\x7F]/g, " ").trim();
}

export async function sendOtpEmail(input: {
  to: string;
  name: string;
  otp: string;
  purpose?: "register" | "reset";
}): Promise<void> {
  const env = getServerEnv();
  const safeName = stripHeaderControls(input.name) || "Creator";
  const safeTo = stripHeaderControls(input.to);
  const safeOtp = stripHeaderControls(input.otp);
  const isReset = input.purpose === "reset";
  const subject = isReset
    ? `${safeOtp} is your Caption Studio password reset code`
    : `${safeOtp} is your Caption Studio verification code`;
  const intro = isReset
    ? "enter this 6-digit code in Caption Studio to reset your password:"
    : "enter this 6-digit code in Caption Studio to complete your registration:";
  const heading = isReset ? "Reset your password" : "Verify your email";
  const text = `Hi ${safeName},\n\nYour Caption Studio ${isReset ? "password reset" : "verification"} code is: ${safeOtp}\n\nThis code expires in 10 minutes. If you did not request this, you can safely ignore this email.`;
  const html = `
    <div style="font-family:system-ui,-apple-system,sans-serif;max-width:480px;margin:0 auto;padding:24px;border:1px solid #e5e5e5;border-radius:16px;">
      <h2 style="margin:0 0 8px;color:#111111;font-size:20px;">${heading}</h2>
      <p style="margin:0 0 18px;color:#525252;font-size:14px;line-height:1.5;">
        Hi ${escapeHtml(safeName)}, ${intro}
      </p>
      <div style="background:#f5f5f5;border-radius:12px;padding:16px;text-align:center;font-family:monospace;font-size:28px;font-weight:700;letter-spacing:6px;color:#111111;">
        ${escapeHtml(safeOtp)}
      </div>
      <p style="margin:18px 0 0;color:#737373;font-size:12px;">
        This code expires in 10 minutes. Never share it with anyone.
      </p>
    </div>
  `;

  const resendKey = env.RESEND_API_KEY?.trim();
  if (resendKey) {
    const from =
      env.SMTP_FROM?.trim() || "Caption Studio <onboarding@resend.dev>";
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [safeTo],
        subject,
        text,
        html,
      }),
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      throw new Error(`Resend email failed (${res.status}): ${errText}`);
    }
    return;
  }

  const smtpUser = env.SMTP_USER?.trim() ?? "";
  const smtpPass = env.SMTP_PASS?.trim() ?? "";
  if (!smtpUser || !smtpPass) {
    throw new Error("Email delivery is not configured.");
  }

  const smtpHost = env.SMTP_HOST?.trim() || "smtp.gmail.com";
  const smtpPort = Number(env.SMTP_PORT?.trim() || "465");
  const transporter = nodemailer.createTransport({
    host: smtpHost,
    port: smtpPort,
    secure: smtpPort === 465,
    auth: {
      user: smtpUser,
      pass: smtpPass,
    },
  });

  await transporter.sendMail({
    from: env.SMTP_FROM?.trim() || `"Caption Studio" <${smtpUser}>`,
    to: safeTo,
    subject,
    text,
    html,
  });
}
