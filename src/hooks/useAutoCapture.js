import { useEffect, useRef, useState } from "react";
import { grabFrame } from "../lib/capture.js";

export const FPS_OPTIONS = [
  { label: "Manual", value: 0 },
  { label: "0.5 fps", value: 0.5 },
  { label: "1 fps", value: 1 },
  { label: "5 fps", value: 5 },
];

/**
 * When fps > 0, continuously grabs frames so the freshest one is attached at
 * send time (getLiveFrame). At fps 0 it grabs on demand.
 */
export function useAutoCapture(videoRef, sharing, fps) {
  const latestRef = useRef(null);
  const [frameCount, setFrameCount] = useState(0);

  useEffect(() => {
    latestRef.current = null;
    setFrameCount(0);
    if (!sharing || !fps) return;
    const id = setInterval(() => {
      const frame = grabFrame(videoRef.current);
      if (frame) {
        latestRef.current = frame;
        setFrameCount((n) => n + 1);
      }
    }, 1000 / fps);
    return () => clearInterval(id);
  }, [sharing, fps, videoRef]);

  const getLiveFrame = () =>
    fps > 0 ? latestRef.current ?? grabFrame(videoRef.current) : grabFrame(videoRef.current);

  return { getLiveFrame, frameCount };
}
