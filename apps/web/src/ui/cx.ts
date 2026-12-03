/** Klassen zusammensetzen, falsy-Werte ignorieren. */
export function cx(...parts: (string | false | null | undefined)[]): string {
  return parts.filter(Boolean).join(' ');
}
