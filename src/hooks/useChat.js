import { useCallback, useRef, useState } from "react";
import { streamChat } from "../lib/llmClient.js";
import { SYSTEM_PROMPT } from "../lib/prompts.js";

/** Only the newest turn carries images; older turns keep a text note to save context. */
function toApiMessages(history) {
  const lastWithImages = history.findLastIndex((m) => m.images?.length);
  const turns = history.map((m, i) => {
    if (m.role === "assistant") return { role: "assistant", content: m.html };
    if (!m.images?.length || i !== lastWithImages)
      return { role: "user", content: m.text + (m.images?.length ? "\n(screenshot was attached)" : "") };
    return {
      role: "user",
      content: [
        { type: "text", text: m.text },
        ...m.images.map((url) => ({ type: "image_url", image_url: { url } })),
      ],
    };
  });
  return [{ role: "system", content: SYSTEM_PROMPT }, ...turns];
}

export function useChat(settings) {
  const [messages, setMessages] = useState([]);
  const [streaming, setStreaming] = useState(false);
  const abortRef = useRef(null);

  const stop = useCallback(() => abortRef.current?.abort(), []);
  const clear = useCallback(() => setMessages([]), []);

  const send = useCallback(
    async (text, images = []) => {
      const history = [...messages, { role: "user", text, images }];
      setMessages([...history, { role: "assistant", html: "" }]);
      setStreaming(true);
      abortRef.current = new AbortController();
      try {
        let html = "";
        const chunks = streamChat({
          ...settings,
          messages: toApiMessages(history),
          signal: abortRef.current.signal,
        });
        for await (const delta of chunks) {
          html += delta;
          const snapshot = html;
          setMessages((msgs) => [...msgs.slice(0, -1), { role: "assistant", html: snapshot }]);
        }
      } catch (e) {
        if (e.name !== "AbortError")
          setMessages((msgs) => [
            ...msgs.slice(0, -1),
            { role: "assistant", html: `<p class="error">⚠️ ${e.message}</p><p>Is your local model server running?</p>` },
          ]);
      } finally {
        setStreaming(false);
      }
    },
    [messages, settings]
  );

  return { messages, streaming, send, stop, clear };
}
