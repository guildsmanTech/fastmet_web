import type { ReactNode } from "react";
import { SquarePen } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { FleetApplicationDetails } from "@/schemas/fleetRegistration";
import { ReviewDocument } from "./ReviewDocument";

function ReviewValue({ label, value }: Readonly<{ label: string; value: string }>) {
  return <div><dt>{label}</dt><dd>{value}</dd></div>;
}

function ReviewSection({
  title, onEdit, children, note,
}: Readonly<{ title: string; onEdit: () => void; children: ReactNode; note?: string }>) {
  return (
    <section className="fleet-section" aria-label={title}>
      <div className="fleet-section-heading fleet-review-heading">
        <h3 className="min-w-0">{title}</h3>
        <Button variant="ghost" size="sm" type="button" className="min-h-11" onClick={onEdit} aria-label={`Edit ${title.toLowerCase()}`}>
          <SquarePen className="size-3.5" aria-hidden="true" />
          Edit
        </Button>
      </div>
      {note && <p className="mb-4 text-sm text-muted-foreground">{note}</p>}
      <dl className="fleet-section-fields fleet-review-values">{children}</dl>
    </section>
  );
}

export default function CompanyRegistrationReview({
  values, onEdit,
}: Readonly<{ values: FleetApplicationDetails; onEdit: (section: number) => void }>) {
  const ownerName = `${values.ownerFirstName} ${values.ownerLastName}`;
  const shared = values.sameAsOwner;
  return (
    <>
      <ReviewSection title="Company details" onEdit={() => onEdit(1)}>
        <ReviewValue label="Company name (trade name)" value={values.companyName} />
        <ReviewValue label="Registered business name" value={values.registeredBusinessName} />
        <ReviewValue label="Business type" value={values.businessType} />
        <ReviewValue label="Dispatch phone" value={values.dispatchPhone} />
        <ReviewValue label="Garage address" value={values.garageAddress} />
        <ReviewValue label="Company email" value={values.companyEmail} />
        <ReviewDocument label="Company logo" file={values.logo} />
      </ReviewSection>
      <ReviewSection title="Company Owner Information" onEdit={() => onEdit(2)}>
        <ReviewValue label="Name" value={ownerName} />
        <ReviewValue label="Mobile number" value={values.ownerMobile} />
        <ReviewValue label="Owner address" value={values.ownerAddress} />
        <ReviewDocument label="Government-issued ID" file={values.ownerGovernmentId} />
      </ReviewSection>
      <ReviewSection
        title="Authorized Representative Information"
        onEdit={() => onEdit(3)}
        note={shared ? "The representative’s contact details and ID come from the company owner." : undefined}
      >
        <ReviewValue label="Name" value={shared ? ownerName : `${values.repFirstName} ${values.repLastName}`} />
        <ReviewValue label="Position" value={values.repPosition} />
        {!shared && (
          <>
            <ReviewValue label="Mobile number" value={values.repMobile} />
            <ReviewValue label="Address" value={values.repAddress} />
            <ReviewDocument label="Government-issued ID" file={values.repGovernmentId} />
            <ReviewDocument label="Authorization letter" file={values.authorizationLetter} />
          </>
        )}
      </ReviewSection>
      <ReviewSection title="Business documents" onEdit={() => onEdit(4)}>
        <ReviewDocument label="DTI or SEC registration" file={values.registrationDocument} />
        <ReviewDocument label="Mayor’s / Business Permit" file={values.businessPermit} />
        <ReviewDocument label="BIR Certificate (Form 2303)" file={values.birCertificate} />
        <ReviewValue label="Business TIN" value={values.tin} />
      </ReviewSection>
    </>
  );
}
