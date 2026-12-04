import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type SubmitEvent,
  type ReactNode,
} from "react";
import {
  ArrowLeft,
  CircleHelp,
  ClipboardCheck,
  Clock,
  LifeBuoy,
  Link2Off,
  LoaderCircle,
  Mail,
  MailCheck,
  type LucideIcon,
} from "lucide-react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import {
  checkVerificationLink,
  confirmVerificationLink,
  loadVerificationSession,
  requestEmailChange,
  requestVerificationEmail,
  type LinkState,
  type PendingVerification,
} from "@/api/fleetEmailVerification";
import {
  clearRegistrationSession,
  readRegistrationSession,
} from "@/lib/fleetRegistrationSession";
import { cn } from "@/lib/utils";
import { SUPPORT_EMAIL } from "@/helper/constant";
import FleetMeta from "@/components/fleet/FleetMeta";
import PageContainer from "@/components/PageContainer";
import RegistrationProgress, {
  type RegistrationStage,
} from "@/components/fleet/RegistrationProgress";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import "@/components/fleet/company-registration.css";

const noticePath = "/fleet/verify-email";
const confirmationPath = "/fleet/confirm-email";
const awaitingPath = "/fleet/awaiting-approval";

function readLinkToken() {
  if (window.location.pathname.replace(/\/$/, "") !== confirmationPath)
    return "";
  const token = window.location.hash.slice(1);
  if (token)
    window.history.replaceState(window.history.state, "", confirmationPath);
  return /^[A-Za-z0-9_-]{43}$/.test(token) ? token : "";
}

// Keep the link in memory only. Remove it from the visible URL before making API calls.
const initialLinkToken = readLinkToken();

function VerificationPage({
  title,
  description,
  icon: Icon = Mail,
  stage,
  children,
}: Readonly<{
  title: string;
  description?: string;
  icon?: LucideIcon;
  stage?: RegistrationStage;
  children: ReactNode;
}>) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
  }, [title]);

  return (
    <PageContainer className="fleet-verification max-w-2xl py-7 text-foreground md:max-w-2xl md:py-12">
      <FleetMeta title={title} noindex />
      <div className="mb-3 flex flex-wrap items-center justify-between gap-x-4">
        <Button asChild variant="ghost" className="-ms-2 px-2">
          <a href="/fleet">
            <ArrowLeft aria-hidden="true" />
            FastMet Fleet
          </a>
        </Button>
        <Button asChild variant="ghost" className="-me-2 px-2">
          <a href={`mailto:${SUPPORT_EMAIL}`}>
            <LifeBuoy aria-hidden="true" />
            Contact support
          </a>
        </Button>
      </div>
      <section
        aria-labelledby="fleet-verification-title"
        className="rounded-lg border border-border bg-card text-card-foreground"
      >
        <RegistrationProgress stage={stage} />
        <div className="space-y-6 p-5 sm:p-8">
          <div className="space-y-3 text-center">
            <span
              className={cn(
                "mx-auto mb-4 grid size-16 place-items-center rounded-full sm:size-18",
                stage === "review"
                  ? "bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300"
                  : "bg-primary/15 text-orange-800 dark:text-primary",
              )}
            >
              <Icon aria-hidden="true" className="size-7" />
            </span>
            <h1
              id="fleet-verification-title"
              ref={heading}
              tabIndex={-1}
              className="text-2xl font-bold tracking-tight outline-none sm:text-3xl"
            >
              {title}
            </h1>
            {description && (
              <p className="mx-auto max-w-md leading-relaxed text-pretty text-muted-foreground">
                {description}
              </p>
            )}
          </div>
          {children}
        </div>
      </section>
    </PageContainer>
  );
}

function LoadingStatus({ children }: Readonly<{ children: string }>) {
  return (
    <p className="flex items-center gap-2 text-sm text-muted-foreground">
      <LoaderCircle
        aria-hidden="true"
        className="size-4 shrink-0 motion-safe:animate-spin"
      />
      {children}
    </p>
  );
}

