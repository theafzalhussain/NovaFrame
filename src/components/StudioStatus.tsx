import { useEffect, useMemo, useState } from "react";
import { useSettings } from "../lib/content";
import { usePauseOffscreen } from "../lib/onscreen";
import { studioStatus } from "../lib/site";
import { cn } from "../utils/cn";

/** Live studio open/closed status, refreshed every minute. */
export function useStudioStatus() {
  const settings = useSettings();
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const tick = () => { if (!document.hidden) setNow(new Date()); };
    const id = setInterval(tick, 60_000);
    document.addEventListener("visibilitychange", tick);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", tick);
    };
  }, []);
  return useMemo(() => studioStatus(settings, now), [settings, now]);
}

export function StatusDot({ online, className }: { online: boolean; className?: string }) {
  const pauseOffscreen = usePauseOffscreen<HTMLSpanElement>();
  return (
    <span
      ref={pauseOffscreen}
      className={cn("inline-block h-2 w-2 shrink-0 rounded-full", online ? "bg-sage animate-pulse-dot" : "bg-smoke", className)}
      aria-hidden
    />
  );
}

export function StudioStatusPill({ className }: { className?: string }) {
  const settings = useSettings();
  const status = useStudioStatus();
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2.5 rounded-full border border-gold-300/12 bg-ink-850/80 px-3.5 py-1.5 text-[12px] text-sand",
        className,
      )}
    >
      <StatusDot online={status.online} />
      {status.online ? (
        <span>
          <span className="text-parchment">Online now</span> · {status.time} {settings.timezoneLabel}
        </span>
      ) : (
        <span>
          Away · replies in studio hours · {status.time} {settings.timezoneLabel}
        </span>
      )}
    </span>
  );
}
