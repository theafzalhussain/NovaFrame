import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./lib/legacyKeys";
import "./index.css";
import App, { warmPage } from "./App";
import { prepareContent } from "./lib/content";

// A page's code file failed to load. If we're online, a new deploy most likely replaced the files this
// tab was built against — reload once to pick up the new build. (Offline, the page shows a retry button.)
window.addEventListener("vite:preloadError", () => {
  const key = "wx_chunk_reload";
  try {
    if (!navigator.onLine || sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, "1");
  } catch {
    return;
  }
  window.location.reload();
});

const firstPage = warmPage(location.pathname);
prepareContent();
const root = createRoot(document.getElementById("root")!);
const render = () =>
  root.render(
    <StrictMode>
      <App />
    </StrictMode>,
  );

// Give the requested page and fonts the same short window to finish in
// parallel, so a direct visit can render without laying out a loading screen.
const fonts = document.fonts;
if (fonts?.load) {
  const critical = Promise.all([
    firstPage,
    fonts.load("400 1em Manrope", "Web ₹"),
    fonts.load("400 1em Fraunces"),
    fonts.load("italic 300 1em Fraunces"),
    fonts.load('400 1em "JetBrains Mono"'),
  ]);
  let waiting = true;
  const go = () => {
    if (!waiting) return;
    clearTimeout(timeout);
    waiting = false;
    render();
  };
  const timeout = setTimeout(go, 250);
  critical.then(go, go);
} else {
  render();
}
