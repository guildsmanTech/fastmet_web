import React, {useRef, useState} from "react";
import PhoneInput from "react-phone-input-2";
import LoaderModal from "../modals/Loader";
import SuccessModal from "../modals/Success";
import ReCAPTCHA from "react-google-recaptcha";
import {Loader2} from "lucide-react";
import TextInModal from "../modals/TextInModal";
import {newTextInSession, startWebTextIn, type TextInAttempt} from "@/api/textIn";
import {userRegistrationSchema} from "@/schemas/userRegistration";
import {formatPHNumber} from "@/helper/format";
import {OtpCountdown} from "@/components/ui/OtpCountdown";
import {useAllowedDomains} from "@/hooks/useAllowedDomains";

interface FormData {
  firstName: string;
  lastName: string;
  contactNumber: string;
  email: string;
  gender: string;
}

const GENDER_OPTIONS = [
  {value: "male", label: "Male"},
  {value: "female", label: "Female"},
];

const API_URL = import.meta.env.VITE_API_URL;

export default function UserForm() {
  const [formData, setFormData] = useState<FormData>({
    firstName: "",
    lastName: "",
    contactNumber: "",
    email: "",
    gender: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  // Captcha
  const captchaRef = useRef<ReCAPTCHA>(null);
  const [captchaValue, setCaptchaValue] = useState<string | null>(null);

  // Text-in: the visitor texts a code from the number to FastMet.
  const [textInOpen, setTextInOpen] = useState(false);
  const [textInAttempt, setTextInAttempt] = useState<TextInAttempt | null>(null);
  const [textInSession] = useState(newTextInSession);
  const [sendRateLimit, setSendRateLimit] = useState<number | null>(null);
  const [ipLimitReached, setIpLimitReached] = useState(false);

  const allowedDomains = useAllowedDomains();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const {name, value} = e.target;
    setFormData((prev) => ({...prev, [name]: value}));
    if (errors[name]) setErrors((prev) => ({...prev, [name]: ""}));
  };

  const handleEmailBlur = () => {
    if (formData.email) {
      const domain = formData.email.split("@")[1]?.toLowerCase().trim() ?? "";
      if (!allowedDomains.includes(domain)) {
        setErrors((prev) => ({
          ...prev,
          email: `Only ${allowedDomains.join(", ")} addresses are accepted`,
        }));
      }
    }
  };

  const formSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const parsed = userRegistrationSchema.safeParse(formData);
    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {};
      parsed.error.issues.forEach((issue) => {
        const field = issue.path[0] as string;
        fieldErrors[field] = issue.message;
      });
      setErrors(fieldErrors);
      return;
    }

    if (!captchaValue) {
      setErrors({form: "Please complete the captcha."});
      return;
    }

    try {
      setLoading(true);
      const started = await startWebTextIn({
        phoneNumber: formData.contactNumber,
        captcha: captchaValue,
        session: textInSession,
        purpose: "pre-register",
        email: formData.email,
      });
      // A captcha token is single-use, whatever the outcome.
      captchaRef.current?.reset();
      setCaptchaValue(null);

      if (started.ok) {
        setTextInAttempt(started.data as TextInAttempt);
        setTextInOpen(true);
      } else if (started.status === 429) {
        if (started.data.code === "IP_LIMIT_REACHED") {
          setIpLimitReached(true);
        } else {
          setSendRateLimit(started.retryAfter ?? 60);
        }
      } else {
        setErrors({
          form:
            started.data.error ||
            started.data.message ||
            "Couldn't start. Please try again.",
        });
      }
    } catch {
      setErrors({form: "Network error. Please try again."});
    } finally {
      setLoading(false);
    }
  };

  // The text matched: save the registration with the phone verifyToken.
  const handleVerified = async (verifyToken: string) => {
    try {
      const registerRes = await fetch(`${API_URL}/api/register/register-user`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${verifyToken}`,
        },
        body: JSON.stringify(formData),
      });
      const registerData = await registerRes.json().catch(() => ({}));
      if (registerRes.ok) {
        handleVerifySuccess();
        return;
      }
      return {error: registerData.error ?? "Server error. Please try again."};
    } catch {
      return {error: "Network error. Please try again."};
    }
  };

  const handleVerifySuccess = () => {
    setTextInOpen(false);
    setSuccess(true);
    setFormData({
      firstName: "",
      lastName: "",
      contactNumber: "+63",
      email: "",
      gender: "",
    });
    captchaRef.current?.reset();
    setCaptchaValue(null);
    setErrors({});
  };

  const emailIsValid =
    formData.email.trim() !== "" &&
    (() => {
      const domain = formData.email.split("@")[1]?.toLowerCase().trim() ?? "";
      return domain !== "" && allowedDomains.includes(domain);
    })();

  const isFormValid =
    formData.firstName.trim() !== "" &&
    formData.lastName.trim() !== "" &&
    formData.contactNumber.trim() !== "" &&
    emailIsValid &&
    formData.gender.trim() !== "" &&
    captchaValue !== null;

  return (
    <div className="flex items-center justify-center">
      <div className="w-full lg:flex-1 max-w-2xl mx-auto lg:mx-0 px-4 lg:px-6">
        <p className="font-semibold text-base md:text-lg lg:text-xl text-center mb-8 text-gray-900">
          User's Pre-Registration
        </p>

        <form onSubmit={formSubmit} className="space-y-6">
          {/* ── Name ─────────────────────────────────────────────────────── */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-2">
              <label className="block text-sm font-semibold text-gray-900">
                First Name
              </label>
              <input
                type="text"
                name="firstName"
                placeholder="Juan"
                value={formData.firstName}
                onChange={handleChange}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
              />
              {errors.firstName && (
                <p className="text-red-500 text-xs">{errors.firstName}</p>
              )}
            </div>
            <div className="flex flex-col gap-2">
              <label className="block text-sm font-semibold text-gray-900">
                Last Name
              </label>
              <input
                type="text"
                name="lastName"
                placeholder="dela Cruz"
                value={formData.lastName}
                onChange={handleChange}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
              />
              {errors.lastName && (
                <p className="text-red-500 text-xs">{errors.lastName}</p>
              )}
            </div>
          </div>

          {/* ── Contact + Email ───────────────────────────────────────────── */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-2">
              <label className="block text-sm font-semibold text-gray-900">
                Contact Number
              </label>
              <PhoneInput
                country="ph"
                value={formData.contactNumber}
                onChange={(value) => {
                  // IMPORTANT: do not reformat here aggressively
                  setFormData((prev) => ({
                    ...prev,
                    contactNumber: value,
                  }));
                }}
                inputProps={{
                  maxLength: 15,
                  onPaste: (e: React.ClipboardEvent<HTMLInputElement>) => {
                    e.preventDefault();

                    const pasted = e.clipboardData.getData("Text");
                    const formatted = formatPHNumber(pasted);

                    setFormData((prev) => ({
                      ...prev,
                      contactNumber: formatted,
                    }));
                  },
                }}
                onlyCountries={["ph"]}
                countryCodeEditable={false}
                disableDropdown
                inputClass="!w-full !py-2.5 !px-12 !rounded-lg !text-sm !h-auto !border-gray-300"
                buttonClass="!border !border-gray-300 !rounded-l-lg !bg-white"
              />
              {errors.contactNumber && (
                <p className="text-red-500 text-xs">{errors.contactNumber}</p>
              )}
            </div>
            <div className="flex flex-col gap-2">
              <label className="block text-sm font-semibold text-gray-900">
                Email Address
              </label>
              <input
                type="email"
                name="email"
                placeholder="juandelacruz@gmail.com"
                value={formData.email}
                onChange={handleChange}
                onBlur={handleEmailBlur}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
              />
              {errors.email && (
                <p className="text-red-500 text-xs">{errors.email}</p>
              )}
            </div>
          </div>

          {/* ── Gender ─────────────────────────────────────────────────────── */}
          <div className="flex flex-col gap-2">
            <label className="block text-sm font-semibold text-gray-900">
              Gender
            </label>
            <div className="flex gap-2 flex-wrap">
              {GENDER_OPTIONS.map((option) => {
                const isSelected = formData.gender === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => {
                      setFormData((prev) => ({
                        ...prev,
                        gender: option.value,
                      }));
                      if (errors.gender)
                        setErrors((prev) => ({...prev, gender: ""}));
                    }}
                    className={`
                      px-4 py-2 rounded-lg border-2 text-xs font-semibold transition-all duration-200 cursor-pointer
                      ${
                        isSelected
                          ? "border-primary bg-primary text-white shadow-sm"
                          : "border-gray-200 bg-white text-gray-600 hover:border-gray-300"
                      }
                    `}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
            {errors.gender && (
              <p className="text-red-500 text-xs">{errors.gender}</p>
            )}
          </div>

          {/* ── Form error ────────────────────────────────────────────────── */}
          {ipLimitReached ? (
            <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3 space-y-1">
              <p className="text-red-600 text-xs text-center font-semibold">
                Registration limit reached for your network.
              </p>
              <p className="text-red-500 text-xs text-center">
                If you think this is a mistake,{" "}
                <a href="/" className="underline font-medium">
                  message us
                </a>{" "}
                and we&apos;ll look into it.
              </p>
            </div>
          ) : errors.form ? (
            <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3">
              <p className="text-red-600 text-xs text-center">{errors.form}</p>
            </div>
          ) : null}

          {/* ── Captcha + Submit ──────────────────────────────────────────── */}
          <div className="flex flex-col items-center gap-4 pt-2">
            <ReCAPTCHA
              ref={captchaRef}
              sitekey={import.meta.env.VITE_RECAPTCHA_SITE_KEY}
              onChange={setCaptchaValue}
              theme="light"
              size="normal"
            />
            {sendRateLimit !== null ? (
              <button
                type="button"
                disabled
                className="w-full py-3 rounded-lg font-semibold text-sm text-white bg-primary opacity-60 cursor-not-allowed"
              >
                <OtpCountdown
                  seconds={sendRateLimit}
                  label="Try again in {s}s"
                  onDone={() => setSendRateLimit(null)}
                />
              </button>
            ) : (
              <button
                type="submit"
                disabled={loading || !isFormValid}
                className={`
                  w-full py-3 rounded-lg font-semibold text-sm text-white transition-all duration-200
                  ${
                    loading || !isFormValid
                      ? "bg-primary opacity-60 cursor-not-allowed"
                      : "bg-primary hover:bg-orange-500 cursor-pointer"
                  }
                `}
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <Loader2 className="size-4 animate-spin" />
                    Please wait…
                  </span>
                ) : (
                  "Submit User's Pre-Registration"
                )}
              </button>
            )}
          </div>
        </form>
      </div>

      {/* ── Text-in dialog ─────────────────────────────────────────────────────── */}
      <TextInModal
        open={textInOpen}
        onOpenChange={setTextInOpen}
        attempt={textInAttempt}
        session={textInSession}
        onVerified={handleVerified}
        onNewCode={() => {
          // A new code needs a fresh captcha.
          setTextInOpen(false);
          setErrors({form: "Please complete the captcha to get a new code."});
        }}
      />

      <LoaderModal open={loading} />
      <SuccessModal isOpen={success} setIsOpen={setSuccess} userType="client" />
    </div>
  );
}
