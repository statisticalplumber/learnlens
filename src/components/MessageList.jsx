import { useEffect, useRef } from "react";
import { HtmlView } from "./HtmlView.jsx";

export function MessageList({ messages, streaming }) {
  const endRef = useRef(null);
  useEffect(() => endRef.current?.scrollIntoView({ behavior: "smooth" }), [messages]);

  return (
    <div className="messages">
      {messages.length === 0 && (
        <div className="welcome">
          <h1>👋 Hi, I'm <span className="brand">LearnLens</span></h1>
          <p>Share a tab or screen on the left, then ask me anything about it —
            explanations, summaries, quizzes, mnemonics. I'm here to help you ace it! 🩺</p>
        </div>
      )}
      {messages.map((m, i) => (
        <div key={i} className={`msg ${m.role}`}>
          {m.role === "user" ? (
            <>
              {m.images?.length > 0 && (
                <div className="msg-thumbs">
                  {m.images.map((src, j) => <img key={j} src={src} alt="shared frame" />)}
                </div>
              )}
              <p>{m.text}</p>
            </>
          ) : m.html ? (
            <HtmlView html={m.html} />
          ) : (
            <p className="thinking">Looking at your screen…</p>
          )}
        </div>
      ))}
      {streaming && <div className="stream-indicator">✨ streaming…</div>}
      <div ref={endRef} />
    </div>
  );
}
