import { useMemo, useState } from "react";
import { extractFlashcards, toAnkiTsv } from "../lib/anki.js";
import { downloadText } from "../lib/download.js";

export function MessageActions({ html, onSaveNote, onPreview }) {
  const cards = useMemo(() => extractFlashcards(html), [html]);
  const [saved, setSaved] = useState(false);

  return (
    <div className="msg-actions">
      <button onClick={() => { onSaveNote(html); setSaved(true); }} disabled={saved}>
        {saved ? "✓ Saved" : "💾 Save note"}
      </button>
      {cards.length > 0 && (
        <button
          onClick={() => downloadText("learnlens-flashcards.txt", toAnkiTsv(cards))}
          title="Download Anki-importable flashcards"
        >
          🃏 Anki export ({cards.length})
        </button>
      )}
      <button onClick={() => onPreview(html)} title="Open in a live sandbox — SVG, animations, interactive widgets">
        ⛶ Preview
      </button>
    </div>
  );
}
