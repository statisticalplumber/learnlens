import { stripFences } from "../lib/sanitize.js";

/**
 * Renders model output in a sandboxed iframe (scripts allowed, no same-origin
 * access) so interactive widgets, SVG animations, and styled pages work fully.
 */
export function ArtifactModal({ html, onClose }) {
  if (html == null) return null;
  const doc = `<!doctype html><html><head><meta charset="utf-8"><style>
    body { font-family: system-ui, sans-serif; padding: 20px; line-height: 1.6; background: #fff; color: #1a1a2e; }
    svg { max-width: 100%; height: auto; }
  </style></head><body>${stripFences(html)}</body></html>`;
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <span>⛶ Artifact preview</span>
          <button className="btn ghost" onClick={onClose}>✕</button>
        </div>
        <iframe sandbox="allow-scripts" srcDoc={doc} title="artifact preview" />
      </div>
    </div>
  );
}
