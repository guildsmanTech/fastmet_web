import {API_URL} from "@/helper/constant";

export type WebDeletionAccountType = "client" | "driver";

export type WebDeletionAccountStatus = {
  type: WebDeletionAccountType;
  deletionStatus: "active" | "pending_deletion" | "deleted";
  deletionScheduledAt: string | null;
  canDelete: boolean;
  reason?: string;
  message?: string;
};

/**
 * Email path. The server only emails a code when an account holds this
 * email verified. Mobile numbers are proven by text-in (api/textIn.ts,
 * purpose "deletion").
 */
export async function sendDeletionEmailOtp(email: string) {
  const res = await fetch(`${API_URL}/api/auth/send-otp-account-deletion-email`, {
    method: "POST",
    headers: {"Content-Type": "application/json"},
    body: JSON.stringify({email}),
  });
  const data = await res.json();
  return {ok: res.ok, status: res.status, data};
}

export async function verifyDeletionEmailOtp(email: string, otpCode: string) {
  const res = await fetch(`${API_URL}/api/auth/verify-otp-email`, {
    method: "POST",
    headers: {"Content-Type": "application/json"},
    body: JSON.stringify({email, otpCode}),
  });
  const data = await res.json();
  return {ok: res.ok, status: res.status, data};
}

/** Takes the verifyToken from text-in or from the email code. */
export async function fetchDeletionStatus(verifyToken: string) {
  const res = await fetch(`${API_URL}/api/account-deletion/status`, {
    headers: {Authorization: `Bearer ${verifyToken}`},
  });
  const data = await res.json();
  return {ok: res.ok, status: res.status, data};
}

export async function requestWebDeletion(
  verifyToken: string,
  accountType: WebDeletionAccountType,
) {
  const res = await fetch(`${API_URL}/api/account-deletion/request`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${verifyToken}`,
    },
    body: JSON.stringify({accountType}),
  });
  const data = await res.json();
  return {ok: res.ok, status: res.status, data};
}

export async function cancelWebDeletion(
  verifyToken: string,
  accountType: WebDeletionAccountType,
) {
  const res = await fetch(`${API_URL}/api/account-deletion/cancel`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${verifyToken}`,
    },
    body: JSON.stringify({accountType}),
  });
  const data = await res.json();
  return {ok: res.ok, status: res.status, data};
}
