import { useEffect, useState } from "react";
import { downloadText } from "../lib/download.js";

const KEY = "learnlens.notes";

export function useNotes() {
  const [notes, setNotes] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(KEY)) || [];
    } catch {
      return [];
    }
  });
  useEffect(() => localStorage.setItem(KEY, JSON.stringify(notes)), [notes]);

  const add = (html) => setNotes((n) => [{ id: crypto.randomUUID(), ts: Date.now(), html }, ...n]);
  const remove = (id) => setNotes((n) => n.filter((x) => x.id !== id));
  const clearAll = () => setNotes([]);

  const exportAll = () => {
    const body = notes
      .map((n) => `<article><p class="ts">${new Date(n.ts).toLocaleString()}</p>${n.html}</article>`)
      .join("<hr/>");
    const doc = `<!doctype html><html><head><meta charset="utf-8"><title>LearnLens Notes</title>
<style>body{font-family:system-ui;max-width:760px;margin:40px auto;line-height:1.6;padding:0 16px}
.ts{color:#888;font-size:12px}hr{margin:28px 0;border:none;border-top:1px solid #ddd}</style>
</head><body><h1>📓 LearnLens Notes</h1>${body}</body></html>`;
    downloadText("learnlens-notes.html", doc, "text/html");
  };

  return { notes, add, remove, clearAll, exportAll };
}
