export function collapseFleetWhitespace(value: string) {
  return value.replace(/\p{White_Space}+/gu, " ");
}

export function normalizeFleetWhitespace(value: string) {
  return collapseFleetWhitespace(value).replace(/^ | $/g, "");
}
