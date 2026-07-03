import { HtmlView } from "./HtmlView.jsx";

export function NotesDrawer({ open, notes, onRemove, onClearAll, onExport, onClose }) {
  if (!open) return null;
  const clearAll = () => {
    if (window.confirm(`Delete all ${notes.length} notes? This cannot be undone.`)) onClearAll();
  };
  return (
    <div className="notes-drawer">
      <div className="notes-head">
        <h3>📓 Notebook</h3>
        <div className="notes-head-actions">
          <button className="btn ghost" onClick={onExport} disabled={!notes.length}>⬇ Export</button>
          <button className="btn ghost danger-text" onClick={clearAll} disabled={!notes.length}>🗑 Clear all</button>
          <button className="btn ghost" onClick={onClose}>✕</button>
        </div>
      </div>
      <div className="notes-body">
        {notes.length === 0 && (
          <p className="hint">Nothing saved yet. Hit 💾 <em>Save note</em> under any answer and it lands here.</p>
        )}
        {notes.map((n) => (
          <div key={n.id} className="note">
            <div className="note-meta">
              <span>{new Date(n.ts).toLocaleString()}</span>
              <button className="note-delete" onClick={() => onRemove(n.id)}>🗑 Delete</button>
            </div>
            <HtmlView html={n.html} />
          </div>
        ))}
      </div>
    </div>
  );
}