function ErrorNotice({ message, remaining = 0 }: Readonly<{ message: string; remaining?: number }>) {
  return (
    <Alert variant="destructive">
      <AlertDescription>
        {message}
        {remaining > 0 && <span role="timer"> Try again in {remainingLabel(remaining)}.</span>}
      </AlertDescription>
    </Alert>
  );
}

function VerificationSupport() {
  return (
    <p className="text-sm leading-relaxed text-muted-foreground">
      Use the browser you registered with to{" "}
      <Link
        to={noticePath}
        className="font-semibold text-foreground underline underline-offset-4"
      >
        request another link
      </Link>
      . If you no longer have access to it,{" "}
      <a
        href={`mailto:${SUPPORT_EMAIL}`}
        className="font-semibold text-foreground underline underline-offset-4"
      >
        contact FastMet support
      </a>
      .
    </p>
  );
}

function RegistrationRestartLink() {
  return (
    <Button asChild className="w-full">
      <a href="/fleet/register">Start a new Fleet application</a>
    </Button>
  );
}

function ExpiredRegistration() {
  return (
    <VerificationPage
      title="Your Fleet registration has expired"
      description="The 30-day email verification window has ended. You can apply again with the same Business TIN."
      icon={Clock}
    >
      <RegistrationRestartLink />
    </VerificationPage>
  );
}

function useCooldown() {
  const [deadline, setDeadline] = useState(0);
  const [remaining, setRemaining] = useState(0);

  useEffect(() => {
    if (!deadline) return;
    const timer = window.setInterval(() => {
      const seconds = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setRemaining(seconds);
      if (!seconds) window.clearInterval(timer);
    }, 500);
    return () => window.clearInterval(timer);
  }, [deadline]);

  const start = useCallback((seconds: number) => {
    setDeadline(seconds ? Date.now() + seconds * 1000 : 0);
    setRemaining(seconds);
  }, []);
  return { remaining, start };
}

function remainingLabel(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  const remainder = String(seconds % 60).padStart(2, "0");
  return `${minutes}:${remainder}`;
}

const changeLimitWarning = "Too many email change requests. Please wait before requesting another change.";
const verificationLimitWarning = "Too many verification requests. Please wait before trying again.";

function getErrorCooldown(error: string, changeRemaining: number, verificationRemaining: number) {
  if (error === changeLimitWarning) return changeRemaining;
  if (error === verificationLimitWarning) return verificationRemaining;
  return 0;
}

