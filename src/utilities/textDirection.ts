/** Arabic / Persian / Dari / Pashto and related script ranges. */
const RTL_SCRIPT_REGEX =
  /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/g;

function stripHtml(value: string) {
  return value
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Detect if content is primarily right-to-left (Dari, Pashto, Persian, Arabic).
 */
export function isRtlText(value: string): boolean {
  const plain = stripHtml(value);
  if (!plain) {
    return false;
  }

  const rtlMatches = plain.match(RTL_SCRIPT_REGEX);
  const rtlCount = rtlMatches?.length ?? 0;
  if (rtlCount === 0) {
    return false;
  }

  const letterCount = (plain.match(/\p{L}/gu) ?? []).length;
  if (letterCount === 0) {
    return rtlCount > 0;
  }

  return rtlCount / letterCount >= 0.25;
}

export function getTextDirection(value: string): "rtl" | "ltr" {
  return isRtlText(value) ? "rtl" : "ltr";
}
