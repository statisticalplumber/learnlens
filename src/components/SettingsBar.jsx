import { useState } from "react";
import { PRESETS } from "../config.js";

const MODE_OPTIONS = [
  { value: "av", label: "🎬+🎙️ A/V" },
  { value: "video", label: "🎬 Video" },
  { value: "audio", label: "🎙️ Audio" },
];
const NTH_OPTIONS = [
  { value: 1, label: "Every frame" },
  { value: 2, label: "Every 2nd" },
  { value: 5, label: "Every 5th" },
];
const CLIP_OPTIONS = [
  { value: 10, label: "Last 10 s" },
  { value: 30, label: "Last 30 s" },
];

function Segmented({ options, value, onPick }) {
  return (
    <div className="segmented">
      {options.map((o) => (
        <button key={o.value} className={value === o.value ? "active" : ""} onClick={() => onPick(o.value)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function SettingsBar({ settings, setSettings, onClear, onNotes, noteCount, shareVisible, onToggleShare }) {
  const [open, setOpen] = useState(false);
  const set = (k) => (e) => setSettings({ ...settings, [k]: e.target.value });
  const setVal = (k, v) => setSettings({ ...settings, [k]: v });

  return (
    <header className="topbar">
      <div className="logo">🔍 Learn<span>Lens</span></div>
      <div className="topbar-actions">
        <button className="btn ghost share-toggle" onClick={onToggleShare}>
          {shareVisible ? "💬 View chat" : "🖥️ View screen"}
        </button>
        <button className="btn ghost" onClick={onNotes}>📓 Notes{noteCount ? ` (${noteCount})` : ""}</button>
        <button className="btn ghost" onClick={onClear}>🧹 New chat</button>
        <button
          className={`btn ghost icon ${open ? "active" : ""}`}
          onClick={() => setOpen(!open)}
          title={`Settings · ${settings.model}`}
          aria-label="Settings"
        >
          ⚙️
        </button>
      </div>
      {open && (
        <div className="settings-pop">
          <h4>Connection</h4>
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

          <h4>Clip recording</h4>
          <label className="check">
            <input
              type="checkbox"
              checked={settings.recordingEnabled}
              onChange={(e) => setVal("recordingEnabled", e.target.checked)}
            />
            Keep a rolling recording of the shared screen (experimental)
          </label>
          {settings.recordingEnabled && (
            <>
              <div className="setting-group">
                <span className="setting-label">Send clips as</span>
                <Segmented options={MODE_OPTIONS} value={settings.captureMode} onPick={(v) => setVal("captureMode", v)} />
              </div>
              <div className="setting-group">
                <span className="setting-label">Frame sampling (buffer runs at 1 frame/s)</span>
                <Segmented options={NTH_OPTIONS} value={settings.frameNth} onPick={(v) => setVal("frameNth", v)} />
              </div>
              <div className="setting-group">
                <span className="setting-label">Window for the trigger word</span>
                <Segmented options={CLIP_OPTIONS} value={settings.clipSeconds} onPick={(v) => setVal("clipSeconds", v)} />
              </div>
              <label>Trigger word
                <input value={settings.triggerWord} onChange={set("triggerWord")} spellCheck={false} />
              </label>
              <p className="hint small">
                Start a message with “{settings.triggerWord || "record"}” to auto-attach the last {settings.clipSeconds}s.
                For sound, tick “share audio” in the browser’s share dialog.
              </p>
            </>
          )}
          <button className="btn primary" onClick={() => setOpen(false)}>Done</button>
        </div>
      )}
    </header>
  );
}
