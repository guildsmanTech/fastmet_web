import { z } from "zod";
import { fleetApplicationsUrl } from "./fleetApplications";

const base = `${fleetApplicationsUrl}/email-verification`;
const stateSchema = z.enum(["valid", "expired", "registration_expired", "invalid", "verified", "unavailable_address"]);
const deliverySchema = z.enum(["pending", "sent", "failed"]);
const pendingSchema = z.object({
  state: z.literal("pending"),
  email: z.email(),
  delivery: deliverySchema,
  retryAfterSeconds: z.number().int().nonnegative(),
});
const sessionSchema = z.discriminatedUnion("state", [
  pendingSchema,
  z.object({ state: z.literal("verified") }),
]);
const linkSchema = z.object({ state: stateSchema });
const resendSchema = z.object({
  state: z.literal("requested"),
  delivery: deliverySchema,
  retryAfterSeconds: z.number().int().nonnegative(),
});
const failureSchema = z.object({
  message: z.string().optional(),
  state: stateSchema.optional(),
  retryAfterSeconds: z.number().int().nonnegative().optional(),
});

export type LinkState = z.infer<typeof stateSchema>;
export type PendingVerification = z.infer<typeof pendingSchema>;
type VerificationResult<T> =
  | { ok: true; data: T }
  | { ok: false; message: string; state?: LinkState; rateLimited?: true; retryAfterSeconds?: number };

async function request<T>(
  path: string,
  schema: z.ZodType<T>,
  options: { session?: string; body?: Record<string, string>; signal?: AbortSignal },
): Promise<VerificationResult<T>> {
  try {
    const headers = new Headers();
    if (options.session) headers.set("Authorization", `Bearer ${options.session}`);
    if (options.body) headers.set("Content-Type", "application/json");
    const response = await fetch(`${base}/${path}`, {
      method: options.body ? "POST" : "GET",
      body: options.body && JSON.stringify(options.body),
      headers,
      signal: options.signal,
      referrerPolicy: "no-referrer",
      cache: "no-store",
    });
    const payload: unknown = await response.json().catch(() => null);
    const parsed = schema.safeParse(payload);
    if (response.ok && parsed.success) return { ok: true, data: parsed.data };
    const error = failureSchema.safeParse(payload).data;
    if (response.status === 429) {
      return { ...error, ok: false, rateLimited: true, message: error?.message ?? "Too many verification requests. Please wait before trying again." };
    }
    return { ...error, ok: false, message: error?.message ?? "Email verification is temporarily unavailable. Try again." };
  } catch {
    return { ok: false, message: "Unable to reach FastMet. Check your connection and try again." };
  }
}

export const loadVerificationSession = (session: string, signal?: AbortSignal) =>
  request("session", sessionSchema, { session, signal });
export const checkVerificationLink = (token: string, signal?: AbortSignal) =>
  request("status", linkSchema, { body: { token }, signal });
export const confirmVerificationLink = (token: string) =>
  request("confirm", linkSchema, { body: { token } });
export const requestVerificationEmail = (proof: { session: string; email?: string } | { token: string }) =>
  request("resend", resendSchema, "token" in proof
    ? { body: { token: proof.token } }
    : { session: proof.session, body: proof.email ? { email: proof.email } : {} });

export const requestEmailChange = (session: string) =>
  request("change", z.object({ success: z.literal(true) }), { session, body: {} });
