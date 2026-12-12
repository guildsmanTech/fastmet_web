import { useCallback, useEffect, useLayoutEffect, useRef, useState, type SyntheticEvent } from "react";
import { FormProvider, useForm, useWatch, type FieldErrors } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Check, Loader2, LockKeyhole } from "lucide-react";
import ReCAPTCHA from "react-google-recaptcha";
import { Popover } from "radix-ui";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { fleetApplicationsUrl, submitFleetApplication } from "@/api/fleetApplications";
import { storeRegistrationSession } from "@/lib/fleetRegistrationSession";
import { useNavigate } from "react-router-dom";
import { AgreementField } from "./CompanyRegistrationFields";
import { CompanyRegistrationSections, FormSection } from "./CompanyRegistrationSections";
import {
  fleetApplicationDetailsSchema,
  fleetFieldRules,
  independentRepresentativeFields,
  fleetFileFields,
  type FleetFormInput,
  type FleetApplicationDetails,
} from "@/schemas/fleetRegistration";
import CompanyRegistrationReview from "./CompanyRegistrationReview";

interface CompanyRegistrationFormProps {
  reviewing: boolean;
  onReviewChange: (reviewing: boolean) => void;
  onClose: () => void;
  onDirtyChange: (dirty: boolean) => void;
  onBusyChange: (busy: boolean) => void;
}
const defaults: FleetFormInput = {
  companyName: "",
  registeredBusinessName: "",
  businessType: "",
  garageAddress: "",
  dispatchPhone: "",
  companyEmail: "",
  ownerFirstName: "",
  ownerLastName: "",
  ownerMobile: "",
  ownerAddress: "",
  sameAsOwner: false,
  repFirstName: "",
  repLastName: "",
  repAddress: "",
  repPosition: "",
  repMobile: "",
  tin: "",
  acceptTerms: false,
  logo: undefined,
  ownerGovernmentId: undefined,
  repGovernmentId: undefined,
  authorizationLetter: undefined,
  registrationDocument: undefined,
  businessPermit: undefined,
  birCertificate: undefined,
};

const sections = [
  { label: "Company", fields: ["logo", "companyName", "registeredBusinessName", "businessType", "dispatchPhone", "garageAddress", "companyEmail"] },
  { label: "Owner", fields: ["ownerFirstName", "ownerLastName", "ownerMobile", "ownerAddress", "ownerGovernmentId"] },
  { label: "Representative", fields: [
    "repFirstName", "repLastName", "repMobile", "repAddress", "repPosition", "repGovernmentId", "authorizationLetter",
  ] },
  { label: "Documents", fields: ["registrationDocument", "businessPermit", "birCertificate", "tin"] },
] as const satisfies ReadonlyArray<{ label: string; fields: ReadonlyArray<keyof FleetFormInput> }>;

type CaptchaWidget = { size: "normal" | "compact" };
type FocusTarget = { section: number; field?: keyof FleetFormInput } | "continue" | "agreement";

function firstApplicationError(names: ReadonlyArray<string>, sameAsOwner: boolean) {
  const independentFields: ReadonlyArray<keyof FleetFormInput> = independentRepresentativeFields;
  for (const [index, { fields }] of sections.entries()) {
    const field = fields.find((name) => names.includes(name) &&
      !(sameAsOwner && independentFields.includes(name)));
    if (field) return { section: index + 1, field };
  }
}

function getActiveSection(container: HTMLDivElement) {
  // The final section can be too short to reach the usual scroll threshold.
  if (container.scrollTop + container.clientHeight >= container.scrollHeight - 8) {
    return sections.length;
  }

  const threshold = container.getBoundingClientRect().top + 100;
  const sectionElements = [...container.querySelectorAll(".fleet-section")];
  const nextSection = sectionElements.findIndex((section) => section.getBoundingClientRect().top > threshold);
  return nextSection === -1 ? sectionElements.length : Math.max(1, nextSection);
}

