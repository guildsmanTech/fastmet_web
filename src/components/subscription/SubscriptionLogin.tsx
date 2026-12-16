import {useRef, useState} from "react";
import PhoneInput from "react-phone-input-2";
import ReCAPTCHA from "react-google-recaptcha";
import {Loader2, Mail, ShieldCheck, Smartphone} from "lucide-react";
import OTPModal from "@/components/modals/OTPModal";
import TextInModal from "@/components/modals/TextInModal";
import {Button} from "@/components/ui/button";
import {OtpCountdown} from "@/components/ui/OtpCountdown";
import {
  createWebSession,
  EMAIL_NOT_VERIFIED_CODE,
  PHONE_NOT_VERIFIED_CODE,
  sendSubscriptionEmailOtp,
  verifySubscriptionEmailOtp,
} from "@/api/subscription";
import {
  newTextInSession,
  startWebTextIn,
  type TextInAttempt,
} from "@/api/textIn";
import {formatPHNumber} from "@/helper/format";

type Props = {
  notice?: string;
  onLoggedIn: (token: string, expiresInSeconds: number, firstName: string) => void;
};

type LoginMethod = "phone" | "email";

const EMAIL_FORMAT = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Website subscription login: the driver texts a code from their mobile
 * number to FastMet (text-in), or gets a code by email at an address they
 * verified in the app. Either way the account needs a verified mobile number
 * and a verified email before it can subscribe; the server refuses the
 * session otherwise and the app asks for both.
 */
