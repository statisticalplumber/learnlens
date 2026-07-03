import DOMPurify from "dompurify";

/** Strips ```html fences models sometimes add. */
export function stripFences(raw) {
  return raw.replace(/^\s*```(?:html|svg|xml)?\s*/i, "").replace(/```\s*$/, "");
}

/** Sanitizes model output for inline rendering — HTML plus SVG diagrams. */
export function toSafeHtml(raw) {
  return DOMPurify.sanitize(stripFences(raw), {
    USE_PROFILES: { html: true, svg: true, svgFilters: true },
  });
}
