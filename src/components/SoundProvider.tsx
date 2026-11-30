import { bind, play, setEnabled, unlock } from "cuelume";
import type React from "react";
import { useCallback, useEffect, useState } from "react";
import { SoundContext } from "@/hooks/use-sound";
import { isTyping } from "@/lib/utils";

const STORAGE_KEY = "ui-sound";

/** Wires cuelume's data-cuelume-* attributes and owns the persisted on/off preference ("M" toggles it). */
export const SoundProvider = ({ children }: { children: React.ReactNode }) => {
  const [enabled, setEnabledState] = useState(
    () => typeof window === "undefined" || localStorage.getItem(STORAGE_KEY) !== "off",
  );

  useEffect(() => bind(), []);

  useEffect(() => {
    setEnabled(enabled);
  }, [enabled]);

  const toggleSound = useCallback(() => {
    const next = !enabled;
    // Apply at once (not in an effect) so unlock() runs inside the user's gesture.
    setEnabled(next);
    localStorage.setItem(STORAGE_KEY, next ? "on" : "off");
    setEnabledState(next);
    if (next) {
      void unlock().then((ready) => {
        if (ready) play("toggle");
      });
    }
  }, [enabled]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (
        event.key.toLowerCase() !== "m" ||
        event.metaKey ||
        event.ctrlKey ||
        event.altKey ||
        event.repeat ||
        event.defaultPrevented ||
        isTyping(event.target)
      )
        return;
      toggleSound();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [toggleSound]);

  return <SoundContext value={{ enabled, toggleSound }}>{children}</SoundContext>;
};
