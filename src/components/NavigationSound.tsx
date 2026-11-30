import { play } from "cuelume";
import { useEffect, useRef } from "react";
import { useLocation, useNavigationType } from "react-router";

// React Router keeps the history position in `history.state.idx`.
const historyIndex = (): number | undefined => window.history.state?.idx ?? undefined;

// "/" is 0, "/blogs" is 1, "/blog/:slug" is 2: moving up the tree sounds like going back.
const depth = (pathname: string) => {
  const segments = pathname.split("/").filter(Boolean);
  return segments[0] === "blog" ? 2 : segments.length;
};

/** Plays the navigate cue on every client-side location change: a rising whoosh forward, a falling one back. */
const NavigationSound = () => {
  const location = useLocation();
  const navigationType = useNavigationType();
  const previous = useRef<{ key: string; pathname: string; index?: number }>(undefined);

  useEffect(() => {
    const index = historyIndex();
    const last = previous.current;
    previous.current = { key: location.key, pathname: location.pathname, index };
    if (!last || last.key === location.key) return;

    const samePage = last.pathname === location.pathname;
    const back =
      navigationType === "POP"
        ? index !== undefined && last.index !== undefined && index < last.index
        : depth(location.pathname) < depth(last.pathname);

    play("navigate", {
      direction: back ? "back" : "forward",
      emphasis: samePage ? "subtle" : "normal",
    });
  }, [location, navigationType]);

  return null;
};

export default NavigationSound;
