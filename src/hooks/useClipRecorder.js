import { useCallback, useEffect, useRef, useState } from "react";
import { grabFrame } from "../lib/capture.js";
import { downsamplePcm, pcmToWavBase64 } from "../lib/audio.js";

const BUFFER_SECONDS = 32; // slightly over the longest clip (30 s)
const FRAME_INTERVAL_MS = 1000; // buffer runs at 1 fps; frameNth samples from it
const WAV_RATE = 16000; // sent to the model; capture runs at the context's native rate
const MAX_FRAMES = 12; // payload cap; frames are spread evenly across the window

/**
 * Rolling capture of the shared screen: keeps the last ~30 s of frames and
 * tab/system audio (raw PCM, so any trailing window is WAV-encodable exactly)
 * so clips can be attached retroactively.
 */
export function useClipRecorder(videoRef, stream, enabled) {
  const framesRef = useRef([]); // [{ t, url }]
  const pcmRef = useRef({ chunks: [], length: 0, rate: WAV_RATE });
  const [hasAudio, setHasAudio] = useState(false);

  useEffect(() => {
    framesRef.current = [];
    if (!enabled || !stream) return;
    const id = setInterval(() => {
      const url = grabFrame(videoRef.current, 768, 0.6);
      if (!url) return;
      const now = Date.now();
      framesRef.current = [
        ...framesRef.current.filter((f) => now - f.t < BUFFER_SECONDS * 1000),
        { t: now, url },
      ];
    }, FRAME_INTERVAL_MS);
    return () => clearInterval(id);
  }, [enabled, stream, videoRef]);

  useEffect(() => {
    pcmRef.current = { chunks: [], length: 0, rate: WAV_RATE };
    const track = stream?.getAudioTracks()[0];
    setHasAudio(!!(enabled && track));
    if (!enabled || !track) return;
    // capture at the context's native rate — forcing a rate on a MediaStream
    // source is unsupported in some browsers; we downsample at encode time
    const ctx = new AudioContext();
    if (ctx.state === "suspended") ctx.resume(); // autoplay policy can start it paused
    pcmRef.current.rate = ctx.sampleRate;
    const src = ctx.createMediaStreamSource(new MediaStream([track]));
    const proc = ctx.createScriptProcessor(4096, 1, 1);
    const mute = ctx.createGain();
    mute.gain.value = 0; // onaudioprocess only fires when connected to destination
    const maxLen = BUFFER_SECONDS * ctx.sampleRate;
    proc.onaudioprocess = (e) => {
      const buf = pcmRef.current;
      buf.chunks.push(new Float32Array(e.inputBuffer.getChannelData(0)));
      buf.length += e.inputBuffer.length;
      while (buf.length - buf.chunks[0].length > maxLen) buf.length -= buf.chunks.shift().length;
    };
    src.connect(proc);
    proc.connect(mute);
    mute.connect(ctx.destination);
    return () => {
      proc.disconnect();
      src.disconnect();
      ctx.close();
    };
  }, [enabled, stream]);

  /** Returns { frames: dataUrl[], audio: { data, seconds } | null } for the trailing window. */
  const getClip = useCallback((seconds, { captureMode = "av", frameNth = 1 } = {}) => {
    const clip = { frames: [], audio: null };
    if (captureMode !== "audio") {
      const cutoff = Date.now() - seconds * 1000;
      let frames = framesRef.current.filter((f) => f.t >= cutoff);
      // count from the end so the newest frame is always included
      frames = frames.filter((_, i) => (frames.length - 1 - i) % frameNth === 0);
      if (frames.length > MAX_FRAMES) {
        const step = (frames.length - 1) / (MAX_FRAMES - 1);
        frames = Array.from({ length: MAX_FRAMES }, (_, i) => frames[Math.round(i * step)]);
      }
      clip.frames = frames.map((f) => f.url);
    }
    if (captureMode !== "video" && pcmRef.current.length) {
      const { chunks, length, rate } = pcmRef.current;
      const all = new Float32Array(length);
      let off = 0;
      for (const c of chunks) {
        all.set(c, off);
        off += c.length;
      }
      const want = Math.min(seconds * rate, all.length);
      clip.audio = {
        data: pcmToWavBase64(downsamplePcm(all.subarray(all.length - want), rate, WAV_RATE), WAV_RATE),
        seconds: Math.round(want / rate),
      };
    }
    return clip;
  }, []);

  return { getClip, hasAudio };
}
