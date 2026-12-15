import {useEffect, useRef, useState} from "react";
import {Check, Copy, Loader2, MessageSquareText} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {Button} from "@/components/ui/button";
import {OtpCountdown} from "@/components/ui/OtpCountdown";
import {
  buildSmsUrl,
  getWebTextInStatus,
  type TextInAttempt,
  type TextInStatus,
} from "@/api/textIn";
import {formatPHNumber} from "@/helper/format";

const POLL_MS = 3000;

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  attempt: TextInAttempt | null;
  session: string;
  title?: string;
  /**
   * Runs once the text is matched. Return an error to show it with a retry
   * (the verifyToken lasts 10 minutes).
   */
  onVerified: (verifyToken: string) => Promise<{error?: string} | void>;
  /** A new code needs a new captcha: the parent closes this and asks again. */
  onNewCode: () => void;
};

function CopyButton({label, value}: {label: string; value: string}) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2500);
    return () => clearTimeout(timer);
  }, [copied]);

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      className="flex-1 cursor-pointer"
      onClick={() => {
        navigator.clipboard
          .writeText(value)
          .then(() => setCopied(true))
          .catch(() => undefined);
      }}
    >
      {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
      {copied ? "Copied" : label}
    </Button>
  );
}

/**
 * "Text this code to FastMet" dialog. Shows the exact text and the FastMet
 * number (with an `sms:` link on phones), then polls until the server
 * matches a text from the visitor's number. We never text back.
 */
export default function TextInModal({
  open,
  onOpenChange,
  attempt,
  session,
  title = "Verify your number",
  onVerified,
  onNewCode,
}: Props) {
  const [status, setStatus] = useState<TextInStatus["status"]>("pending");
  const [hints, setHints] = useState<{wrongSender: string | null; wrongWord: string | null}>({
    wrongSender: null,
    wrongWord: null,
  });
  const [reason, setReason] = useState<string | null>(null);
  const [verifyToken, setVerifyToken] = useState<string | null>(null);
  const [finishing, setFinishing] = useState(false);
  const [finishError, setFinishError] = useState("");
  const onVerifiedRef = useRef(onVerified);
  useEffect(() => {
    onVerifiedRef.current = onVerified;
  }, [onVerified]);

  const isPhone =
    typeof navigator !== "undefined" && /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
  const isIos =
    typeof navigator !== "undefined" && /iPhone|iPad|iPod/i.test(navigator.userAgent);

  const finish = async (token: string) => {
    setFinishing(true);
    setFinishError("");
    try {
      const result = await onVerifiedRef.current(token);
      if (result?.error) setFinishError(result.error);
    } catch {
      setFinishError("Network error. Please try again.");
    } finally {
      setFinishing(false);
    }
  };

  // Poll while the code is pending. The tab may sleep while the visitor is
  // in the Messages app, so also check when it becomes visible again.
  useEffect(() => {
    if (!open || !attempt || status !== "pending") return;
    let cancelled = false;
    const check = async () => {
      try {
        const result = await getWebTextInStatus(attempt.attemptId, session);
        if (cancelled) return;
        if (!result.ok) {
          // 404: not this session's code (or gone); a new code is needed.
          if (result.status === 404) setStatus("expired");
          return;
        }
        const next = result.data;
        setHints({wrongSender: next.wrongSender ?? null, wrongWord: next.wrongWord ?? null});
        setReason(next.reason ?? null);
        if (next.status === "verified" && next.verifyToken) {
          setStatus("verified");
          setVerifyToken(next.verifyToken);
          void finish(next.verifyToken);
        } else if (next.status === "failed" || next.status === "expired") {
          setStatus(next.status);
        }
      } catch {
        // Network blip: the next poll tries again.
      }
    };
    const timer = setInterval(() => void check(), POLL_MS);
    const onVisible = () => {
      if (document.visibilityState === "visible") void check();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      cancelled = true;
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [open, attempt, session, status]);

  if (!attempt) return null;

  const from = formatPHNumber(attempt.phoneNumber);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="gap-5 max-w-sm rounded-2xl"
        onInteractOutside={(e) => e.preventDefault()}
      >
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>
            From <span className="font-semibold text-foreground">{from}</span>, text the
            message below to FastMet. Regular SMS rate applies. We won&apos;t text back.
          </DialogDescription>
        </DialogHeader>

        <div className="p-4 space-y-3 rounded-xl border border-gray-200 bg-gray-50">
          <div>
            <p className="text-xs text-gray-500">Text this</p>
            <p className="font-mono text-lg font-bold tracking-wide text-gray-900 break-all">
              {attempt.message}
            </p>
          </div>
          <div>
            <p className="text-xs text-gray-500">To FastMet</p>
            <p className="text-lg font-bold text-gray-900">{attempt.toNumber}</p>
          </div>
          <div className="flex gap-2">
            <CopyButton label="Copy text" value={attempt.message} />
            <CopyButton label="Copy number" value={attempt.toNumber} />
          </div>
          {isPhone && status === "pending" && (
            <Button asChild className="w-full text-white cursor-pointer">
              <a href={buildSmsUrl(isIos, attempt.smsTo, attempt.message)}>
                <MessageSquareText className="size-4" />
                Open Messages
              </a>
            </Button>
          )}
        </div>

        {status === "pending" && hints.wrongWord && (
          <p role="alert" className="p-3 text-xs text-orange-800 bg-orange-50 rounded-lg">
            We got your text, but it was missing the word {hints.wrongWord}. Send exactly{" "}
            <span className="font-semibold">{attempt.message}</span>.
          </p>
        )}
        {status === "pending" && hints.wrongSender && (
          <p role="alert" className="p-3 text-xs text-orange-800 bg-orange-50 rounded-lg">
            We got your text from {hints.wrongSender}. Send it again from{" "}
            <span className="font-semibold">{from}</span>. On a dual-SIM phone, pick that SIM.
          </p>
        )}

        {status === "pending" && (
          <p
            aria-live="polite"
            className="flex gap-2 justify-center items-center text-sm text-gray-600"
          >
            <Loader2 className="animate-spin size-4" />
            Waiting for your text ·{" "}
            <OtpCountdown
              key={attempt.attemptId}
              seconds={Math.max(1, attempt.expiresInSeconds)}
              label="{s}s left"
              onDone={() => setStatus("expired")}
            />
          </p>
        )}

        {status === "verified" && (
          <div className="space-y-3">
            <p aria-live="polite" className="text-sm font-semibold text-center text-green-700">
              Number verified{finishing ? ". Please wait…" : "."}
            </p>
            {finishError && (
              <>
                <p role="alert" className="text-xs text-center text-red-600">
                  {finishError}
                </p>
                {verifyToken && (
                  <Button
                    type="button"
                    className="w-full text-white cursor-pointer"
                    disabled={finishing}
                    onClick={() => void finish(verifyToken)}
                  >
                    Try again
                  </Button>
                )}
              </>
            )}
          </div>
        )}

        {(status === "expired" || status === "failed") && (
          <div className="space-y-3">
            <p role="alert" className="text-xs text-center text-red-600">
              {status === "failed"
                ? reason || "We couldn't verify this number."
                : "This code expired. If you already sent it, it may not have reached us."}
            </p>
            <Button type="button" className="w-full text-white cursor-pointer" onClick={onNewCode}>
              Get a new code
            </Button>
          </div>
        )}

        <Button
          type="button"
          variant="outline"
          className="w-full cursor-pointer"
          disabled={finishing}
          onClick={() => onOpenChange(false)}
        >
          Cancel
        </Button>
      </DialogContent>
    </Dialog>
  );
}
