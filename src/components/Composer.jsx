import { useState } from "react";

export function Composer({ onSend, streaming, onStop, shots, removeShot, audioClip, removeAudio, sharing, fps }) {
  const [text, setText] = useState("");

  const submit = () => {
    const t = text.trim();
    if (!t || streaming) return;
    onSend(t);
    setText("");
  };

  const hasAttachments = shots.length > 0 || audioClip;

  return (
    <div className="composer">
      {hasAttachments && (
        <div className="shot-tray">
          {shots.map((src, i) => (
            <div key={i} className="shot">
              <img src={src} alt={`snapshot ${i + 1}`} />
              <button onClick={() => removeShot(i)} title="Remove">✕</button>
            </div>
          ))}
          {audioClip && (
            <div className="shot audio-chip">
              🎙️ {audioClip.seconds}s audio
              <button onClick={removeAudio} title="Remove">✕</button>
            </div>
          )}
        </div>
      )}
      <div className="composer-row">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && (e.preventDefault(), submit())}
          placeholder={sharing ? "Ask about what's on screen…  (Enter to send)" : "Start sharing, or just chat…"}
          rows={2}
        />
        {streaming ? (
          <button className="btn danger send" onClick={onStop}>■ Stop</button>
        ) : (
          <button className="btn primary send" onClick={submit} disabled={!text.trim()}>Send ➤</button>
        )}
      </div>
      <p className="hint small">
        {hasAttachments
          ? [shots.length ? `${shots.length} frame(s)` : null, audioClip ? `${audioClip.seconds}s audio` : null]
              .filter(Boolean).join(" + ") + " will be attached"
          : sharing
            ? fps > 0 ? "Latest live frame attaches automatically" : "A fresh frame is captured when you send"
            : "No screen attached"}
      </p>
    </div>
  );
}