export default function CompanyRegistrationForm({
  reviewing,
  onReviewChange,
  onClose,
  onDirtyChange,
  onBusyChange,
}: Readonly<CompanyRegistrationFormProps>) {
  const form = useForm<FleetFormInput, unknown, FleetApplicationDetails>({
    resolver: zodResolver(fleetApplicationDetailsSchema),
    defaultValues: defaults,
    mode: "onSubmit",
    reValidateMode: "onBlur",
    shouldFocusError: false,
    shouldUnregister: false,
  });
  const { setFocus, formState: { isSubmitting, isDirty, errors } } = form;
  const values = useWatch({ control: form.control });
  const sameAsOwner = values.sameAsOwner === true;
  const independentPosition = useRef(defaults.repPosition);
  const completed = sections.map(({ fields }) => fields.every((name) =>
    fleetFieldRules.shape[name].safeParse(values[name]).success,
  ));
  const ownerComplete = completed[1];
  if (sameAsOwner) {
    completed[2] = ownerComplete && fleetFieldRules.shape.repPosition.safeParse(values.repPosition).success;
  }
  const [reviewValues, setReviewValues] = useState<FleetApplicationDetails>();
  const [hasReviewed, setHasReviewed] = useState(false);
  const [focusTarget, setFocusTarget] = useState<FocusTarget | null>(null);
  const editScrollTop = useRef(0);
  const continueButton = useRef<HTMLButtonElement>(null);
  const selectedFiles = useWatch({ control: form.control, name: [...fleetFileFields] });
  const [activeSection, setActiveSection] = useState(1);
  const sectionNav = useRef<HTMLElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const captchaRef = useRef<ReCAPTCHA>(null);
  const captchaSection = useRef<HTMLFieldSetElement>(null);
  const [captchaWidget, setCaptchaWidget] = useState<CaptchaWidget>();
  const activeCaptchaWidget = useRef<CaptchaWidget | null>(null);
  const submitButton = useRef<HTMLButtonElement>(null);
  const captcha = useRef<string | null>(null);
  const [captchaError, setCaptchaError] = useState<string | null>(null);
  const [rateLimitMessage, setRateLimitMessage] = useState<string | null>(null);
  const submitting = useRef(false);
  useLayoutEffect(() => {
    const section = captchaSection.current;
    if (!section) return;
    const fitWidget = () => {
      // reCAPTCHA v2 needs a new widget when switching between its fixed sizes.
      const size = section.clientWidth >= 304 ? "normal" : "compact";
      if (size === activeCaptchaWidget.current?.size) return;
      captcha.current = null;
      captchaRef.current?.reset();
      const widget = { size } satisfies CaptchaWidget;
      activeCaptchaWidget.current = widget;
      setCaptchaWidget(widget);
    };
    fitWidget();
    const observer = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(fitWidget);
    observer?.observe(section);
    return () => {
      observer?.disconnect();
      activeCaptchaWidget.current = null;
      captcha.current = null;
    };
  }, [reviewing]);
  useLayoutEffect(() => {
    // Track files separately because React Hook Form's dirty check can miss File objects.
    onDirtyChange(isDirty || selectedFiles.some(Boolean));
  }, [isDirty, onDirtyChange, selectedFiles]);
  useEffect(() => {
    onBusyChange(isSubmitting);
  }, [isSubmitting, onBusyChange]);
  useLayoutEffect(() => {
    const container = scrollRef.current;
    if (container) container.scrollTop = reviewing ? 0 : editScrollTop.current;
  }, [reviewing]);
  useEffect(() => {
    const container = scrollRef.current;
    if (!container || reviewing) return;
    const update = () => setActiveSection(getActiveSection(container));
    update();
    container.addEventListener("scroll", update, { passive: true });
    return () => container.removeEventListener("scroll", update);
  }, [reviewing]);
  useLayoutEffect(() => {
    const nav = sectionNav.current;
    const active = nav?.querySelector('button[aria-current="step"]');
    if (!nav || !active) return;

    const revealActive = () => {
      if (!window.matchMedia("(width < 640px)").matches) return;
      const track = nav.getBoundingClientRect();
      const item = active.getBoundingClientRect();
      const styles = window.getComputedStyle(nav);
      const left = track.left + Number.parseFloat(styles.paddingLeft);
      const right = track.right - Number.parseFloat(styles.paddingRight);
      if (item.left < left) nav.scrollLeft += item.left - left;
      else if (item.right > right) nav.scrollLeft += item.right - right;
    };
    revealActive();
    window.addEventListener("resize", revealActive);
    return () => window.removeEventListener("resize", revealActive);
  }, [activeSection, reviewing]);
  const jumpToSection = useCallback((number: number, field?: keyof FleetFormInput) => {
    const container = scrollRef.current;
    const section = container?.querySelector(`#fleet-section-${number}`);
    if (!container || !section) return;
    const firstField = field
      ? section.querySelector(`[data-name="${field}"]`)
      : section.querySelector(".fleet-field");
    const control = firstField?.querySelector<HTMLElement>(".fleet-file-choose, .fleet-control");
    container.scrollTop += section.getBoundingClientRect().top - container.getBoundingClientRect().top - 24;
    control?.focus({ preventScroll: true });
    control?.scrollIntoView({ block: "nearest" });
    setActiveSection(number);
  }, []);

  useLayoutEffect(() => {
    if (!focusTarget || isSubmitting) return;
    if (focusTarget === "agreement") setFocus("acceptTerms");
    else if (focusTarget === "continue") continueButton.current?.focus({ preventScroll: true });
    else if (!reviewing) jumpToSection(focusTarget.section, focusTarget.field);
    setFocusTarget(null);
  }, [focusTarget, isSubmitting, jumpToSection, reviewing, setFocus]);

  function resetCaptcha() {
    captcha.current = null;
    captchaRef.current?.reset();
  }

  function leaveReview(target: FocusTarget) {
    form.setValue("acceptTerms", false, { shouldDirty: true });
    form.clearErrors("acceptTerms");
    resetCaptcha();
    setCaptchaError(null);
    setCaptchaWidget(undefined);
    setFocusTarget(target);
    setReviewValues(undefined);
    onReviewChange(false);
  }

  function focusApplicationError(fieldErrors: FieldErrors<FleetFormInput>) {
    const target = firstApplicationError(Object.keys(fieldErrors), sameAsOwner);
    if (!target) return;
    if (reviewing) leaveReview(target);
    else setFocusTarget(target);
  }

  async function handleAction(finalSubmission: boolean) {
    // Guard before validation so a second action cannot clear the first one's busy state.
    if (submitting.current) return;
    submitting.current = true;
    try {
      await form.handleSubmit(
        async (validated) => {
          if (finalSubmission) {
            await submit(validated);
            return;
          }
          editScrollTop.current = scrollRef.current?.scrollTop ?? 0;
          setReviewValues(validated);
          setHasReviewed(true);
          onReviewChange(true);
        },
        focusApplicationError,
      )();
    } finally {
      if (finalSubmission) resetCaptcha();
      submitting.current = false;
    }
  }

  function handleSubmit(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    if (reviewing && (event.nativeEvent as SubmitEvent).submitter !== submitButton.current) return;
    void handleAction(reviewing);
  }

  async function submit(validated: FleetApplicationDetails) {
    const token = captcha.current;
    if (!token) setCaptchaError("Complete the CAPTCHA before submitting.");
    const agreement = fleetFieldRules.shape.acceptTerms.safeParse(validated.acceptTerms);
    if (!agreement.success) {
      form.setError("acceptTerms", { message: agreement.error.issues[0].message });
      setFocusTarget("agreement");
      return;
    }
    if (!token) {
      captchaSection.current?.focus();
      return;
    }
    setRateLimitMessage(null);
    form.clearErrors("root");
    const result = await submitFleetApplication({ ...validated, acceptTerms: agreement.data }, token);
    if (result.ok) {
      onDirtyChange(false);
      if (storeRegistrationSession(result.receipt.registrationSession)) {
        window.location.replace("/fleet/verify-email");
      } else {
        void navigate("/fleet/verify-email", { replace: true });
      }
      return;
    }
    if (result.rateLimited) {
      const wait = result.retryAfterSeconds;
      setRateLimitMessage(wait ? `${result.message} Try again in about ${Math.ceil(wait / 60)} min.` : result.message);
      return;
    }

    const target = firstApplicationError(result.fieldErrors.map(({ name }) => name), sameAsOwner);
    if (target) {
      for (const { name, message } of result.fieldErrors) {
        form.setError(name, { type: "server", message });
      }
      leaveReview(target);
    } else {
      form.setError("root.server", { message: result.message });
    }
  }

  return (
    <FormProvider {...form}>
      {!reviewing && <nav ref={sectionNav} className="fleet-section-nav" aria-label="Application sections">
        {sections.map(({ label }, index) => {
          const number = index + 1;
          const active = activeSection === number;
          const complete = completed[index];

          return (
            <button
              key={label}
              type="button"
              aria-current={active ? "step" : undefined}
              aria-controls={`fleet-section-${number}`}
              onClick={() => jumpToSection(number)}
              className={`${active ? "is-active" : ""} ${complete ? "is-complete" : ""}`}
            >
              <span aria-hidden="true">{complete && !active ? <Check /> : number}</span>
              {label}
              {complete && <span className="sr-only"> (complete)</span>}
            </button>
          );
        })}
        <button type="button" disabled={isSubmitting} onClick={() => void handleAction(false)}>
          <span aria-hidden="true">{sections.length + 1}</span>{" "}Review
        </button>
      </nav>}
      <form
        id="fleet-company-application"
        method="post"
        action={fleetApplicationsUrl}
        encType="multipart/form-data"
        noValidate
        onSubmit={handleSubmit}
        aria-busy={isSubmitting}
        aria-label="Company application"
        className="flex min-h-0 flex-1 flex-col overflow-hidden"
      >
        <div ref={scrollRef} className="fleet-form-scroll">
          {!reviewing && <p className="fleet-required-note">Fields marked <span aria-hidden="true">*</span> are required.</p>}
          <fieldset disabled={isSubmitting} className="fleet-sections disabled:opacity-65">
            <legend className="sr-only">Company application details</legend>
            {!reviewing && (
              <CompanyRegistrationSections
                sameAsOwner={sameAsOwner}
                ownerComplete={ownerComplete}
                onSameAsOwnerChange={(checked) => {
                  if (checked) independentPosition.current = form.getValues("repPosition");
                  form.setValue("sameAsOwner", checked, { shouldDirty: true });
                  form.setValue("repPosition", checked ? "Owner" : independentPosition.current, { shouldDirty: true });
                  form.clearErrors(["repPosition", ...independentRepresentativeFields]);
                }}
              />
            )}
            {reviewing && reviewValues && <>
              <CompanyRegistrationReview values={reviewValues} onEdit={(section) => leaveReview({ section })} />
              <FormSection
                number={5}
                title="Agreement"
                description="Please read the terms and privacy policy before submitting."
              >
                <AgreementField />
                <p className="fleet-agreement-note">Check your company email for the review decision and next steps.</p>
                <fieldset
                  ref={captchaSection}
                  tabIndex={-1}
                  aria-describedby={captchaError ? "fleet-captcha-error" : undefined}
                  className="col-span-full min-w-0"
                >
                  <legend className="sr-only">CAPTCHA verification</legend>
                  {captchaWidget && <ReCAPTCHA
                    key={captchaWidget.size}
                    ref={captchaRef}
                    sitekey={import.meta.env.VITE_RECAPTCHA_SITE_KEY}
                    size={captchaWidget.size}
                    onChange={(value) => {
                      if (activeCaptchaWidget.current !== captchaWidget) return;
                      captcha.current = value;
                      if (value) setCaptchaError(null);
                    }}
                    onExpired={() => {
                      if (activeCaptchaWidget.current !== captchaWidget) return;
                      captcha.current = null;
                      setCaptchaError("CAPTCHA expired. Please verify again.");
                    }}
                    onErrored={() => {
                      if (activeCaptchaWidget.current !== captchaWidget) return;
                      captcha.current = null;
                      setCaptchaError("CAPTCHA could not load. Check your connection and try again.");
                    }}
                  />}
                  {captchaError && <p id="fleet-captcha-error" role="alert" className="mt-2 text-sm text-destructive">{captchaError}</p>}
                </fieldset>
              </FormSection>
            </>}
          </fieldset>
        </div>
        <footer className="fleet-form-footer">
          {reviewing && errors.root?.server?.message && (
            <Alert variant="destructive" className="text-sm">
              <AlertTitle>Application not submitted</AlertTitle>
              <AlertDescription>{errors.root.server.message}</AlertDescription>
            </Alert>
          )}
          <p className="fleet-privacy-note py-2 md:py-0">
            <LockKeyhole className="size-3.5" aria-hidden="true" />
            Only authorized FastMet reviewers can access your supporting documents.
          </p>
          <div className="fleet-footer-actions">
            <Button
              type="button"
              variant="outline"
              disabled={isSubmitting}
              onClick={reviewing ? () => leaveReview("continue") : onClose}
              className="fleet-cancel"
            >
              {reviewing ? "Back" : "Cancel"}
            </Button>
            {!reviewing ? (
              <Button ref={continueButton} type="submit" disabled={isSubmitting} className="fleet-submit">
                {hasReviewed ? "Return to review" : "Continue to review"}
              </Button>
            ) : <Popover.Root open={Boolean(rateLimitMessage)} onOpenChange={(open) => { if (!open) setRateLimitMessage(null); }}>
              <Popover.Anchor asChild>
                <Button ref={submitButton} type="submit" disabled={isSubmitting} className="fleet-submit">
                  {isSubmitting && <Loader2 className="motion-safe:animate-spin" aria-hidden="true" />}
                  {isSubmitting ? "Submitting application…" : "Submit application"}
                </Button>
              </Popover.Anchor>
              <Popover.Content side="top" align="end" sideOffset={8}
                aria-label="Application submission limit"
                onOpenAutoFocus={(event) => event.preventDefault()}
                onCloseAutoFocus={(event) => {
                  event.preventDefault();
                  if (document.activeElement === document.body) submitButton.current?.focus();
                }}
                onInteractOutside={(event) => event.preventDefault()}
                className="z-60 w-72 max-w-[calc(100vw-32px)] rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 shadow-lg">
                <div role="alert">
                  <p className="font-semibold">Registration temporarily limited</p>
                  <p className="mt-1 text-muted-foreground">{rateLimitMessage}</p>
                </div>
                <Popover.Close asChild><Button type="button" variant="outline" size="sm" className="mt-3 cursor-pointer">Dismiss</Button></Popover.Close>
              </Popover.Content>
            </Popover.Root>}
          </div>
        </footer>
      </form>
    </FormProvider>
  );
}
