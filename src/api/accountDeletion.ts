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

export async function sendDeletionOtp(phoneNumber: string) {
  const res = await fetch(`${API_URL}/api/auth/send-otp-account-deletion`, {
    method: "POST",
    headers: {"Content-Type": "application/json"},
    body: JSON.stringify({phoneNumber}),
  });
  const data = await res.json();
  return {ok: res.ok, status: res.status, data};
}

export async function verifyDeletionOtp(phoneNumber: string, otpCode: string) {
  const res = await fetch(`${API_URL}/api/auth/verify-otp`, {
    method: "POST",
    headers: {"Content-Type": "application/json"},
    body: JSON.stringify({phoneNumber, otpCode}),
  });
  const data = await res.json();
  return {ok: res.ok, status: res.status, data};
}

/**
 * Email path, for driver accounts that have no verified mobile number. The
 * server only emails a code when a driver holds this email verified.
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

/** Takes the verifyToken from either the phone or the email code. */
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
