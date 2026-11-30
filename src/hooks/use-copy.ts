import { play } from "cuelume";
import { useCallback, useEffect, useRef, useState } from "react";

/** Copies text to the clipboard; `copied` stays true for `resetMs`. Returns false if the clipboard is unavailable. */
export const useCopy = (resetMs = 2000) => {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = useCallback(
    async (text: string) => {
      try {
        await navigator.clipboard.writeText(text);
      } catch {
        play("error", { emphasis: "subtle" });
        return false;
      }
      play("success", { emphasis: "subtle" });
      setCopied(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), resetMs);
      return true;
    },
    [resetMs],
  );

  return { copied, copy };
};
