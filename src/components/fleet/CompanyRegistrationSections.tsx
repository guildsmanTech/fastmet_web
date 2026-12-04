import type { ReactNode } from "react";
import { CircleAlert, Info } from "lucide-react";
import { Switch } from "radix-ui";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { FieldGroup, FieldSet, FieldLegend } from "@/components/ui/field";
import { businessTinPattern } from "@/schemas/fleetRegistration";
import { BusinessTypeField, FileField, TextField } from "./CompanyRegistrationFields";

export function FormSection({
  title,
  number,
  description,
  children,
  headingAction,
  notice,
}: Readonly<{
  title: string;
  number: number;
  description: string;
  children: ReactNode;
  headingAction?: ReactNode;
  notice?: ReactNode;
}>) {
  const id = `fleet-section-${number}`;
  return (
    <FieldSet id={id} aria-describedby={`${id}-description`} className="fleet-section">
      <FieldLegend className="sr-only">{title}</FieldLegend>
      <div className="fleet-section-heading">
        <div>
          <h3 aria-hidden="true">{title}</h3>
          <p id={`${id}-description`}>{description}</p>
        </div>
        {headingAction}
      </div>
      {notice}
      <FieldGroup className="fleet-section-fields">{children}</FieldGroup>
    </FieldSet>
  );
}

export function CompanyRegistrationSections({
  sameAsOwner, ownerComplete, onSameAsOwnerChange,
}: Readonly<{
  sameAsOwner: boolean;
  ownerComplete: boolean;
  onSameAsOwnerChange: (checked: boolean) => void;
}>) {
  return (
    <>
      <FormSection
        number={1}
        title="Company details"
        description="Your business name and contact details."
      >
        <FileField name="logo" label="Company logo" />
        <TextField
          name="companyName"
          label="Company name (trade name)"
          autoComplete="section-company organization"
        />
        <TextField name="registeredBusinessName" label="Registered business name" />
        <BusinessTypeField />
        <TextField
          name="dispatchPhone"
          label="Dispatch phone"
          type="tel"
          autoComplete="section-company tel"
        />
        <TextField
          name="garageAddress"
          label="Garage address"
          autoComplete="section-garage street-address"
        />
        <TextField
          name="companyEmail"
          label="Company email"
          type="email"
          autoComplete="section-company email"
          hint="Application decisions and sign-in details go to this address."
        />
      </FormSection>
      <FormSection
        number={2}
        title="Company Owner Information"
        description="Provide contact details and identification for the owner."
      >
        <TextField name="ownerFirstName" label="First name" autoComplete="section-owner given-name" />
        <TextField name="ownerLastName" label="Last name" autoComplete="section-owner family-name" />
        <TextField name="ownerMobile" label="Mobile number" autoComplete="section-owner tel" />
        <TextField name="ownerAddress" label="Owner address" autoComplete="section-owner street-address" />
        <FileField name="ownerGovernmentId" label="Government-issued ID" />
      </FormSection>
      <FormSection
        number={3}
        title="Authorized Representative Information"
        description="Who should we contact about this application?"
        headingAction={
          <label className="fleet-same-owner" htmlFor="fleet-same-owner">
            <Switch.Root
              id="fleet-same-owner"
              name="sameAsOwner"
              checked={sameAsOwner}
              onCheckedChange={onSameAsOwnerChange}
            >
              <Switch.Thumb />
            </Switch.Root>
            Same as owner
          </label>
        }
        notice={sameAsOwner && (
          <Alert
            role={ownerComplete ? "status" : "alert"}
            className={ownerComplete ? "mb-5" : "mb-5 border-amber-200 bg-amber-50 text-amber-900"}
          >
            {ownerComplete ? <Info aria-hidden="true" /> : <CircleAlert aria-hidden="true" />}
            <AlertDescription className={ownerComplete ? undefined : "text-amber-900"}>
              {ownerComplete
                ? "The representative’s contact details and ID come from the company owner."
                : "Complete the company owner’s contact details and upload a valid government-issued ID to use Same as owner."}
            </AlertDescription>
          </Alert>
        )}
      >
        {!sameAsOwner && (
          <>
            <TextField name="repFirstName" label="First name" autoComplete="section-representative given-name" />
            <TextField name="repLastName" label="Last name" autoComplete="section-representative family-name" />
            <TextField name="repMobile" label="Mobile number" autoComplete="section-representative tel" />
            <TextField name="repAddress" label="Address" autoComplete="section-representative street-address" />
          </>
        )}
        {/* Remount Position when independent fields are removed so its grid cell stays visible. */}
        <TextField
          key={sameAsOwner ? "owner-position" : "independent-position"}
          name="repPosition"
          label="Position"
          autoComplete="section-representative organization-title"
        />
        {!sameAsOwner && (
          <>
            <FileField name="repGovernmentId" label="Government-issued ID" />
            <FileField name="authorizationLetter" label="Authorization letter" />
          </>
        )}
      </FormSection>
      <FormSection
        number={4}
        title="Business documents"
        description="Upload clear, complete copies of the company’s documents."
      >
        <FileField name="registrationDocument" label="DTI or SEC registration" />
        <FileField name="businessPermit" label="Mayor’s / Business Permit" />
        <FileField name="birCertificate" label="BIR Certificate (Form 2303)" />
        <TextField
          name="tin"
          label="Business TIN"
          inputMode="numeric"
          pattern={businessTinPattern.source}
          hint="Enter 9 or 12 digits from your BIR Certificate of Registration. Hyphens between groups of three are optional."
        />
      </FormSection>
    </>
  );
}
