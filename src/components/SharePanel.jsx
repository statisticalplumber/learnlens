import { FPS_OPTIONS } from "../hooks/useAutoCapture.js";

export function SharePanel({ share, fps, setFps, onSnapshot, frameCount, recording, hasAudio, captureMode, onClip }) {
  const { videoRef, sharing, start, stop, error } = share;
  const wantsAudio = captureMode !== "video";
  return (
    <aside className="share-panel">
      <div className="panel-head">
        <h2>🖥️ Screen</h2>
        <div className="badges">
          {recording && (
            <span className="live-badge rec">
              <span className="dot" /> REC {hasAudio ? "🎙️+🎬" : "🎬"}
            </span>
          )}
          {sharing && fps > 0 && (
            <span className="live-badge">
              <span className="dot" /> LIVE · {fps} fps · {frameCount} frames
            </span>
          )}
        </div>
      </div>

      <div className={`video-wrap ${sharing ? "" : "empty"}`}>
        <video ref={videoRef} autoPlay muted playsInline />
        {!sharing && <p className="hint">Share a browser tab, window, or your whole screen — the tutor will see it.</p>}
      </div>

      {error && <p className="error">⚠️ {error}</p>}

      <div className="share-controls">
        {sharing ? (
          <button className="btn danger" onClick={stop}>■ Stop sharing</button>
        ) : (
          <button className="btn primary" onClick={start}>▶ Share tab / screen</button>
        )}
        <button className="btn" onClick={onSnapshot} disabled={!sharing} title="Capture a frame to attach">
          📸 Snapshot
        </button>
      </div>

      <div className="fps-row">
        <label>Auto-share</label>
        <div className="segmented">
          {FPS_OPTIONS.map((o) => (
            <button
              key={o.value}
              className={fps === o.value ? "active" : ""}
              onClick={() => setFps(o.value)}
            >
              {o.label}
            </button>
          ))}
        </div>
        <p className="hint small">
          {fps > 0
            ? "The freshest frame is attached automatically with every question — great for videos."
            : "Use 📸 Snapshot to pick exactly which frames to send."}
        </p>
      </div>

      {recording && (
        <div className="fps-row">
          <label>Attach recent clip</label>
          <div className="clip-buttons">
            <button className="btn" onClick={() => onClip(10)}>⏪ Last 10 s</button>
            <button className="btn" onClick={() => onClip(30)}>⏪ Last 30 s</button>
          </div>
          {wantsAudio && !hasAudio ? (
            <p className="hint small warn">
              ⚠️ This share has no audio — clips attach frames only. Stop and re-share, ticking
              “Also share tab audio” (tab) or “Share system audio” (entire screen).
              Window shares never carry audio.
            </p>
          ) : (
            <p className="hint small">
              Adds sampled frames{wantsAudio ? " + audio" : ""} from the buffer to your next message.
            </p>
          )}
        </div>
      )}
    </aside>
  );
}
