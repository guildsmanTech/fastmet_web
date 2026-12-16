import {useMemo, useRef, useState} from "react";
import PageMeta from "@/components/PageMeta";
import {pages} from "@/constants/pageMetadata";
import PhoneInput from "react-phone-input-2";
import ReCAPTCHA from "react-google-recaptcha";
import {Loader2} from "lucide-react";
import PageContainer from "@/components/PageContainer";
import OTPModal from "@/components/modals/OTPModal";
import TextInModal from "@/components/modals/TextInModal";
import {Button} from "@/components/ui/button";
import {formatPHNumber} from "@/helper/format";
import {OtpCountdown} from "@/components/ui/OtpCountdown";
import {
  cancelWebDeletion,
  fetchDeletionStatus,
  requestWebDeletion,
  sendDeletionEmailOtp,
  verifyDeletionEmailOtp,
  type WebDeletionAccountStatus,
  type WebDeletionAccountType,
} from "@/api/accountDeletion";
import {
  newTextInSession,
  startWebTextIn,
  type TextInAttempt,
} from "@/api/textIn";

const DELETE_CONFIRM_PHRASE = "delete-my-account";

type VerifyMethod = "phone" | "email";

const EMAIL_FORMAT = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const DELETED_NOW = [
  "Account profile details (name, phone number, email, gender, saved address)",
  "Profile photo, face verification photo and face data (users), and identity documents (drivers: license, OR/CR, vehicle photos) — files are removed from our storage",
  "Login sessions, refresh tokens, and push-notification tokens",
  "In-app notification records and device-link records for your account",
  "Registration and rejection records tied to your account (anonymized or removed)",
];

const DELETED_AFTER_GRACE = [
  "After the 30-day grace period, remaining personal identifiers on your User/Driver account are permanently anonymized (they cannot be restored).",
];

const RETAINED = [
  "Completed, cancelled, and historical trip/booking records (pickup/drop-off details you entered for a delivery), kept for operations, disputes, and Philippine tax/accounting requirements (5 years from the relevant tax return's filing deadline, per BIR RR No. 7-2024; longer if a related tax dispute or refund claim is pending)",
  "Security deposit ledger, refund, and reward issuance records for drivers (accounting / BIR — same 5-year retention rule)",
  "Safety records such as SOS alerts (retained for liability purposes)",
  "Chat history with the other party, with your identity shown as a deleted account (so their inbox is not wiped)",
  "Fraud-prevention records keyed to a device (not your profile), and email bounce suppression lists",
  "For users whose account was banned: the face verification photo and face data, kept for up to 3 years from the ban to stop repeat sign-ups, then deleted",
];

