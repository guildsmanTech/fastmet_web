import {API_URL} from "@/helper/constant";

/**
 * Text-in: the visitor proves a mobile number by texting a code from it to
 * the FastMet number (FastMet sends no SMS). The browser keeps a random
 * `session` id; only that session can read the attempt. A verified attempt
 * carries the phone verifyToken that pre-registration, deletion and the
 * subscription session accept.
 */

export type WebTextInPurpose = "pre-register" | "deletion" | "subscription";

export type TextInAttempt = {
  attemptId: string;
  code: string;
  /** What to text, e.g. "FASTMET VERIFY 482913". */
  message: string;
  /** FastMet number for display: "0917 123 4567". */
  toNumber: string;
  /** Same number for the sms: link: "+639171234567". */
  smsTo: string;
  /** The number the text must come from (`639…`). */
  phoneNumber: string;
  expiresAt: string;
  /** How long the code works, in seconds, from when the server made it. */
  expiresInSeconds: number;
};

export type TextInStatus = {
  status: "pending" | "verified" | "failed" | "expired";
  reason: string | null;
  /** Masked number a matching code came from when it wasn't the right one. */
  wrongSender: string | null;
  /** The word the text was missing; the code still works. */
  wrongWord: string | null;
  verifyToken?: string;
};

export type TextInResult<T> = {
  ok: boolean;
  status: number;
  data: T & {error?: string; message?: string; code?: string};
  retryAfter?: number;
};

async function readJson<T>(res: Response): Promise<T> {
  try {
    return (await res.json()) as T;
  } catch {
    return {} as T;
  }
}

function parseRetryAfter(res: Response): number | undefined {
  const secs = parseInt(res.headers.get("Retry-After") ?? "", 10);
  return Number.isNaN(secs) ? undefined : secs;
}

/** A new random session id (16–64 of [A-Za-z0-9-], as the server checks). */
export function newTextInSession(): string {
  return crypto.randomUUID();
}

/**
 * `sms:` link that opens the Messages app with the number and text filled
 * in. iOS reads the body after "&", other phones after "?".
 */
export function buildSmsUrl(isIos: boolean, to: string, body: string): string {
  return `sms:${to}${isIos ? "&" : "?"}body=${encodeURIComponent(body)}`;
}

/** Makes a code. Needs a fresh reCAPTCHA v2 token every time. */
export async function startWebTextIn(input: {
  phoneNumber: string;
  captcha: string;
  session: string;
  purpose: WebTextInPurpose;
  /** Pre-registration only: checked before a code is made. */
  email?: string;
}): Promise<TextInResult<Partial<TextInAttempt>>> {
  const res = await fetch(`${API_URL}/api/auth/text-in-web`, {
    method: "POST",
    headers: {"Content-Type": "application/json"},
    body: JSON.stringify(input),
  });
  return {
    ok: res.ok,
    status: res.status,
    data: await readJson(res),
    retryAfter: parseRetryAfter(res),
  };
}

export async function getWebTextInStatus(
  attemptId: string,
  session: string,
): Promise<TextInResult<Partial<TextInStatus>>> {
  const res = await fetch(
    `${API_URL}/api/auth/text-in-web/${encodeURIComponent(attemptId)}?session=${encodeURIComponent(session)}`,
  );
  return {ok: res.ok, status: res.status, data: await readJson(res)};
}
