const KEY = "learnlens.settings";

export const PRESETS = {
  "LM Studio": "http://localhost:1234/v1",
  "llama-server": "http://localhost:8080/v1",
};

export const DEFAULTS = {
  baseUrl: PRESETS["LM Studio"],
  model: "gemma-3-12b-it",
  maxTokens: 2048,
  temperature: 0.6,
  // clip recording (opt-in; app behaves as before while disabled)
  recordingEnabled: false,
  captureMode: "av", // "av" | "video" | "audio"
  frameNth: 2, // send every Nth buffered frame (buffer runs at 1 fps)
  clipSeconds: 10, // window auto-attached by the trigger word
  triggerWord: "record",
};

export function loadSettings() {
  try {
    return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY) || "{}") };
  } catch {
    return { ...DEFAULTS };
  }
}

export function saveSettings(settings) {
  localStorage.setItem(KEY, JSON.stringify(settings));
}