function VerificationNotice() {
  const navigate = useNavigate();
  const [session] = useState(readRegistrationSession);
  const [pending, setPending] = useState<PendingVerification | null>(null);
  const [registrationExpired, setRegistrationExpired] = useState(false);
  const [loading, setLoading] = useState(Boolean(session));
  const [busy, setBusy] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(false);
  const [email, setEmail] = useState("");
  const emailInput = useRef<HTMLInputElement>(null);
  const editButton = useRef<HTMLButtonElement>(null);
  const wasEditing = useRef(false);
  const { remaining, start } = useCooldown();
  const { remaining: changeRemaining, start: startChangeCooldown } = useCooldown();
  const { remaining: replacementRemaining, start: startReplacementCooldown } = useCooldown();

  useEffect(() => {
    if (!session) return;
    const controller = new AbortController();
    void loadVerificationSession(session, controller.signal).then((result) => {
      if (controller.signal.aborted) return;
      setLoading(false);
      if (!result.ok) {
        if (result.state === "registration_expired") setRegistrationExpired(true);
        else {
          setError(result.rateLimited ? verificationLimitWarning : result.message);
          if (result.retryAfterSeconds) start(result.retryAfterSeconds);
        }
      } else if (result.data.state === "verified") {
        clearRegistrationSession();
        void navigate(awaitingPath, {
          replace: true,
          state: { verified: true },
        });
      } else {
        setPending(result.data);
        start(result.data.retryAfterSeconds);
      }
    });
    return () => controller.abort();
  }, [attempt, navigate, session, start]);

  useEffect(() => {
    if (editing) emailInput.current?.focus();
    else if (wasEditing.current) editButton.current?.focus();
    wasEditing.current = editing;
  }, [editing]);

  async function beginEmailChange() {
    if (!session || !pending || changeRemaining || busy) return;
    setBusy(true);
    setError("");
    const result = await requestEmailChange(session);
    setBusy(false);
    if (result.ok) {
      setEmail(pending.email);
      setEditing(true);
    } else if (result.state === "registration_expired") {
      setRegistrationExpired(true);
    } else {
      setError(result.rateLimited ? changeLimitWarning : result.message);
      if (result.retryAfterSeconds) startChangeCooldown(result.retryAfterSeconds);
    }
  }

  async function resend(replacement?: string) {
    if (!session || !pending || remaining || busy || (replacement !== undefined && replacementRemaining)) return;
    setBusy(true);
    setError("");
    setMessage("");
    const result = await requestVerificationEmail({
      session,
      email: replacement,
    });
    setBusy(false);
    if (!result.ok) {
      if (result.state === "registration_expired") {
        setRegistrationExpired(true);
        return;
      }
      setError(result.rateLimited ? verificationLimitWarning : result.message);
      if (result.retryAfterSeconds) {
        if (replacement === undefined) start(result.retryAfterSeconds);
        else startReplacementCooldown(result.retryAfterSeconds);
      }
      return;
    }
    const delivery = result.data.delivery;
    start(result.data.retryAfterSeconds);
    setPending({ ...pending, email: replacement ?? pending.email, delivery });
    setEditing(false);
    if (delivery === "sent")
      setMessage("A new verification link was sent. Use the latest email.");
    else
      setError(
        "We couldn’t send the verification email. Try again when the timer ends or correct your email address.",
      );
  }

  function submitCorrection(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    void resend(email.trim().toLowerCase());
  }

  if (registrationExpired) return <ExpiredRegistration />;

  const recovery = !pending && !loading;
  const presentation = recovery
    ? {
        title: "Recover your registration",
        description: "Open the verification link in your company inbox. To resend the link or correct the address, return to the browser you used to register.",
        icon: CircleHelp,
      }
    : {
        title: "Verify your email address",
        description: "Verify your company email so FastMet can begin reviewing your application and send the decision to the right address.",
        icon: Mail,
      };
  const verificationRemaining = Math.max(remaining, editing ? replacementRemaining : 0);
  const errorRemaining = getErrorCooldown(error, changeRemaining, verificationRemaining);

  return (
    <VerificationPage
      {...presentation}
      stage={pending ? "email" : undefined}
    >
      {loading && <LoadingStatus>Loading your registration…</LoadingStatus>}
      {error && <ErrorNotice message={error} remaining={errorRemaining} />}
      {session && recovery && (
        <Button
          type="button"
          variant="outline"
          className="w-full"
          onClick={() => {
            setLoading(true);
            setError("");
            setAttempt((value) => value + 1);
          }}
        >
          Check again
        </Button>
      )}
      {recovery && (
        <>
          <p className="text-sm text-muted-foreground">
            You can apply again after the 30-day verification window ends. If you lose access sooner, contact FastMet support.
          </p>
          <RegistrationRestartLink />
        </>
      )}
      {pending ? (
        <>
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 rounded-md bg-muted/70 px-4 py-2">
            <dl className="min-w-0 grow basis-36 space-y-1 py-2">
              <dt className="text-xs text-muted-foreground">Company email</dt>
              <dd className="text-sm font-semibold wrap-anywhere">
                {pending.email}
              </dd>
            </dl>
            {!editing && (
              <Button
                ref={editButton}
                type="button"
                variant="ghost"
                className="-ms-2 px-2 text-xs underline underline-offset-4 sm:ms-0"
                disabled={busy || changeRemaining > 0}
                onClick={() => void beginEmailChange()}
              >
                Change email
              </Button>
            )}
          </div>
          {pending.delivery === "failed" && !error && (
            <ErrorNotice message="The verification email could not be sent. You can request a new link below." />
          )}
          {message && (
            <p className="text-sm font-medium text-green-800 dark:text-green-300">
              {message}
            </p>
          )}
          {remaining > 0 && (
            <p className="text-sm text-muted-foreground">
              You can request another link in {remainingLabel(remaining)}.
            </p>
          )}
          {editing ? (
            <form onSubmit={submitCorrection} className="space-y-3">
              <label
                htmlFor="fleet-correct-email"
                className="block text-sm font-semibold"
              >
                Corrected company email address
              </label>
              <Input
                id="fleet-correct-email"
                ref={emailInput}
                type="email"
                autoComplete="email"
                required
                className="min-h-11 md:text-base"
                aria-describedby="fleet-correct-email-help"
                maxLength={254}
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
              <p
                id="fleet-correct-email-help"
                className="text-sm text-muted-foreground"
              >
                The new address will be saved when you verify it. Requesting a
                new link replaces the old one.
              </p>
              <div className="grid gap-2">
                <Button
                  type="submit"
                  className="w-full"
                  disabled={busy || remaining > 0 || replacementRemaining > 0}
                  aria-busy={busy}
                >
                  {busy ? "Sending…" : "Send verification link"}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  className="justify-self-center"
                  disabled={busy}
                  onClick={() => setEditing(false)}
                >
                  Cancel
                </Button>
              </div>
            </form>
          ) : (
            <Button
              type="button"
              className="w-full"
              disabled={busy || remaining > 0}
              aria-busy={busy}
              onClick={() => void resend()}
            >
              {busy ? "Sending…" : "Resend verification email"}
            </Button>
          )}
          <p className="text-sm leading-relaxed text-muted-foreground">
            Check your spam or junk folder if the email doesn’t arrive. You can
            close this page and use the link later on any device.
          </p>
        </>
      ) : null}
    </VerificationPage>
  );
}

