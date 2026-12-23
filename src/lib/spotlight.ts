import { useCallback } from "react";

/** Move the glow once per frame, even on high polling rate mice. */
export function useSpotlight(wordmark = false) {
  return useCallback((glow: HTMLElement | null) => {
    const host = glow?.parentElement;
    if (!glow || !host || !matchMedia("(any-hover: hover)").matches) return;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let x = 0;
    let y = 0;
    const paint = () => {
      frame = 0;
      const rect = host.getBoundingClientRect();
      const left = x - rect.left;
      const top = y - rect.top;
      if (wordmark) {
        glow.style.setProperty("--mx", `${left}px`);
        glow.style.setProperty("--my", `${top}px`);
      } else {
        glow.style.transform = `translate(${left}px, ${top}px) translate(-50%, -50%)`;
      }
      glow.style.opacity = "1";
    };
    const move = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || motion.matches) return;
      x = event.clientX;
      y = event.clientY;
      if (!frame) frame = requestAnimationFrame(paint);
    };
    const hide = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      glow.style.opacity = "0";
    };
    host.addEventListener("pointermove", move, { passive: true });
    host.addEventListener("pointerleave", hide);
    motion.addEventListener("change", hide);
    return () => {
      hide();
      host.removeEventListener("pointermove", move);
      host.removeEventListener("pointerleave", hide);
      motion.removeEventListener("change", hide);
    };
  }, [wordmark]);
}
