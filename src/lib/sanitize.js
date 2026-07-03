import DOMPurify from "dompurify";

/** Strips ```html fences models sometimes add, then sanitizes for safe rendering. */
export function toSafeHtml(raw) {
  const cleaned = raw.replace(/^\s*```(?:html)?\s*/i, "").replace(/```\s*$/, "");
  return DOMPurify.sanitize(cleaned, { USE_PROFILES: { html: true } });
}
