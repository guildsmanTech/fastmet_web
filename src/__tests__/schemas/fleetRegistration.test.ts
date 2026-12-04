import { describe, expect, it } from "vitest";
import { fleetApplicationFormSchema as schema, fleetApplicationDetailsSchema, fleetFieldRules, fleetFileFields } from "@/schemas/fleetRegistration";
import { validFleetApplication } from "@/__tests__/fixtures/fleetFixtures";
import { filterFleetNameEdit } from "@/lib/fleetName";

const nameFields = ["ownerFirstName", "ownerLastName", "repFirstName", "repLastName"] as const;

describe("Fleet application validation", () => {
  it("normalizes names, email, phones and TIN without losing leading zeroes", () => {
    expect(schema.parse(validFleetApplication())).toMatchObject({ companyName: "Demo Fleet", companyEmail: "test@example.com", dispatchPhone: "09123456789", ownerMobile: "09175550141", repMobile: "09123456789", tin: "001002003" });
  });
  it.each([
    ["001002003", "001002003"],
    ["  001-002-003  ", "001002003"],
    ["  001002003007  ", "001002003007"],
    ["\t001-002-003-007\n", "001002003007"],
  ])("normalizes Business TIN %j for completion, review and submission", (tin, expected) => {
    const values = { ...validFleetApplication(), tin };
    expect(fleetFieldRules.shape.tin.parse(tin)).toBe(expected);
    expect(fleetApplicationDetailsSchema.parse(values).tin).toBe(expected);
    expect(schema.parse(values).tin).toBe(expected);
  });
  it.each(["", "00100200", "0010020030", "0010020030007", "00100200A", "001_002_003", "001 002 003", "001-002003", "001--002-003"])(
    "rejects malformed Business TIN %j",
    (tin) => {
      expect(fleetFieldRules.shape.tin.safeParse(tin).success).toBe(false);
      expect(fleetApplicationDetailsSchema.safeParse({ ...validFleetApplication(), tin }).success).toBe(false);
    },
  );
  it.each([false, true])("validates and normalizes Position with Same as Owner set to %s", (sameAsOwner) => {
    const values = { ...validFleetApplication(), sameAsOwner };
    const input = "  Sr.  Co‑Director\t(O’Neil & Cafe\u0301)  ";
    const expected = "Sr. Co‑Director (O’Neil & Cafe\u0301)";
    expect(fleetFieldRules.shape.repPosition.parse(input)).toBe(expected);
    expect(fleetApplicationDetailsSchema.parse({ ...values, repPosition: input }).repPosition).toBe(expected);
    expect(schema.parse({ ...values, repPosition: "Owner" }).repPosition).toBe("Owner");
    expect(schema.parse({ ...values, repPosition: `  ${"x".repeat(250)}  ` }).repPosition).toHaveLength(250);
    for (const repPosition of ["", " \t ", "- & (...) ’", "Lead 2", "Lead５", "Lead/Manager", "Lead🙂", "x".repeat(251)]) {
      expect(fleetFieldRules.shape.repPosition.safeParse(repPosition).success).toBe(false);
      expect(fleetApplicationDetailsSchema.safeParse({ ...values, repPosition }).success).toBe(false);
    }
  });
  it.each(nameFields)("normalizes and validates %s before review and submission", (field) => {
    const value = "  Jose\u0301\t  Muñoz‑Dela Cruz O’Neil  ";
    const expected = "Jose\u0301 Muñoz‑Dela Cruz O’Neil";
    const values = { ...validFleetApplication(), [field]: value };
    expect(fleetApplicationDetailsSchema.parse(values)[field]).toBe(expected);
    expect(schema.parse(values)[field]).toBe(expected);
    for (const invalid of ["", "  ", " -- ’ ", "Ana7", "Ana５", "Ana@", "Ana🙂", "Ana\uFE0F", "x".repeat(251)]) {
      const result = schema.safeParse({ ...values, [field]: invalid });
      expect(result.success).toBe(false);
      if (!result.success) expect(result.error.issues[0].path).toEqual([field]);
    }
    expect(schema.parse({ ...values, [field]: `  ${"x".repeat(250)}  ` })[field]).toHaveLength(250);
  });
  it("filters pasted characters and allows a trailing space while editing compound names", () => {
    expect(filterFleetNameEdit("   J7ua@n🙂   ")).toBe("Juan ");
    expect(filterFleetNameEdit("  Jose\u0301   Mi۵guel O’Neil-李 ")).toBe("Jose\u0301 Miguel O’Neil-李 ");
    expect(filterFleetNameEdit("A\uFE0F\u20E3")).toBe("A");
    expect(filterFleetNameEdit("   ")).toBe("");
  });
  it.each(["09123456789", "0912 (345) 6789", "639123456789", "63 912-345-6789", "+639123456789", "+63 (912) 345-6789"])(
    "canonicalizes owner and representative mobile %s",
    (mobile) => {
      const values = { ...validFleetApplication(), ownerMobile: mobile, repMobile: mobile };
      expect(schema.parse(values)).toMatchObject({ ownerMobile: "09123456789", repMobile: "09123456789" });
      expect(schema.parse({ ...values, sameAsOwner: true }).ownerMobile).toBe("09123456789");
    },
  );
  it.each(["+63", "9123456789", "08123456789", "0912x3456789", "0912+3456789", "++639123456789", "091234567890", "6391234567890", "+6391234567890"])(
    "rejects invalid personal mobile %s",
    (mobile) => {
      const values = validFleetApplication();
      expect(schema.safeParse({ ...values, repMobile: mobile }).success).toBe(false);
      expect(schema.safeParse({ ...values, sameAsOwner: true, ownerMobile: mobile }).success).toBe(false);
    },
  );
  it.each(["09123456789", "(0912) 345-6789", "63 912-345-6789", "+63 (912) 345-6789"])(
    "canonicalizes dispatch mobile %s",
    (dispatchPhone) => {
      expect(schema.parse({ ...validFleetApplication(), dispatchPhone }).dispatchPhone).toBe("09123456789");
    },
  );
  it.each(["(02) 8123-4567", "0912x3456789", "0912+3456789", "091234567890", "+6391234567890", "++639123456789"])(
    "rejects invalid dispatch mobile %s",
    (dispatchPhone) => {
      expect(schema.safeParse({ ...validFleetApplication(), dispatchPhone }).success).toBe(false);
    },
  );
  it("validates review without agreement while still checking both representative modes", () => {
    const values = { ...validFleetApplication(), acceptTerms: false };
    expect(fleetApplicationDetailsSchema.safeParse(values).success).toBe(true);
    expect(schema.safeParse(values).success).toBe(false);
    expect(fleetApplicationDetailsSchema.safeParse({ ...values, authorizationLetter: undefined }).success).toBe(false);
    const shared = { ...values, sameAsOwner: true, repMobile: "invalid", authorizationLetter: undefined };
    expect(fleetApplicationDetailsSchema.safeParse(shared).success).toBe(true);
    expect(fleetApplicationDetailsSchema.safeParse({ ...shared, repPosition: " " }).success).toBe(false);
    expect(fleetApplicationDetailsSchema.safeParse({ ...shared, ownerGovernmentId: undefined }).success).toBe(false);
  });
  it.each(fleetFileFields)("requires %s, including the company logo", (field) => {
    const result = schema.safeParse({ ...validFleetApplication(), [field]: undefined });
    expect(result.success).toBe(false);
    if (!result.success) expect(result.error.issues[0].path).toEqual([field]);
  });
  it.each(["logo", "repGovernmentId"] as const)("rejects empty, oversized or unsupported %s uploads", (field) => {
    for (const file of [new File([], "empty.png", { type: "image/png" }), new File([new Uint8Array(10 * 1024 * 1024 + 1)], "large.png", { type: "image/png" }), new File(["text"], "text.txt", { type: "text/plain" })]) {
      expect(schema.safeParse({ ...validFleetApplication(), [field]: file }).success).toBe(false);
    }
  });
  it("accepts PDFs as documents but rejects a PDF logo", () => {
    const values = validFleetApplication();
    expect(schema.safeParse(values).success).toBe(true);
    expect(schema.safeParse({ ...values, logo: values.registrationDocument }).success).toBe(false);
  });
  it.each([
    ["document.jpg", "application/pdf", false],
    ["document.png.exe", "image/png", false],
    ["document", "image/jpeg", false],
    ["document.PDF", "application/pdf", true],
    ["document.JPEG", "image/jpeg", true],
    ["document.JPG", "image/jpeg", true],
    ["document.PNG", "image/png", true],
  ])("validates the extension of %s for %s", (name, type, expected) => {
    const repGovernmentId = new File(["sample"], name, { type });
    expect(schema.safeParse({ ...validFleetApplication(), repGovernmentId }).success).toBe(expected);
  });
  it.each([
    { acceptTerms: false }, { businessType: "Unknown" }, { dispatchPhone: "12345" },
    { repMobile: "+1 555 123 4567" }, { companyEmail: "invalid" }, { tin: "1234" },
    { companyName: "   " }, { repFirstName: "x".repeat(251) }, { ownerFirstName: "" }, { ownerAddress: "" }, { password: "unexpected" },
  ])("rejects invalid or unexpected fields: %j", (change) => {
    expect(schema.safeParse({ ...validFleetApplication(), ...change }).success).toBe(false);
  });
  it("ignores incomplete independent details when the owner represents the company", () => {
    const input = {
      ...validFleetApplication(), repFirstName: "", repMobile: "",
      repGovernmentId: undefined, authorizationLetter: undefined,
    };
    expect(schema.safeParse({ ...input, sameAsOwner: true }).success).toBe(true);
    expect(schema.safeParse(input).success).toBe(false);
    expect(schema.safeParse({ ...input, sameAsOwner: true, ownerGovernmentId: undefined }).success).toBe(false);
  });
  it("accepts 12-digit TINs and supported business types", () => {
    for (const businessType of ["Sole proprietor", "Partnership", "Corporation", "Cooperative"]) {
      expect(schema.parse({ ...validFleetApplication(), tin: "001-002-003-004", businessType }).tin).toBe("001002003004");
    }
  });
});