export default function SubscriptionLogin({notice, onLoggedIn}: Props) {
  const [method, setMethod] = useState<LoginMethod>("phone");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  // What the driver must verify in the app before subscribing.
  const [verifyInApp, setVerifyInApp] = useState<"phone" | "email" | null>(
    null,
  );
  const [sending, setSending] = useState(false);
  const [sendRateLimit, setSendRateLimit] = useState<number | null>(null);
  const [otpOpen, setOtpOpen] = useState(false);
  // New key per OTP request so a reopened dialog never shows stale digits.
  const [otpSession, setOtpSession] = useState(0);
  const [textInAttempt, setTextInAttempt] = useState<TextInAttempt | null>(null);
  const [textInOpen, setTextInOpen] = useState(false);
  const [textInSession] = useState(newTextInSession);

  const captchaRef = useRef<ReCAPTCHA>(null);
  const [captchaValue, setCaptchaValue] = useState<string | null>(null);

  const normalizedPhone = phone.replace(/\D/g, "");
  const normalizedEmail = email.trim().toLowerCase();
  const isEmail = method === "email";
  const inputValid = isEmail
    ? EMAIL_FORMAT.test(normalizedEmail)
    : normalizedPhone.length >= 12;

  const resetCaptcha = () => {
    captchaRef.current?.reset();
    setCaptchaValue(null);
  };

  const sendOtp = async (): Promise<{error?: string}> => {
    setError("");
    setVerifyInApp(null);
    if (!inputValid) {
      const message = isEmail
        ? "Enter a valid email address."
        : "Enter a valid Philippine mobile number.";
      setError(message);
      return {error: message};
    }
    if (!captchaValue) {
      const message = "Please complete the captcha.";
      setError(message);
      return {error: message};
    }

    setSending(true);
    try {
      const result = isEmail
        ? await sendSubscriptionEmailOtp(normalizedEmail, captchaValue)
        : await startWebTextIn({
            phoneNumber: phone,
            captcha: captchaValue,
            session: textInSession,
            purpose: "subscription",
          });
      // A captcha token is single-use, whatever the outcome.
      resetCaptcha();
      if (!result.ok) {
        if (result.status === 429) setSendRateLimit(result.retryAfter ?? 60);
        const message =
          result.data.error ||
          result.data.message ||
          "Couldn't start. Please try again.";
        setError(message);
        return {error: message};
      }
      if (isEmail) {
        setOtpSession((n) => n + 1);
        setOtpOpen(true);
      } else {
        setTextInAttempt(result.data as TextInAttempt);
        setTextInOpen(true);
      }
      return {};
    } catch {
      resetCaptcha();
      const message = "Network error. Please try again.";
      setError(message);
      return {error: message};
    } finally {
      setSending(false);
    }
  };

  /** Opens the subscription page with a proven contact's verifyToken. */
  const openSession = async (verifyToken: string) => {
    const session = await createWebSession(verifyToken);
    // The proof was valid, so there is nothing to retype: close the dialog
    // and explain (not registered, not activated yet, phone not verified…).
    setOtpOpen(false);
    setTextInOpen(false);
    if (!session.ok || !session.data.token) {
      if (session.data.code === PHONE_NOT_VERIFIED_CODE) {
        setVerifyInApp("phone");
      } else if (session.data.code === EMAIL_NOT_VERIFIED_CODE) {
        setVerifyInApp("email");
      } else {
        setError(
          session.data.message ||
            "We couldn't open your subscription page. Please try again.",
        );
      }
      return;
    }
    onLoggedIn(
      session.data.token,
      session.data.expiresInSeconds ?? 7200,
      session.data.firstName ?? "",
    );
  };

  const handleVerify = async (code: string) => {
    try {
      const verified = await verifySubscriptionEmailOtp(normalizedEmail, code);
      if (!verified.ok || !verified.data.verifyToken) {
        if (verified.status === 429) {
          return {success: false, rateLimitSeconds: verified.retryAfter ?? 60};
        }
        return {
          success: false,
          error: verified.data.error || "Incorrect code. Try again.",
          locked: Boolean(verified.data.error?.includes("Too many")),
        };
      }
      await openSession(verified.data.verifyToken);
      return {success: true};
    } catch {
      return {success: false, error: "Network error. Please try again."};
    }
  };

  return (
    <div className="w-full max-w-md mx-auto p-6 md:p-8 bg-white rounded-2xl border border-gray-200 shadow-sm">
      <div className="flex items-center justify-center mb-4 size-12 mx-auto rounded-full bg-primary/10 text-primary">
        <ShieldCheck className="size-6" />
      </div>
      <h2 className="text-lg md:text-xl font-bold text-center text-secondary">
        Log in to manage your subscription
      </h2>
      <p className="mt-2 text-xs md:text-sm text-center text-gray-600">
        {isEmail
          ? "Enter the email you verified in the FastMet Driver app. We will send a 6-digit code by email."
          : "Enter the mobile number of your FastMet driver account. You will text a code from it to FastMet."}
      </p>

      {notice && (
        <p className="p-3 mt-4 text-xs md:text-sm text-amber-800 bg-amber-50 rounded-lg">
          {notice}
        </p>
      )}
      {error && (
        <p
          role="alert"
          className="p-3 mt-4 text-xs md:text-sm text-red-700 bg-red-50 rounded-lg"
        >
          {error}
        </p>
      )}
      {verifyInApp === "phone" && (
        <div
          role="alert"
          className="flex gap-3 p-4 mt-4 text-amber-900 bg-amber-50 rounded-lg border border-amber-200"
        >
          <Smartphone className="mt-0.5 size-5 shrink-0" />
          <div>
            <p className="text-sm font-semibold">
              Verify your mobile number first
            </p>
            <p className="mt-1 text-xs md:text-sm">
              Open the FastMet Driver app. It will ask you to verify your
              mobile number by texting a code to FastMet. Then log in here
              again to subscribe.
            </p>
          </div>
        </div>
      )}
      {verifyInApp === "email" && (
        <div
          role="alert"
          className="flex gap-3 p-4 mt-4 text-amber-900 bg-amber-50 rounded-lg border border-amber-200"
        >
          <Mail className="mt-0.5 size-5 shrink-0" />
          <div>
            <p className="text-sm font-semibold">Verify your email first</p>
            <p className="mt-1 text-xs md:text-sm">
              Open the FastMet Driver app. It will ask you to verify your email
              with a code we send there. Then log in here again to subscribe.
            </p>
          </div>
        </div>
      )}

      <form
        className="flex flex-col items-center gap-4 mt-6"
        onSubmit={(e) => {
          e.preventDefault();
          void sendOtp();
        }}
      >
        <div
          role="tablist"
          aria-label="Log in with"
          className="grid grid-cols-2 gap-1 p-1 w-full rounded-lg bg-gray-100"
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
                setVerifyInApp(null);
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

        <div className="w-full">
          <label
            htmlFor={isEmail ? "subscription-email" : undefined}
            className="block mb-2 text-sm font-semibold text-gray-900"
          >
            {isEmail ? "Email" : "Mobile number"}
          </label>
          {isEmail ? (
            <input
              id="subscription-email"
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
              onChange={setPhone}
              inputProps={{
                maxLength: 15,
                onPaste: (e: React.ClipboardEvent<HTMLInputElement>) => {
                  e.preventDefault();
                  setPhone(formatPHNumber(e.clipboardData.getData("Text")));
                },
              }}
              onlyCountries={["ph"]}
              countryCodeEditable={false}
              disableDropdown
              containerClass="!w-full"
              inputClass="!w-full !py-2.5 !px-12 !rounded-lg !text-sm !h-auto !border-gray-300"
              buttonClass="!border !border-gray-300 !rounded-l-lg !bg-white"
            />
          )}
          {isEmail && (
            <p className="mt-2 text-xs text-gray-500">
              Only an email you verified in the driver app works. If the code
              doesn&apos;t arrive, check your spam folder.
            </p>
          )}
        </div>

        <div className="max-w-full overflow-x-auto">
          <ReCAPTCHA
            ref={captchaRef}
            sitekey={import.meta.env.VITE_RECAPTCHA_SITE_KEY}
            onChange={setCaptchaValue}
            onExpired={() => setCaptchaValue(null)}
            theme="light"
          />
        </div>

        <Button
          type="submit"
          disabled={
            sending || sendRateLimit !== null || !inputValid || !captchaValue
          }
          className="w-full py-5 text-white cursor-pointer"
        >
          {sending ? (
            <span className="flex gap-2 items-center">
              <Loader2 className="animate-spin size-4" />
              {isEmail ? "Sending code…" : "Starting…"}
            </span>
          ) : sendRateLimit !== null ? (
            <OtpCountdown
              seconds={sendRateLimit}
              label="Try again in {s}s"
              onDone={() => setSendRateLimit(null)}
            />
          ) : isEmail ? (
            "Send code"
          ) : (
            "Continue"
          )}
        </Button>
      </form>

      <TextInModal
        open={textInOpen}
        onOpenChange={setTextInOpen}
        attempt={textInAttempt}
        session={textInSession}
        title="Log in with your number"
        onVerified={async (verifyToken) => {
          try {
            await openSession(verifyToken);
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
        key={otpSession}
        open={otpOpen}
        onOpenChange={setOtpOpen}
        email={normalizedEmail}
        verifyButtonLabel="Verify"
        onVerifySuccess={() => undefined}
        onVerify={handleVerify}
        onResend={async () => {
          // Resending needs a fresh captcha: close the dialog so it can be solved.
          setOtpOpen(false);
          const message = "Please complete the captcha to get a new code.";
          setError(message);
          return {error: message};
        }}
      />
    </div>
  );
}
