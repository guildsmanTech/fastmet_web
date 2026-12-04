import { describe, expect, it } from "vitest";
import { normalizeFleetMobileEdit } from "@/lib/fleetMobile";

describe("Fleet mobile number editing", () => {
  it.each([
    ["123", "09123"],
    ["9", "09"],
    ["9175550142", "09175550142"],
    ["09175550142", "09175550142"],
    ["639175550142", "09175550142"],
    ["+639175550142", "09175550142"],
    ["(+63) 917-555 0142", "09175550142"],
    ["ab1c2🙂3", "09123"],
  ])("normalizes %j and keeps the caret after the inserted digits", (input, value) => {
    expect(normalizeFleetMobileEdit(input, input.length, input.length)).toEqual({
      value, start: value.length, end: value.length,
    });
  });

  it.each(["", "0", "6", "63", "+", "+6", "+63", "+62"])(
    "preserves the empty, partial, or unsupported international value %j",
    (value) => {
      expect(normalizeFleetMobileEdit(value, value.length, value.length)).toEqual({
        value, start: value.length, end: value.length,
      });
    },
  );

  it("maps selection endpoints around a changed prefix and ignored formatting", () => {
    expect(normalizeFleetMobileEdit("12-34", 0, 3)).toEqual({ value: "091234", start: 0, end: 4 });
    expect(normalizeFleetMobileEdit("+63 9 12", 1, 7)).toEqual({ value: "0912", start: 1, end: 3 });
    expect(normalizeFleetMobileEdit("091-755", 3, 5)).toEqual({ value: "091755", start: 3, end: 4 });
  });

  it.each([
    ["9175550142", 0, "deleteContentForward"],
    ["175550142", 0, "deleteByCut"],
    ["", 0, "deleteContentBackward"],
    ["63", 2, "historyUndo"],
    ["9175550142", 0, "historyRedo"],
  ] as const)("preserves %j after a deletion or history edit", (value, offset, inputType) => {
    expect(normalizeFleetMobileEdit(value, offset, offset, inputType)).toEqual({
      value, start: offset, end: offset,
    });
  });

  it.each(["1234567890", "91755501420", "091755501420", "6391755501420", "+6391755501420"])(
    "rejects overflow after normalizing %j",
    (value) => {
      expect(normalizeFleetMobileEdit(value, value.length, value.length)).toBeNull();
    },
  );
});
