import { useEffect, useEffectEvent } from "react";

import { getPageScroller } from "@/lib/utils/page-scroll";

const SAVE_DELAY_MS = 1200;
/** Smaller moves aren't worth a request. */
const MIN_CHANGE = 0.02;

const getRange = (scroller: HTMLElement) => scroller.scrollHeight - scroller.clientHeight;

function readPosition(scroller: HTMLElement): number {
  const range = getRange(scroller);

  return range > 0 ? Math.max(0, Math.min(1, scroller.scrollTop / range)) : 0;
}

/** Restores how far someone read, then reports the position as it changes. */
export function useReadingPosition(startPosition: number, onChange: (position: number) => void) {
  const report = useEffectEvent(onChange);
  const getStart = useEffectEvent(() => startPosition);

  useEffect(() => {
    const scroller = getPageScroller();
    let last = getStart();
    let timer: ReturnType<typeof setTimeout> | undefined;
    // Waits for the lesson to take up its full height.
    const frame = requestAnimationFrame(() => {
      if (last > MIN_CHANGE) {
        scroller.scrollTo({ top: last * getRange(scroller), behavior: "instant" });
      }
    });
    const send = () => {
      clearTimeout(timer);
      timer = undefined;
      const position = readPosition(scroller);
      if (Math.abs(position - last) < MIN_CHANGE) return;
      last = position;
      report(position);
    };
    const onScroll = () => {
      clearTimeout(timer);
      timer = setTimeout(send, SAVE_DELAY_MS);
    };
    const onHide = () => {
      if (document.visibilityState === "hidden" && timer) send();
    };
    scroller.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("visibilitychange", onHide);

    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(timer);
      scroller.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", onHide);
    };
  }, []);
}
