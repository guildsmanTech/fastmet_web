import { z } from "zod";
import { API_URL } from "@/helper/constant";
import {
  fleetFieldRules,
  independentRepresentativeFields,
  type FleetFormInput,
  type FleetFormOutput,
} from "@/schemas/fleetRegistration";

export const fleetApplicationsUrl = `${API_URL}/api/fleet/applications`;

// Backend errors: { success: false, message, errors?: [{ field, message }], retryAfterSeconds? }.
const errorResponse = z.object({
  message: z.string().optional(),
  errors: z.array(z.object({ field: z.string(), message: z.unknown() })).optional(),
  retryAfterSeconds: z.number().int().nonnegative().optional(),
});

type FieldError = Readonly<{ name: keyof FleetFormInput; message: string }>;
const registrationReceipt = z.object({
  registrationSession: z.string().regex(/^[A-Za-z0-9_-]{43}$/),
  delivery: z.enum(["sent", "failed"]),
});
export type RegistrationReceipt = z.infer<typeof registrationReceipt>;
type SubmissionResult =
  | { ok: true; receipt: RegistrationReceipt }
  | { ok: false; message: string; fieldErrors: FieldError[]; rateLimited?: true; retryAfterSeconds?: number };

function isFieldName(name: string): name is keyof FleetFormInput {
  return Object.hasOwn(fleetFieldRules.shape, name);
}

function readFailure(payload: unknown): SubmissionResult {
  const parsed = errorResponse.safeParse(payload);
  const details = parsed.success ? parsed.data : undefined;
  const fieldErrors: FieldError[] = [];
  for (const { field, message } of details?.errors ?? []) {
    if (isFieldName(field) && typeof message === "string") {
      fieldErrors.push({ name: field, message });
    }
  }
  // The generic "Validation failed" isn't useful next to the highlighted fields.
  const message = fieldErrors.length > 0 && details?.message === "Validation failed"
    ? "Check the highlighted fields and try again."
    : details?.message;
  return {
    ok: false,
    message: message ?? "Unable to submit your application. Please try again.",
    fieldErrors,
  };
}

export async function submitFleetApplication(
  values: Readonly<FleetFormOutput>,
  captcha: string,
): Promise<SubmissionResult> {
  const body = new FormData();
  for (const [name, value] of Object.entries(values)) {
    if (values.sameAsOwner && independentRepresentativeFields.some((field) => field === name)) continue;
    if (typeof value === "string" || value instanceof File) {
      body.set(name, value);
    } else if (typeof value === "boolean") {
      body.set(name, value ? "true" : "false");
    }
  }

  try {
    // Don't set Content-Type: fetch adds the multipart boundary.
    const response = await fetch(fleetApplicationsUrl, {
      method: "POST",
      headers: { "X-Captcha-Token": captcha },
      body,
    });

    const payload: unknown = await response.json().catch(() => null);
    if (response.status === 201) {
      const receipt = registrationReceipt.safeParse(payload);
      if (receipt.success) return { ok: true, receipt: receipt.data };
      return {
        ok: false,
        message: "Your application was received. Check your company inbox for the verification link or contact FastMet support.",
        fieldErrors: [],
      };
    }
    if (response.status === 429) {
      const parsed = errorResponse.safeParse(payload);
      return {
        ok: false,
        rateLimited: true,
        message: parsed.data?.message ?? "Too many registration attempts. Please wait before trying again.",
        fieldErrors: [],
        retryAfterSeconds: parsed.data?.retryAfterSeconds,
      };
    }
    return readFailure(payload);
  } catch {
    return {
      ok: false,
      message: "Unable to reach FastMet. Your entries and files are still here. Please try again.",
      fieldErrors: [],
    };
  }
}