function formatScheduledDate(raw: string | null) {
  if (!raw) return "the scheduled date";
  const date = new Date(raw);
  if (Number.isNaN(date.getTime())) return "the scheduled date";
  return date.toLocaleDateString("en-PH", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function accountLabel(type: WebDeletionAccountType) {
  return type === "driver" ? "Driver account" : "User account";
}

export default function DeleteAccountPage() {
  const [method, setMethod] = useState<VerifyMethod>("phone");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const [sendRateLimit, setSendRateLimit] = useState<number | null>(null);
  const [otpOpen, setOtpOpen] = useState(false);
  const [textInAttempt, setTextInAttempt] = useState<TextInAttempt | null>(null);
  const [textInOpen, setTextInOpen] = useState(false);
  const [textInSession] = useState(newTextInSession);
  const captchaRef = useRef<ReCAPTCHA>(null);
  const [captchaValue, setCaptchaValue] = useState<string | null>(null);
  const [verifyToken, setVerifyToken] = useState<string | null>(null);
  const [accounts, setAccounts] = useState<WebDeletionAccountStatus[] | null>(
    null,
  );
  const [confirmText, setConfirmText] = useState<Record<string, string>>({});
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [doneMessage, setDoneMessage] = useState<string | null>(null);

  const normalizedPhone = useMemo(() => phone.replace(/\D/g, ""), [phone]);
  const normalizedEmail = email.trim().toLowerCase();
  const emailValid = EMAIL_FORMAT.test(normalizedEmail);

  const loadStatus = async (token: string) => {
    const result = await fetchDeletionStatus(token);
    if (!result.ok) {
      setError(
        result.data.message ||
          result.data.error ||
          `No FastMet account was found for this ${method === "email" ? "email" : "number"}.`,
      );
      setAccounts(null);
      return;
    }
    setAccounts(result.data.accounts ?? []);
    setError("");
  };

  const sendOtp = async () => {
    setError("");
    setDoneMessage(null);
    if (method === "phone" && (!normalizedPhone || normalizedPhone.length < 10)) {
      setError("Enter a valid Philippine mobile number.");
      return {error: "Enter a valid Philippine mobile number."};
    }
    if (method === "email" && !emailValid) {
      setError("Enter a valid email address.");
      return {error: "Enter a valid email address."};
    }
    if (method === "phone" && !captchaValue) {
      setError("Please complete the captcha.");
      return {error: "Please complete the captcha."};
    }

    setSending(true);
    try {
      if (method === "phone") {
        const started = await startWebTextIn({
          phoneNumber: phone,
          captcha: captchaValue ?? "",
          session: textInSession,
          purpose: "deletion",
        });
        // A captcha token is single-use, whatever the outcome.
        captchaRef.current?.reset();
        setCaptchaValue(null);
        if (!started.ok) {
          if (started.status === 429) setSendRateLimit(started.retryAfter ?? 60);
          const message =
            started.data.error ||
            started.data.message ||
            "Couldn't start. Please try again.";
          setError(message);
          return {error: message};
        }
        setTextInAttempt(started.data as TextInAttempt);
        setTextInOpen(true);
        return {};
      }

      const result = await sendDeletionEmailOtp(normalizedEmail);
      if (!result.ok) {
        if (result.status === 429) {
          const retry = Number(result.data.retryAfter) || 60;
          setSendRateLimit(retry);
        }
        const message =
          result.data.error ||
          result.data.message ||
          "Failed to send the code. Please try again.";
        setError(message);
        return {error: message};
      }
      setOtpOpen(true);
      return {};
    } catch {
      const message = "Network error. Please try again.";
      setError(message);
      return {error: message};
    } finally {
      setSending(false);
    }
  };

  const handleVerify = async (code: string) => {
    const result = await verifyDeletionEmailOtp(normalizedEmail, code);
    if (!result.ok) {
      return {
        success: false,
        error: result.data.error || "Incorrect code. Try again.",
        locked: Boolean(result.data.error?.includes("Too many")),
        rateLimitSeconds: result.status === 429 ? 60 : undefined,
      };
    }
    const token = result.data.verifyToken as string;
    setVerifyToken(token);
    setOtpOpen(false);
    await loadStatus(token);
    return {success: true};
  };

  const handleRequest = async (type: WebDeletionAccountType) => {
    if (!verifyToken) return;
    if ((confirmText[type] ?? "") !== DELETE_CONFIRM_PHRASE) return;
    setActionLoading(type);
    setError("");
    try {
      const result = await requestWebDeletion(verifyToken, type);
      if (!result.ok) {
        setError(result.data.message || result.data.error || "Request failed.");
        await loadStatus(verifyToken);
        return;
      }
      const when = formatScheduledDate(result.data.scheduledAt);
      setDoneMessage(
        `${accountLabel(type)} deletion is scheduled for ${when}. Log in to the app or return here within 30 days to cancel.`,
      );
      await loadStatus(verifyToken);
      setConfirmText((prev) => ({...prev, [type]: ""}));
    } finally {
      setActionLoading(null);
    }
  };

  const handleCancel = async (type: WebDeletionAccountType) => {
    if (!verifyToken) return;
    setActionLoading(type);
    setError("");
    try {
      const result = await cancelWebDeletion(verifyToken, type);
      if (!result.ok) {
        setError(result.data.message || result.data.error || "Cancel failed.");
        return;
      }
      setDoneMessage(`${accountLabel(type)} deletion was cancelled.`);
      await loadStatus(verifyToken);
    } finally {
      setActionLoading(null);
    }
  };

  return (
    <div className="pt-8 bg-white">
      <PageMeta page={pages.deleteAccount} />
      <section className="py-8 bg-secondary md:py-12 lg:py-16">
        <PageContainer>
          <h1 className="mt-2 text-xl font-bold text-primary md:text-4xl">
            Delete your FastMet account
          </h1>
          <p className="mt-4 max-w-3xl text-sm md:text-base text-white/80">
            Use this page to request deletion of your FastMet User or Driver
            account. Deletion is scheduled first (30-day grace period). You can
            cancel anytime during that window by verifying your number or email
            again or logging in on the app.
          </p>
        </PageContainer>
      </section>

      <PageContainer className="py-10 space-y-8 md:py-14">
        <div className="grid gap-8 lg:grid-cols-2">
          <div className="p-6 rounded-2xl border border-red-100 bg-red-50/60">
            <h2 className="text-xl font-bold text-gray-900">Data we delete</h2>
            <p className="mt-2 text-sm text-gray-600">
              After the 30-day grace period, we permanently remove or anonymize
              personal account data. This cannot be undone.
            </p>
            <ul className="mt-4 space-y-2 text-sm list-disc list-inside text-gray-800">
              {DELETED_NOW.map((item) => (
                <li key={item}>{item}</li>
              ))}
              {DELETED_AFTER_GRACE.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>

          <div className="p-6 rounded-2xl border border-amber-100 bg-amber-50/70">
            <h2 className="text-xl font-bold text-gray-900">
              Data we retain, and why
            </h2>
            <p className="mt-2 text-sm text-gray-600">
              Some records are kept without your personal identifiers because
              Philippine law, tax, safety, or the other party’s history requires
              it. We do not keep your profile to market to you after deletion.
            </p>
            <ul className="mt-4 space-y-2 text-sm list-disc list-inside text-gray-800">
              {RETAINED.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </div>

        <div className="grid gap-8 lg:grid-cols-2">
          <div className="p-6 bg-gray-50 rounded-2xl border border-gray-200 lg:flex-1">
            <h2 className="text-xl font-bold text-gray-900">How it works</h2>
            <ol className="mt-4 space-y-3 text-sm list-decimal list-inside text-gray-800">
              <li>
                Prove the mobile number on your FastMet account by texting a
                code from it to FastMet, or get a code at the email you
                verified in the app.
              </li>
              <li>
                If you have an active or scheduled booking, or a driver security deposit /
                refund still processing, deletion is blocked until that is
                finished.
              </li>
              <li>
                Confirm by typing{" "}
                <span className="font-mono font-semibold">
                  {DELETE_CONFIRM_PHRASE}
                </span>
                . We then schedule deletion for 30 days later and sign you out
                of the apps.
              </li>
              <li>
                To cancel, verify your number or email again on this page (or
                log in on the app) before the scheduled date and tap Cancel
                Deletion.
              </li>
            </ol>
          </div>

          <div className="flex flex-col justify-center p-6 rounded-2xl border border-gray-200 lg:flex-1">
            <h2 className="text-xl font-bold text-gray-900">
              Request or cancel deletion
            </h2>
            <p className="mt-2 text-sm text-gray-600">
              We will not show your bookings, balance, or other account details
              on this page. The code only proves you own the number or email.
            </p>

            {doneMessage && (
              <p className="p-3 mt-4 text-sm text-green-800 bg-green-50 rounded-lg">
                {doneMessage}
              </p>
            )}

            {error && (
              <p className="p-3 mt-4 text-sm text-red-700 bg-red-50 rounded-lg">
                {error}
              </p>
            )}

            {!accounts && (
              <form
                className="mx-auto mt-6 w-full max-w-md"
                onSubmit={(e) => {
                  e.preventDefault();
                  void sendOtp();
                }}
              >
                <div
                  role="tablist"
                  aria-label="Verify with"
                  className="grid grid-cols-2 gap-1 p-1 mb-4 rounded-lg bg-gray-100"
                >
                  {(
                    [
                      ["phone", "Mobile number"],
                      ["email", "Email"],
                    ] as const
                  ).map(([value, label]) => (
                    <button
                      key={value}
                      type="button"
                      role="tab"
                      aria-selected={method === value}
                      onClick={() => {
                        setMethod(value);
                        setError("");
                      }}
                      className={`py-2 text-sm font-semibold rounded-md cursor-pointer transition-colors ${
                        method === value
                          ? "bg-white text-gray-900 shadow-sm"
                          : "text-gray-500 hover:text-gray-900"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                <label
                  htmlFor={method === "email" ? "delete-email" : undefined}
                  className="block mb-2 text-sm font-semibold text-gray-900"
                >
                  {method === "email" ? "Email" : "Mobile number"}
                </label>

                <div className="flex items-center gap-4 flex-col md:flex-row justify-center">
                  {method === "email" ? (
                    <input
                      id="delete-email"
                      type="email"
                      inputMode="email"
                      autoComplete="email"
                      autoCapitalize="none"
                      autoCorrect="off"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@gmail.com"
                      className="w-full px-4 py-2.5 text-sm rounded-lg border border-gray-300"
                    />
                  ) : (
                    <PhoneInput
                      country="ph"
                      value={phone}
                      onChange={(value) => {
                        // IMPORTANT: do not reformat here aggressively
                        setPhone(value);
                      }}
                      inputProps={{
                        maxLength: 15,
                        onPaste: (e: React.ClipboardEvent<HTMLInputElement>) => {
                          e.preventDefault();

                          const pasted = e.clipboardData.getData("Text");
                          const formatted = formatPHNumber(pasted);

                          setPhone(formatted);
                        },
                      }}
                      onlyCountries={["ph"]}
                      countryCodeEditable={false}
                      disableDropdown
                      inputClass="!w-full !py-2.5 !px-12 !rounded-lg !text-sm !h-auto !border-gray-300"
                      buttonClass="!border !border-gray-300 !rounded-l-lg !bg-white"
                    />
                  )}
                  <Button
                    type="submit"
                    disabled={
                      sending ||
                      sendRateLimit !== null ||
                      (method === "email"
                        ? !emailValid
                        : normalizedPhone.length < 12 || !captchaValue)
                    }
                    className="w-full text-white md:w-auto cursor-pointer"
                  >
                    {sending ? (
                      <span className="flex gap-2 items-center">
                        <Loader2 className="animate-spin size-4" />
                        Sending code…
                      </span>
                    ) : sendRateLimit !== null ? (
                      <OtpCountdown
                        seconds={sendRateLimit}
                        label="Try again in {s}s"
                        onDone={() => setSendRateLimit(null)}
                      />
                    ) : method === "email" ? (
                      "Send code"
                    ) : (
                      "Continue"
                    )}
                  </Button>
                </div>

                {method === "phone" && (
                  <div className="flex justify-center mt-4 max-w-full overflow-x-auto">
                    <ReCAPTCHA
                      ref={captchaRef}
                      sitekey={import.meta.env.VITE_RECAPTCHA_SITE_KEY}
                      onChange={setCaptchaValue}
                      onExpired={() => setCaptchaValue(null)}
                      theme="light"
                    />
                  </div>
                )}

                <p className="mt-3 text-xs text-gray-500">
                  {method === "email"
                    ? "Use an email you verified in the FastMet app. If the code doesn't arrive, check your spam folder."
                    : "You'll text a code from this number to FastMet. Regular SMS rate applies."}
                </p>
              </form>
            )}

            {accounts && (
              <div className="mt-6 space-y-6">
                <p className="text-sm text-gray-600">
                  Verified{" "}
                  {method === "email" ? normalizedEmail : formatPHNumber(phone)}
                  . Choose an account below.
                </p>

                {accounts.map((account) => (
                  <div
                    key={account.type}
                    className="p-5 rounded-xl border border-gray-200"
                  >
                    <h3 className="text-lg font-bold text-gray-900">
                      {accountLabel(account.type)}
                    </h3>

                    {account.deletionStatus === "pending_deletion" ? (
                      <>
                        <p className="mt-2 text-sm text-gray-700">
                          Scheduled for deletion on{" "}
                          <span className="font-semibold">
                            {formatScheduledDate(account.deletionScheduledAt)}
                          </span>
                          .
                        </p>

                        <Button
                          type="button"
                          className="mt-4 text-white"
                          disabled={actionLoading === account.type}
                          onClick={() => void handleCancel(account.type)}
                        >
                          {actionLoading === account.type
                            ? "Cancelling…"
                            : "Cancel Deletion"}
                        </Button>
                      </>
                    ) : account.canDelete ? (
                      <>
                        <p className="mt-2 text-sm text-gray-700">
                          Type{" "}
                          <span className="font-mono font-semibold">
                            {DELETE_CONFIRM_PHRASE}
                          </span>{" "}
                          to confirm. You have 30 days to cancel.
                        </p>

                        <input
                          value={confirmText[account.type] ?? ""}
                          onChange={(e) =>
                            setConfirmText((prev) => ({
                              ...prev,
                              [account.type]: e.target.value,
                            }))
                          }
                          autoCapitalize="none"
                          autoCorrect="off"
                          placeholder={DELETE_CONFIRM_PHRASE}
                          className="mt-3 w-full max-w-md px-4 py-2.5 text-sm rounded-lg border border-gray-300 mr-3"
                        />

                        <Button
                          type="button"
                          variant="destructive"
                          className="mt-4"
                          disabled={
                            actionLoading === account.type ||
                            (confirmText[account.type] ?? "") !==
                              DELETE_CONFIRM_PHRASE
                          }
                          onClick={() => void handleRequest(account.type)}
                        >
                          {actionLoading === account.type
                            ? "Scheduling…"
                            : "Delete My Account"}
                        </Button>
                      </>
                    ) : (
                      <p className="mt-2 text-sm text-amber-800">
                        {account.message ||
                          "This account cannot be deleted right now."}
                      </p>
                    )}
                  </div>
                ))}

                <button
                  type="button"
                  className="text-sm font-semibold text-primary"
                  onClick={() => {
                    setAccounts(null);
                    setVerifyToken(null);
                    setDoneMessage(null);
                    setError("");
                  }}
                >
                  Use a different number or email
                </button>
              </div>
            )}
          </div>
        </div>
      </PageContainer>

      <TextInModal
        open={textInOpen}
        onOpenChange={setTextInOpen}
        attempt={textInAttempt}
        session={textInSession}
        onVerified={async (token) => {
          try {
            setVerifyToken(token);
            await loadStatus(token);
            setTextInOpen(false);
          } catch {
            return {error: "Network error. Please try again."};
          }
        }}
        onNewCode={() => {
          // A new code needs a fresh captcha.
          setTextInOpen(false);
          setError("Please complete the captcha to get a new code.");
        }}
      />

      <OTPModal
        open={otpOpen}
        onOpenChange={setOtpOpen}
        email={normalizedEmail}
        description={
          <>
            If{" "}
            <span className="font-semibold text-foreground break-all">
              {normalizedEmail}
            </span>{" "}
            is verified on a FastMet account, we sent a 6-digit code to it. If
            nothing arrives, check the email and try again.
          </>
        }
        verifyButtonLabel="Verify"
        onVerifySuccess={() => undefined}
        onVerify={handleVerify}
        onResend={sendOtp}
      />
    </div>
  );
}
