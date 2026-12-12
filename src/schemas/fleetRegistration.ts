import { z } from "zod";
import { normalizeFleetMobile } from "@/lib/fleetMobile";
import { isFleetName } from "@/lib/fleetName";
import { normalizeFleetWhitespace } from "@/lib/fleetWhitespace";
export const fleetBusinessTypes = [
  "Sole proprietor",
  "Partnership",
  "Corporation",
  "Cooperative",
] as const;

const requiredText = z
  .string()
  .min(1, "This field is required.")
  .max(250, "Use 250 characters or fewer.");
const text = z.string().trim().pipe(requiredText);
const normalizedText = z.string().transform(normalizeFleetWhitespace).pipe(requiredText);
const personalName = normalizedText
  .refine(isFleetName, "Enter a name using letters, spaces, hyphens, or apostrophes.");
const positionTokens = /(?:\p{L}(?:(?!\p{Default_Ignorable_Code_Point})[\p{Mn}\p{Mc}])*|[ '\u2010\u2011\u2019.&()-])/gu;
const representativePosition = normalizedText.refine(
  (value) => /\p{L}/u.test(value) && value === value.match(positionTokens)?.join(""),
  "Enter a position using letters, spaces, hyphens, apostrophes, periods, ampersands, or parentheses.",
);
export const businessTinPattern = /^(?:\d{9}|\d{12}|\d{3}-\d{3}-\d{3}(?:-\d{3})?)$/;
const mobile = z.string().transform(normalizeFleetMobile).refine(
  (value) => /^09\d{9}$/.test(value),
  "Enter a PH mobile number: 09XX XXX XXXX or +63 9XX XXX XXXX.",
);
const fleetRegistrationSchema = z
  .object({
    companyName: text,
    registeredBusinessName: text,
    businessType: z.enum(fleetBusinessTypes, {
      error: "Choose a business type.",
    }),
    garageAddress: text,
    dispatchPhone: mobile,
    companyEmail: z.string().trim().toLowerCase().pipe(z.email("Enter a valid email address.").max(254)),
    ownerFirstName: personalName,
    ownerLastName: personalName,
    ownerMobile: mobile,
    ownerAddress: text,
    repPosition: representativePosition,
    sameAsOwner: z.boolean(),
    // The API receives a digit string so TINs retain their leading zeroes.
    tin: z
      .string()
      .trim()
      .regex(
        businessTinPattern,
        "Enter 9 or 12 digits, optionally grouped with dashes.",
      )
      .transform((v) => v.replaceAll("-", "")),
    acceptTerms: z.literal(true, { error: "Agree to the terms before submitting." }),
  })
  .strict();
export const fleetFileFields = [
  "logo",
  "ownerGovernmentId",
  "repGovernmentId",
  "authorizationLetter",
  "registrationDocument",
  "businessPermit",
  "birCertificate",
] as const;
export type FleetFileField = (typeof fleetFileFields)[number];
// Check the filename against the browser-reported MIME type for early feedback.
const fileExtensions = new Map([
  ["image/jpeg", /\.jpe?g$/i],
  ["image/png", /\.png$/i],
  ["application/pdf", /\.pdf$/i],
]);

function fileError(file: File, logo: boolean) {
  if (file.size === 0) return "The file is empty.";
  if (file.size > 10 * 1024 * 1024) return "Choose a file no larger than 10 MB.";
  const extension = fileExtensions.get(file.type);
  if (!extension || (logo && file.type === "application/pdf")) {
    return logo ? "Choose a JPG or PNG image." : "Choose a JPG, PNG or PDF file.";
  }
  if (!extension.test(file.name)) return "Choose a file with an extension that matches its type.";
  return "";
}

// The form keeps files in memory; only the normalized submission is sent to the API.
const applicationFile = (logo = false) =>
  z
    .custom<File | undefined>((value) => value === undefined || value instanceof File)
    .superRefine((file, context) => {
      const message = file ? fileError(file, logo) : "Upload this document.";
      if (message) context.addIssue({ code: "custom", message });
    });

const independentRepresentative = z.object({
  repFirstName: personalName,
  repLastName: personalName,
  repMobile: mobile,
  repAddress: text,
  repGovernmentId: applicationFile(),
  authorizationLetter: applicationFile(),
});

export const independentRepresentativeFields = [
  "repFirstName", "repLastName", "repMobile", "repAddress", "repGovernmentId", "authorizationLetter",
] as const;

export const fleetFieldRules = fleetRegistrationSchema.extend({
  ...independentRepresentative.shape,
  businessType: z.string().pipe(fleetRegistrationSchema.shape.businessType),
  acceptTerms: z.boolean().pipe(fleetRegistrationSchema.shape.acceptTerms),
  logo: applicationFile(true),
  ownerGovernmentId: applicationFile(),
  registrationDocument: applicationFile(),
  businessPermit: applicationFile(),
  birCertificate: applicationFile(),
});
const sharedRepresentative = fleetFieldRules.extend({
  sameAsOwner: z.literal(true),
  repFirstName: z.string(),
  repLastName: z.string(),
  repMobile: z.string(),
  repAddress: z.string(),
  repGovernmentId: z.custom<File>((value) => value instanceof File).optional(),
  authorizationLetter: z.custom<File>((value) => value instanceof File).optional(),
});
const separateRepresentative = fleetFieldRules.extend({ sameAsOwner: z.literal(false) });

export const fleetApplicationDetailsSchema = z.discriminatedUnion("sameAsOwner", [
  sharedRepresentative.extend({ acceptTerms: z.boolean() }),
  separateRepresentative.extend({ acceptTerms: z.boolean() }),
]);
export const fleetApplicationFormSchema = z.discriminatedUnion("sameAsOwner", [
  sharedRepresentative,
  separateRepresentative,
]);
export type FleetFormInput = z.input<typeof fleetApplicationDetailsSchema>;
export type FleetApplicationDetails = z.output<typeof fleetApplicationDetailsSchema>;
export type FleetFormOutput = z.output<typeof fleetApplicationFormSchema>;
