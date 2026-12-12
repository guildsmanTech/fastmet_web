function stripPhoneFormatting(value: string) {
  return value.replace(/[\s()-]/g, "");
}

export function normalizeFleetMobile(value: string) {
  return stripPhoneFormatting(value).replace(/^\+?639/, "09");
}

function filterMobileInput(value: string) {
  const digits = value.replace(/\D/g, "");
  return stripPhoneFormatting(value).startsWith("+") ? `+${digits}` : digits;
}

function normalizeMobileInsertion(filtered: string) {
  const local = normalizeFleetMobile(filtered);
  // Leave possible country-code prefixes available for the next digit.
  if (!local || /^(?:0|6|63)$/.test(local) || local.startsWith("+") || local.startsWith("09")) {
    return local;
  }
  return local.startsWith("9") ? `0${local}` : `09${local}`;
}

export function normalizeFleetMobileEdit(
  raw: string,
  start: number,
  end: number,
  inputType = "insertText",
) {
  const filtered = filterMobileInput(raw);
  const value = /^(?:delete|history)/.test(inputType) ? filtered : normalizeMobileInsertion(filtered);
  if (value.replace(/^\+/, "").length > 11) return null;

  const prefixChange = value.length - filtered.length;
  // Keep offsets relative to the subscriber digits when the prefix changes.
  const position = (offset: number) => {
    const length = filterMobileInput(raw.slice(0, offset)).length;
    return length > 0 ? Math.max(1, length + prefixChange) : 0;
  };
  return { value, start: position(start), end: position(end) };
}
