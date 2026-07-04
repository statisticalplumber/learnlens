import { useEffect, useState } from "react";
import { loadSettings, saveSettings } from "./config.js";
import { useScreenShare } from "./hooks/useScreenShare.js";
import { useAutoCapture } from "./hooks/useAutoCapture.js";
import { useClipRecorder } from "./hooks/useClipRecorder.js";
import { useChat } from "./hooks/useChat.js";
import { useNotes } from "./hooks/useNotes.js";
import { useResizer } from "./hooks/useResizer.js";
import { grabFrame } from "./lib/capture.js";
import { SettingsBar } from "./components/SettingsBar.jsx";
import { SharePanel } from "./components/SharePanel.jsx";
import { MessageList } from "./components/MessageList.jsx";
import { QuickActions } from "./components/QuickActions.jsx";
import { Composer } from "./components/Composer.jsx";
import { NotesDrawer } from "./components/NotesDrawer.jsx";
import { ArtifactModal } from "./components/ArtifactModal.jsx";

export default function App() {
  const [settings, setSettings] = useState(loadSettings);
  const [fps, setFps] = useState(0);
  const [shots, setShots] = useState([]); // manual snapshots pending attach
  const [clipAudio, setClipAudio] = useState(null); // { data, seconds } pending attach
  const [notesOpen, setNotesOpen] = useState(false);
  const [artifact, setArtifact] = useState(null); // html string shown in sandbox modal
  const [shareVisible, setShareVisible] = useState(true); // mobile: toggle screen share vs chat

  const share = useScreenShare();
  const { getLiveFrame, frameCount } = useAutoCapture(share.videoRef, share.sharing, fps);
  const recording = settings.recordingEnabled && share.sharing;
  const recorder = useClipRecorder(share.videoRef, share.stream, settings.recordingEnabled);
  const chat = useChat(settings);
  const notes = useNotes();
  const resizer = useResizer();

  useEffect(() => saveSettings(settings), [settings]);
  useEffect(() => {
    if (!share.sharing) {
      setShots([]);
      setClipAudio(null);
    }
  }, [share.sharing]);

  const takeSnapshot = () => {
    const frame = grabFrame(share.videoRef.current);
    if (frame) setShots((s) => [...s, frame]);
  };

  const attachClip = (seconds) => {
    const clip = recorder.getClip(seconds, settings);
    if (clip.frames.length) setShots((s) => [...s, ...clip.frames]);
    if (clip.audio) setClipAudio(clip.audio);
  };

  const handleSend = (text) => {
    let images = shots;
    let audio = clipAudio;
    const trigger = settings.triggerWord?.trim().toLowerCase();
    if (recording && trigger && text.trim().toLowerCase().startsWith(trigger)) {
      const clip = recorder.getClip(settings.clipSeconds, settings);
      images = [...images, ...clip.frames];
      if (clip.audio) audio = clip.audio;
    }
    if (!images.length && !audio && share.sharing) {
      const live = getLiveFrame();
      images = live ? [live] : [];
    }
    setShots([]);
    setClipAudio(null);
    chat.send(text, images, audio);
  };

  // request tab/system audio in the share dialog only when clips may include it
  const startShare = () => share.start(settings.recordingEnabled && settings.captureMode !== "video");

  return (
    <div className="app">
      <SettingsBar
        settings={settings}
        setSettings={setSettings}
        onClear={chat.clear}
        onNotes={() => setNotesOpen((o) => !o)}
        noteCount={notes.notes.length}
        shareVisible={shareVisible}
        onToggleShare={() => setShareVisible((v) => !v)}
      />
      <main className={`layout ${shareVisible ? "" : "share-hidden"}`} style={{ "--share-w": `${resizer.width}px` }}>
        <SharePanel
          share={{ ...share, start: startShare }}
          fps={fps}
          setFps={setFps}
          onSnapshot={takeSnapshot}
          frameCount={frameCount}
          recording={recording}
          hasAudio={recorder.hasAudio}
          captureMode={settings.captureMode}
          onClip={attachClip}
        />
        <div className="divider" onPointerDown={resizer.onPointerDown} title="Drag to resize" />
        <section className="chat-panel">
          <MessageList
            messages={chat.messages}
            streaming={chat.streaming}
            onSaveNote={notes.add}
            onPreview={setArtifact}
          />
          <QuickActions onPick={handleSend} disabled={chat.streaming} />
          <Composer
            onSend={handleSend}
            streaming={chat.streaming}
            onStop={chat.stop}
            shots={shots}
            removeShot={(i) => setShots((s) => s.filter((_, j) => j !== i))}
            audioClip={clipAudio}
            removeAudio={() => setClipAudio(null)}
            sharing={share.sharing}
            fps={fps}
          />
        </section>
      </main>
      <NotesDrawer
        open={notesOpen}
        notes={notes.notes}
        onRemove={notes.remove}
        onClearAll={notes.clearAll}
        onExport={notes.exportAll}
        onClose={() => setNotesOpen(false)}
      />
      <ArtifactModal html={artifact} onClose={() => setArtifact(null)} />
    </div>
  );
}
