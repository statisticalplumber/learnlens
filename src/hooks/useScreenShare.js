import { useCallback, useEffect, useRef, useState } from "react";

/** Manages getDisplayMedia capture of a tab / window / screen. */
export function useScreenShare() {
  const videoRef = useRef(null);
  const [stream, setStream] = useState(null);
  const [error, setError] = useState("");

  const stop = useCallback(() => {
    setStream((s) => {
      s?.getTracks().forEach((t) => t.stop());
      return null;
    });
  }, []);

  const start = useCallback(async (withAudio = false) => {
    setError("");
    try {
      const s = await navigator.mediaDevices.getDisplayMedia({
        video: { frameRate: 10 },
        audio: withAudio,
      });
      s.getVideoTracks()[0].addEventListener("ended", stop); // user hit browser's "Stop sharing"
      setStream(s);
    } catch (e) {
      if (e.name !== "NotAllowedError") setError(e.message);
    }
  }, [stop]);

  useEffect(() => {
    if (videoRef.current) videoRef.current.srcObject = stream;
  }, [stream]);

  useEffect(() => () => stream?.getTracks().forEach((t) => t.stop()), [stream]);

  return { videoRef, stream, sharing: !!stream, start, stop, error };
}
