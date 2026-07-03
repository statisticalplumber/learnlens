const ACTIONS = [
  { label: "💡 Explain this", prompt: "Explain what's on my screen in simple terms." },
  { label: "📝 Summarize", prompt: "Summarize the key points visible on my screen." },
  { label: "❓ Quiz me", prompt: "Prepare 5 multiple-choice questions about what's on my screen, with hidden answers and explanations." },
  { label: "🔑 Key terms", prompt: "List and define the key terms visible on my screen." },
  { label: "🧠 Mnemonic", prompt: "Create a memorable mnemonic for the concept on my screen." },
];

export function QuickActions({ onPick, disabled }) {
  return (
    <div className="quick-actions">
      {ACTIONS.map((a) => (
        <button key={a.label} className="chip" disabled={disabled} onClick={() => onPick(a.prompt)}>
          {a.label}
        </button>
      ))}
    </div>
  );
}
