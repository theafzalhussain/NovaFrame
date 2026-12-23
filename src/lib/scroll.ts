type Listener = (top: number, max: number) => void;
const listeners = new Set<Listener>();
let observer: ResizeObserver | undefined;
let frame = 0;
let max = 0;
let measure = true;

function update() {
  frame = 0;
  if (measure || !observer) {
    max = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    measure = false;
  }
  const top = Math.max(0, window.scrollY);
  for (const listener of listeners) listener(top, max);
}

function schedule() {
  if (!frame) frame = requestAnimationFrame(update);
}

function resize() {
  measure = true;
  schedule();
}

// The navbar and contact dock share one scroll sample. Recalculate the
// scroll range when the page grows, including lazy sections and open FAQs.
export function watchScroll(listener: Listener) {
  if (!listeners.size) {
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", resize);
    if (typeof ResizeObserver !== "undefined") {
      observer = new ResizeObserver(resize);
      observer.observe(document.body);
    }
  }
  listeners.add(listener);
  resize();
  return () => {
    listeners.delete(listener);
    if (listeners.size) return;
    window.removeEventListener("scroll", schedule);
    window.removeEventListener("resize", resize);
    observer?.disconnect();
    observer = undefined;
    cancelAnimationFrame(frame);
    frame = 0;
  };
}
