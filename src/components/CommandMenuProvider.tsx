import { play } from "cuelume";
import type React from "react";
import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import { CommandMenuContext } from "@/hooks/use-command-menu";
import { isTyping } from "@/lib/utils";

const CommandMenu = lazy(() => import("./CommandMenu"));

/** Provides the site-wide command menu, opened with ⌘K / Ctrl+K, "/" or `useOpenCommandMenu()` (hooks/use-command-menu). */
export const CommandMenuProvider = ({ children }: { children: React.ReactNode }) => {
  const [open, setOpenState] = useState(false);
  const openRef = useRef(false);
  // The dialog (cmdk + Radix) loads on first open and stays mounted so it can animate closed.
  const [loaded, setLoaded] = useState(false);

  /** Opens or closes the menu with a subtle open/close cue; `quiet` when the caller plays its own cue. */
  const setOpen = useCallback((next: boolean, quiet = false) => {
    if (next === openRef.current) return;
    openRef.current = next;
    setOpenState(next);
    if (!quiet) play(next ? "open" : "close", { emphasis: "subtle" });
  }, []);
  const openMenu = useCallback(() => setOpen(true), [setOpen]);

  useEffect(() => {
    if (open) setLoaded(true);
  }, [open]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen(!openRef.current);
      } else if (event.key === "/" && !event.metaKey && !event.ctrlKey && !isTyping(event.target)) {
        event.preventDefault();
        setOpen(true);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [setOpen]);

  return (
    <CommandMenuContext value={openMenu}>
      {children}
      {loaded && (
        <Suspense fallback={null}>
          <CommandMenu open={open} onOpenChange={setOpen} />
        </Suspense>
      )}
    </CommandMenuContext>
  );
};
