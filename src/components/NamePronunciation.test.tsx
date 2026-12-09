import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import NamePronunciation from "./NamePronunciation";

describe("NamePronunciation", () => {
  let container: HTMLDivElement;
  let root: Root;
  const button = () => container.querySelector("button") as HTMLButtonElement;
  const isPlaying = () => button().querySelector(".text-primary") !== null;

  beforeEach(() => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;
    container = document.createElement("div");
    document.body.appendChild(container);
    root = createRoot(container);
    vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});
  });

  afterEach(() => {
    act(() => root.unmount());
    container.remove();
    vi.restoreAllMocks();
  });

  it("plays a random voice on click, never the same twice in a row, and resets when it ends", async () => {
    const play = vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue(undefined);
    // Math.random() of 0 always picks the first voice still in the pool.
    vi.spyOn(Math, "random").mockReturnValue(0);
    act(() => root.render(<NamePronunciation />));

    await act(async () => button().click());
    await act(async () => button().click());
    const [first, second] = play.mock.contexts as HTMLAudioElement[];
    expect(first.src).toContain("/audio/name-female.m4a");
    expect(second.src).toContain("/audio/name-male.m4a");
    expect(isPlaying()).toBe(true);

    act(() => {
      second.dispatchEvent(new Event("ended"));
    });
    expect(isPlaying()).toBe(false);
  });

  it("recovers when the browser blocks playback", async () => {
    vi.spyOn(HTMLMediaElement.prototype, "play").mockRejectedValue(new Error("NotAllowedError"));
    act(() => root.render(<NamePronunciation />));

    await act(async () => button().click());
    expect(isPlaying()).toBe(false);
  });
});
