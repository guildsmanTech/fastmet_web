import { collapseFleetWhitespace } from "./fleetWhitespace";

const nameTokens = /(?:\p{L}(?:(?!\p{Default_Ignorable_Code_Point})[\p{Mn}\p{Mc}])*|[ '\u2010\u2011\u2019-])/gu;

export function isFleetName(value: string) {
  return /\p{L}/u.test(value) && value === value.match(nameTokens)?.join("");
}

export function filterFleetNameEdit(value: string) {
  // Filter before collapsing so characters removed between spaces leave a single space.
  const allowed = collapseFleetWhitespace(value).match(nameTokens)?.join("") ?? "";
  return collapseFleetWhitespace(allowed).trimStart();
}