const confirmationPresentation: Record<
  Exclude<LinkState, "registration_expired"> | "loading",
  {
    title: string;
    description?: string;
    icon: LucideIcon;
    stage?: RegistrationStage;
  }
> = {
  loading: { title: "Confirm your email address", icon: Mail },
  valid: {
    title: "Confirm your email address",
    description:
      "Verify your company’s email address to continue with your FastMet Fleet application.",
    icon: Mail,
    stage: "email",
  },
  verified: {
    title: "Email address already verified",
    description: "You can continue to the application status page.",
    icon: MailCheck,
    stage: "review",
  },
  expired: {
    title: "Your verification link has expired",
    description: "Request a new link to the same company email address.",
    icon: Clock,
    stage: "email",
  },
  invalid: {
    title: "This verification link is unavailable",
    description: "Open the latest verification email to continue.",
    icon: Link2Off,
  },
  unavailable_address: {
    title: "This email address can’t be used",
    icon: CircleHelp,
    stage: "email",
  },
};

function EmailConfirmation({ linkToken }: Readonly<{ linkToken: string }>) {
  const navigate = useNavigate();
  const [state, setState] = useState<LinkState | "loading">(
    linkToken ? "loading" : "invalid",
  );
  const [busy, setBusy] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [error, setError] = useState("");
  const [requested, setRequested] = useState(false);
  const { remaining, start } = useCooldown();

  useEffect(() => {
    if (!linkToken) return;
    const controller = new AbortController();
    void checkVerificationLink(linkToken, controller.signal).then((result) => {
      if (controller.signal.aborted) return;
      if (result.ok) setState(result.data.state);
      else {
        setError(result.rateLimited ? verificationLimitWarning : result.message);
        if (result.retryAfterSeconds) start(result.retryAfterSeconds);
      }
    });
    return () => controller.abort();
  }, [attempt, linkToken, start]);

  async function confirm() {
    if (busy || remaining) return;
    setBusy(true);
    setError("");
    const result = await confirmVerificationLink(linkToken);
    setBusy(false);
    if (result.ok && result.data.state === "verified") {
      // A receipt may belong to a different application in this browser.
      void navigate(awaitingPath, { replace: true, state: { verified: true } });
    } else if (!result.ok) {
      setError(result.rateLimited ? verificationLimitWarning : result.message);
      if (result.retryAfterSeconds) start(result.retryAfterSeconds);
      if (result.state) setState(result.state);
    }
  }

  async function resend() {
    if (busy || remaining) return;
    setBusy(true);
    setError("");
    const result = await requestVerificationEmail({ token: linkToken });
    setBusy(false);
    if (!result.ok) {
      if (result.state === "registration_expired") {
        setState(result.state);
        return;
      }
      setError(result.rateLimited ? verificationLimitWarning : result.message);
      if (result.retryAfterSeconds) start(result.retryAfterSeconds);
    } else {
      setRequested(true);
      if (result.data.delivery === "failed") {
        setError(
          "We couldn’t send a new link. Use the browser you registered with or contact FastMet support.",
        );
      }
    }
  }

  let resendLabel = "Request a new link";
  if (busy) {
    resendLabel = "Requesting…";
  } else if (remaining > 0) {
    resendLabel = `Try again in ${remainingLabel(remaining)}`;
  }
  if (state === "registration_expired") return <ExpiredRegistration />;

  return (
    <VerificationPage {...confirmationPresentation[state]}>
      {error && state !== "invalid" && state !== "unavailable_address" && (
        <ErrorNotice message={error} remaining={error === verificationLimitWarning ? remaining : 0} />
      )}
      {state === "loading" &&
        (error ? (
          <Button
            type="button"
            variant="outline"
            className="w-full"
            onClick={() => {
              setError("");
              setAttempt((value) => value + 1);
            }}
          >
            Try again
          </Button>
        ) : (
          <LoadingStatus>Checking your verification link…</LoadingStatus>
        ))}
      {state === "valid" && (
        <Button
          type="button"
          className="w-full"
          onClick={() => void confirm()}
          disabled={busy || remaining > 0}
          aria-busy={busy}
        >
          {busy ? "Verifying…" : "Verify email address"}
        </Button>
      )}
      {state === "verified" && (
        <Button asChild className="w-full">
          <Link to={awaitingPath} state={{ verified: true }} replace>
            View application status
          </Link>
        </Button>
      )}
      {state === "expired" && (
        <>
          {requested ? (
            !error && <p>Check your inbox for the new verification link.</p>
          ) : (
            <Button
              type="button"
              className="w-full"
              onClick={() => void resend()}
              disabled={busy || remaining > 0}
              aria-busy={busy}
            >
              {resendLabel}
            </Button>
          )}
        </>
      )}
      {(state === "expired" ||
        state === "invalid" ||
        state === "unavailable_address") && <VerificationSupport />}
    </VerificationPage>
  );
}

