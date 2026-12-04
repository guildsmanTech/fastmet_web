import { useEffect, useRef, useState } from "react";
import { useController, useFormContext } from "react-hook-form";
import { Link } from "react-router-dom";
import { fleetTerms } from "./fleetMetadata";
import { Building2, Check, CircleAlert, FileText, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import {
  Field,
  FieldLabel,
  FieldDescription,
  FieldError,
} from "@/components/ui/field";
import { cn } from "@/lib/utils";
import { normalizeFleetMobileEdit } from "@/lib/fleetMobile";
import { filterFleetNameEdit } from "@/lib/fleetName";
import { normalizeFleetWhitespace } from "@/lib/fleetWhitespace";
import { useLocalFileUrl } from "./useLocalFileUrl";
import {
  fleetFieldRules,
  fleetBusinessTypes,
  type FleetFileField,
  type FleetFormInput,
  type FleetApplicationDetails,
} from "@/schemas/fleetRegistration";

type TextName = Exclude<
  keyof FleetFormInput,
  FleetFileField | "acceptTerms" | "businessType" | "sameAsOwner"
>;
const placeholders: Partial<Record<TextName, string>> = {
  companyName: "e.g. Bayani Trucking Services",
  registeredBusinessName: "As shown on your DTI or SEC papers",
  garageAddress: "Street, barangay, city",
  dispatchPhone: "0917 555 0142",
  companyEmail: "dispatch@yourcompany.com",
  ownerFirstName: "e.g. Juan",
  ownerLastName: "e.g. Dela Cruz",
  repFirstName: "e.g. Juan",
  repLastName: "e.g. Dela Cruz",
  ownerAddress: "Street, barangay, city",
  repAddress: "Street, barangay, city",
  ownerMobile: "0917 555 0142",
  repMobile: "0917 555 0142",
  repPosition: "e.g. Owner or Operations Manager",
  tin: "000-000-000",
};
function describedBy(name: string, hasHint: boolean, invalid: boolean) {
  const ids = [];
  if (hasHint) ids.push(`${name}-help`);
  if (invalid) ids.push(`${name}-error`);
  return ids.length ? ids.join(" ") : undefined;
}

export function TextField({
  name,
  label,
  hint,
  autoComplete,
  type = "text",
  pattern,
  inputMode,
}: Readonly<{
  name: TextName;
  label: string;
  hint?: string;
  autoComplete?: string;
  type?: "text" | "email" | "tel";
  pattern?: string;
  inputMode?: "numeric" | "tel";
}>) {
  const { control, clearErrors, trigger } = useFormContext<
    FleetFormInput,
    unknown,
    FleetApplicationDetails
  >();
  const { field, fieldState, formState } = useController({ control, name });
  const isFleetMobile =
    name === "dispatchPhone" || name === "ownerMobile" || name === "repMobile";
  const isPersonalName =
    name === "ownerFirstName" ||
    name === "ownerLastName" ||
    name === "repFirstName" ||
    name === "repLastName";
  const isComposing = useRef(false);
  const [composition, setComposition] = useState<string>();
  const mobileInput = useRef<HTMLInputElement | null>(null);
  const previousSelection = useRef<{
    start: number;
    end: number;
    direction: "forward" | "backward" | "none";
    inputType: string;
  } | null>(null);
  useEffect(() => {
    const input = mobileInput.current;
    if (!isFleetMobile || !input) return;
    function rememberSelection(event: InputEvent) {
      if (!input) return;
      previousSelection.current = {
        start: input.selectionStart ?? 0,
        end: input.selectionEnd ?? 0,
        direction: input.selectionDirection ?? "none",
        inputType: event.inputType,
      };
    }
    input.addEventListener("beforeinput", rememberSelection);
    return () => input.removeEventListener("beforeinput", rememberSelection);
  }, [isFleetMobile]);
  const disableCorrection =
    isPersonalName || isFleetMobile || type === "email" || name === "tin";
  const isCompanyEmail = name === "companyEmail" ? 254 : 250;
  const maxLength =
    isFleetMobile || isPersonalName ? undefined : isCompanyEmail;

  function commitValue(value: string) {
    field.onChange(value);
    if (
      fieldState.error &&
      fleetFieldRules.shape[name].safeParse(value).success
    ) {
      clearErrors(name);
    }
  }

  function commitNameEdit(input: HTMLInputElement) {
    const original = input.value;
    const value = filterFleetNameEdit(original);
    if (value !== original) {
      const start = filterFleetNameEdit(
        original.slice(0, input.selectionStart ?? original.length),
      ).length;
      const end = filterFleetNameEdit(
        original.slice(0, input.selectionEnd ?? original.length),
      ).length;
      const direction = input.selectionDirection ?? "none";
      input.value = value;
      input.setSelectionRange(start, end, direction);
    }
    commitValue(value);
  }

  return (
    <Field
      data-name={name}
      data-invalid={fieldState.invalid}
      className="fleet-field"
    >
      <FieldLabel htmlFor={name}>
        {label} <span aria-hidden="true">*</span>
      </FieldLabel>
      {hint && <FieldDescription id={`${name}-help`}>{hint}</FieldDescription>}
      <Input
        {...field}
        value={composition ?? field.value}
        id={name}
        ref={(input) => {
          mobileInput.current = input;
          field.ref(input);
        }}
        placeholder={placeholders[name]}
        required
        type={isFleetMobile ? "tel" : type}
        inputMode={isFleetMobile ? "numeric" : inputMode}
        pattern={pattern}
        autoComplete={autoComplete}
        maxLength={maxLength}
        autoCapitalize={disableCorrection ? "none" : undefined}
        autoCorrect={disableCorrection ? "off" : undefined}
        spellCheck={disableCorrection ? false : undefined}
        className="fleet-control"
        aria-invalid={fieldState.invalid}
        aria-describedby={describedBy(name, Boolean(hint), fieldState.invalid)}
        onPaste={
          isPersonalName
            ? (event) => {
                const pasted = event.clipboardData.getData("text/plain");
                if (!/[\r\n]/.test(pasted) || isComposing.current) return;
                // Single-line inputs discard pasted line breaks before the change event.
                event.preventDefault();
                const input = event.currentTarget;
                const start = input.selectionStart ?? input.value.length;
                input.setRangeText(
                  pasted.replace(/[\r\n]+/g, " "),
                  start,
                  input.selectionEnd ?? start,
                  "end",
                );
                commitNameEdit(input);
              }
            : undefined
        }
        onCompositionStart={
          isPersonalName
            ? () => {
                isComposing.current = true;
              }
            : undefined
        }
        onCompositionEnd={
          isPersonalName
            ? (event) => {
                isComposing.current = false;
                setComposition(undefined);
                commitNameEdit(event.currentTarget);
              }
            : undefined
        }
        onBlur={(event) => {
          if (isPersonalName) {
            isComposing.current = false;
            setComposition(undefined);
            const value = normalizeFleetWhitespace(
              filterFleetNameEdit(event.currentTarget.value),
            );
            if (value !== field.value) commitValue(value);
          } else if (name === "tin" || name === "repPosition") {
            const value = name === "tin"
              ? event.currentTarget.value.trim()
              : normalizeFleetWhitespace(event.currentTarget.value);
            if (value !== field.value) commitValue(value);
          }
          field.onBlur();
          // After submission, the form's reValidateMode already handles blur.
          if (!formState.isSubmitted && fieldState.isDirty) void trigger(name);
        }}
        onChange={(event) => {
          const input = event.currentTarget;
          if (isPersonalName) {
            if (isComposing.current) setComposition(input.value);
            else commitNameEdit(input);
            return;
          }
          if (isFleetMobile) {
            const start = input.selectionStart ?? input.value.length;
            const end = input.selectionEnd ?? start;
            const direction = input.selectionDirection ?? "none";
            const selection = previousSelection.current;
            previousSelection.current = null;
            const inputType = (event.nativeEvent as InputEvent).inputType || selection?.inputType;
            const edit = normalizeFleetMobileEdit(input.value, start, end, inputType);
            if (!edit) {
              input.value = field.value;
              input.setSelectionRange(
                selection?.start ?? start,
                selection?.end ?? end,
                selection?.direction ?? direction,
              );
              return;
            }
            if (edit.value !== input.value) {
              input.value = edit.value;
              input.setSelectionRange(edit.start, edit.end, direction);
            }
          }
          commitValue(input.value);
        }}
      />
      {fieldState.error && (
        <FieldError
          id={`${name}-error`}
          role="alert"
          errors={[fieldState.error]}
        />
      )}
    </Field>
  );
}

function CompanyLogoPreview({ file }: Readonly<{ file?: File }>) {
  const preview = useLocalFileUrl(file);

  return (
    <div className="fleet-logo-preview">
      {preview ? (
        <img src={preview} alt="Selected company logo" />
      ) : (
        <Building2 aria-hidden="true" />
      )}
    </div>
  );
}

const documentUploadHelp = "JPG, PNG or PDF · up to 10 MB";

function UploadDetails({
  file,
  ready,
  help,
}: Readonly<{ file?: File; ready: boolean; help: string }>) {
  const Icon = ready ? Check : FileText;
  const status = ready ? "Ready to submit" : "Check this file";
  const details = file
    ? `${(file.size / 1024 / 1024).toFixed(1)} MB · ${status}`
    : help;

  return (
    <>
      <span className="fleet-upload-icon">
        <Icon aria-hidden="true" />
      </span>
      <div className="fleet-upload-copy">
        <strong>{file?.name ?? "Drag a file here, or browse"}</strong>
        <span>{details}</span>
      </div>
    </>
  );
}

export function FileField({
  name,
  label,
}: Readonly<{ name: FleetFileField; label: string }>) {
  const { control, trigger } = useFormContext<
    FleetFormInput,
    unknown,
    FleetApplicationDetails
  >();
  const inputRef = useRef<HTMLInputElement>(null);
  const chooseButtonRef = useRef<HTMLButtonElement>(null);
  const { field, fieldState } = useController({ control, name });
  const [dragging, setDragging] = useState(false);
  const selected = field.value;
  const ready = Boolean(selected) && !fieldState.invalid;
  const isLogo = name === "logo";
  const uploadLabel = isLogo ? "Upload image" : "Choose file";
  const help = isLogo
    ? "JPG or PNG · up to 10 MB. Your company logo will be public."
    : documentUploadHelp;

  function selectFile(file: File | undefined) {
    field.onChange(file);
    void trigger(name);
  }

  function removeFile() {
    selectFile(undefined);
    // Reset the picker so the same file can be selected again.
    if (inputRef.current) inputRef.current.value = "";
    // The Remove button disappears, so return keyboard focus to the picker button.
    chooseButtonRef.current?.focus();
  }

  return (
    <Field
      data-name={name}
      data-invalid={fieldState.invalid}
      className={cn(
        "fleet-field fleet-file-field",
        isLogo && "fleet-logo-field",
      )}
    >
      {isLogo && <CompanyLogoPreview file={ready ? selected : undefined} />}
      <div className="fleet-file-content">
        <FieldLabel htmlFor={name}>
          {label} <span aria-hidden="true">*</span>
        </FieldLabel>
        <div
          className={cn(
            "fleet-upload",
            ready && "is-ready",
            dragging && "is-dragging",
          )}
          onDragOver={(event) => {
            event.preventDefault();
            if (
              event.dataTransfer.types.includes("Files") &&
              !event.currentTarget.closest("fieldset:disabled")
            ) {
              setDragging(true);
            }
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(event) => {
            event.preventDefault();
            setDragging(false);
            const file = event.dataTransfer.files[0];
            // Check the fieldset explicitly because divs still receive drops during submission.
            if (file && !event.currentTarget.closest("fieldset:disabled"))
              selectFile(file);
          }}
        >
          <input
            type="file"
            name={field.name}
            id={name}
            ref={(element) => {
              inputRef.current = element;
              field.ref(element);
            }}
            onBlur={field.onBlur}
            required
            accept={
              isLogo
                ? "image/jpeg,image/png"
                : "image/jpeg,image/png,application/pdf"
            }
            tabIndex={-1}
            className="fleet-file-input"
            aria-invalid={fieldState.invalid}
            aria-describedby={describedBy(name, true, fieldState.invalid)}
            onChange={(event) => selectFile(event.target.files?.[0])}
          />
          {!isLogo && (
            <UploadDetails file={selected} ready={ready} help={help} />
          )}
          <Button
            ref={chooseButtonRef}
            type="button"
            variant="outline"
            className="fleet-file-choose"
            aria-label={`${selected ? "Replace" : uploadLabel} ${label}`}
            aria-invalid={fieldState.invalid}
            aria-describedby={describedBy(name, true, fieldState.invalid)}
            onClick={() => inputRef.current?.click()}
          >
            {selected ? "Replace" : uploadLabel}
          </Button>
          {selected && (
            <Button
              type="button"
              variant="outline"
              className="fleet-file-remove"
              aria-label={`Remove ${label}`}
              onClick={removeFile}
            >
              <X aria-hidden="true" />
            </Button>
          )}
        </div>
        <FieldDescription
          id={`${name}-help`}
          className={isLogo ? undefined : "sr-only"}
        >
          {help}
        </FieldDescription>
        {fieldState.error && (
          <div className="fleet-file-error">
            <CircleAlert aria-hidden="true" />
            <FieldError id={`${name}-error`} errors={[fieldState.error]} />
          </div>
        )}
      </div>
    </Field>
  );
}

export function BusinessTypeField() {
  const { control, clearErrors } = useFormContext<
    FleetFormInput,
    unknown,
    FleetApplicationDetails
  >();
  const { field, fieldState } = useController({
    control,
    name: "businessType",
  });
  return (
    <Field
      data-name="businessType"
      data-invalid={fieldState.invalid}
      className="fleet-field"
    >
      <FieldLabel htmlFor="businessType">
        Business type <span aria-hidden="true">*</span>
      </FieldLabel>
      <div className="fleet-input-wrap">
        <NativeSelect
          {...field}
          id="businessType"
          required
          className="fleet-control"
          aria-invalid={fieldState.invalid}
          aria-describedby={fieldState.error ? "businessType-error" : undefined}
          onChange={(event) => {
            field.onChange(event);
            if (event.target.value) clearErrors("businessType");
          }}
        >
          <NativeSelectOption value="">Choose business type</NativeSelectOption>
          {fleetBusinessTypes.map((value) => (
            <NativeSelectOption key={value} value={value}>
              {value}
            </NativeSelectOption>
          ))}
        </NativeSelect>
      </div>
      {fieldState.error && (
        <FieldError
          id="businessType-error"
          role="alert"
          errors={[fieldState.error]}
        />
      )}
    </Field>
  );
}
export function AgreementField() {
  const { control, clearErrors } = useFormContext<
    FleetFormInput,
    unknown,
    FleetApplicationDetails
  >();
  const { field, fieldState } = useController({ control, name: "acceptTerms" });
  return (
    <Field
      data-invalid={fieldState.invalid}
      className="fleet-field fleet-agreement"
    >
      <div className="fleet-agreement-box">
        <Checkbox
          id="acceptTerms"
          name={field.name}
          checked={field.value}
          onCheckedChange={(checked) => {
            field.onChange(checked === true);
            if (checked === true) clearErrors("acceptTerms");
          }}
          ref={field.ref}
          onBlur={field.onBlur}
          required
          className="size-5 shrink-0 mt-0.5 border-foreground/50"
          aria-invalid={fieldState.invalid}
          aria-describedby={fieldState.error ? "acceptTerms-error" : undefined}
        />
        <div className="fleet-agreement-copy">
          <FieldLabel
            htmlFor="acceptTerms"
            className="block font-normal leading-relaxed cursor-pointer"
          >
            I agree to the{" "}
            <Link
              to={fleetTerms.path}
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-4"
            >
              FastMet Fleet Terms and Conditions
            </Link>{" "}
            and{" "}
            <Link
              to="/legal/privacy-policy/user"
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-4"
            >
              Privacy Policy
            </Link>
            . <span aria-hidden="true">*</span>
          </FieldLabel>
          <FieldDescription>Both links open in a new tab.</FieldDescription>
        </div>
      </div>
      {fieldState.error && (
        <FieldError
          id="acceptTerms-error"
          role="alert"
          errors={[fieldState.error]}
        />
      )}
    </Field>
  );
}
