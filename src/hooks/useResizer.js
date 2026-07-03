import { useEffect, useState } from "react";

const KEY = "learnlens.sharew";

/** Drag-to-resize width for the share panel (left edge of app → divider). */
export function useResizer(initial = 380, min = 280) {
  const [width, setWidth] = useState(() => Number(localStorage.getItem(KEY)) || initial);
  useEffect(() => localStorage.setItem(KEY, String(width)), [width]);

  const onPointerDown = (e) => {
    e.preventDefault();
    document.body.classList.add("resizing");
    const move = (ev) => setWidth(Math.min(Math.max(min, ev.clientX), window.innerWidth * 0.72));
    const up = () => {
      document.body.classList.remove("resizing");
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  };

  return { width, onPointerDown };
}
