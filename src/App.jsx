import { useEffect, useState } from "react";
import { loadSettings, saveSettings } from "./config.js";
import { useScreenShare } from "./hooks/useScreenShare.js";
import { useAutoCapture } from "./hooks/useAutoCapture.js";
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
  const [notesOpen, setNotesOpen] = useState(false);
  const [artifact, setArtifact] = useState(null); // html string shown in sandbox modal

  const share = useScreenShare();
  const { getLiveFrame, frameCount } = useAutoCapture(share.videoRef, share.sharing, fps);
  const chat = useChat(settings);
  const notes = useNotes();
  const resizer = useResizer();

  useEffect(() => saveSettings(settings), [settings]);
  useEffect(() => { if (!share.sharing) setShots([]); }, [share.sharing]);

  const takeSnapshot = () => {
    const frame = grabFrame(share.videoRef.current);
    if (frame) setShots((s) => [...s, frame]);
  };

  const handleSend = (text) => {
    let images = shots;
    if (!images.length && share.sharing) {
      const live = getLiveFrame();
      images = live ? [live] : [];
    }
    setShots([]);
    chat.send(text, images);
  };

  return (
    <div className="app">
      <SettingsBar
        settings={settings}
        setSettings={setSettings}
        onClear={chat.clear}
        onNotes={() => setNotesOpen((o) => !o)}
        noteCount={notes.notes.length}
      />
      <main className="layout" style={{ "--share-w": `${resizer.width}px` }}>
        <SharePanel share={share} fps={fps} setFps={setFps} onSnapshot={takeSnapshot} frameCount={frameCount} />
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