function AwaitingApproval() {
  const { state } = useLocation();
  if (state?.verified !== true) return <Navigate to={noticePath} replace />;

  return (
    <VerificationPage
      title="Your email address is verified"
      description="FastMet has received your Fleet application."
      icon={ClipboardCheck}
      stage="review"
    >
      <div className="space-y-2">
        <h2 className="font-semibold">What’s next?</h2>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Watch your company inbox for the review decision or a request for more
          information.
        </p>
      </div>
      <Button asChild className="w-full">
        <a href="/fleet">Return to FastMet Fleet</a>
      </Button>
    </VerificationPage>
  );
}

export default function FleetEmailVerification() {
  const { pathname } = useLocation();
  const path = pathname.replace(/\/$/, "");
  const [linkToken, setLinkToken] = useState(initialLinkToken);
  useEffect(() => {
    if (path !== confirmationPath) return;
    function updateLink() {
      if (window.location.hash) setLinkToken(readLinkToken());
    }
    updateLink();
    window.addEventListener("hashchange", updateLink);
    return () => window.removeEventListener("hashchange", updateLink);
  }, [path]);

  switch (path) {
    case confirmationPath:
      return <EmailConfirmation key={linkToken} linkToken={linkToken} />;
    case awaitingPath:
      return <AwaitingApproval />;
    default:
      return <VerificationNotice />;
  }
}
