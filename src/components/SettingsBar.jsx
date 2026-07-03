import { useState } from "react";
import { PRESETS } from "../config.js";

export function SettingsBar({ settings, setSettings, onClear, onNotes, noteCount }) {
  const [open, setOpen] = useState(false);
  const set = (k) => (e) => setSettings({ ...settings, [k]: e.target.value });

  return (
    <header className="topbar">
      <div className="logo">🔍 Learn<span>Lens</span></div>
      <div className="topbar-actions">
        <button className="btn ghost" onClick={onNotes}>📓 Notes{noteCount ? ` (${noteCount})` : ""}</button>
        <button className="btn ghost" onClick={onClear}>🧹 New chat</button>
        <button className="btn ghost" onClick={() => setOpen(!open)}>⚙️ {settings.model}</button>
      </div>
      {open && (
        <div className="settings-pop">
          <label>Server URL
            <input value={settings.baseUrl} onChange={set("baseUrl")} spellCheck={false} />
          </label>
          <div className="preset-row">
            {Object.entries(PRESETS).map(([name, url]) => (
              <button key={name} className="chip" onClick={() => setSettings({ ...settings, baseUrl: url })}>
                {name}
              </button>
            ))}
          </div>
          <label>Model
            <input value={settings.model} onChange={set("model")} spellCheck={false} />
          </label>
          <button className="btn primary" onClick={() => setOpen(false)}>Done</button>
        </div>
      )}
    </header>
  );
}
