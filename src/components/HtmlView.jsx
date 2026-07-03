import { useMemo } from "react";
import { toSafeHtml } from "../lib/sanitize.js";

/** Renders (streaming) model HTML safely. */
export function HtmlView({ html }) {
  const safe = useMemo(() => toSafeHtml(html), [html]);
  return <div className="msg-html" dangerouslySetInnerHTML={{ __html: safe }} />;
}
