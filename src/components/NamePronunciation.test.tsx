import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import NamePronunciation from "./NamePronunciation";

describe("NamePronunciation", () => {
  let container: HTMLDivElement;
  let root: Root;
  const button = () => container.querySelector("button") as HTMLButtonElement;

  beforeEach(() => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;
    container = document.createElement("div");
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(() => {
    act(() => root.unmount());
    container.remove();
    vi.restoreAllMocks();
  });

  it("plays the name recording on click and resets when it ends", async () => {
    const play = vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue(undefined);
    vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});
    act(() => root.render(<NamePronunciation />));

    await act(async () => button().click());
    expect(play).toHaveBeenCalledOnce();
    const audio = play.mock.contexts[0] as HTMLAudioElement;
    expect(audio.src).toContain("/audio/zubayer-alam.m4a");
    expect(button().querySelector(".text-primary")).not.toBeNull();

    act(() => {
      audio.dispatchEvent(new Event("ended"));
    });
    expect(button().querySelector(".text-primary")).toBeNull();
  });

  it("recovers when the browser blocks playback", async () => {
    vi.spyOn(HTMLMediaElement.prototype, "play").mockRejectedValue(new Error("NotAllowedError"));
    vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});
    act(() => root.render(<NamePronunciation />));

    await act(async () => button().click());
    expect(button().querySelector(".text-primary")).toBeNull();
  });
});
