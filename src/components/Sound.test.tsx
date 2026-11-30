import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { BrowserRouter, createMemoryRouter, Link, RouterProvider } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import NavigationSound from "./NavigationSound";
import { SoundProvider } from "./SoundProvider";

const cuelume = vi.hoisted(() => ({
  bind: vi.fn(() => () => {}),
  play: vi.fn(),
  setEnabled: vi.fn(),
  unlock: vi.fn(() => Promise.resolve(true)),
}));
vi.mock("cuelume", () => cuelume);

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  vi.clearAllMocks();
  localStorage.clear();
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
});

describe("NavigationSound", () => {
  const renderAt = (path: string) => {
    const router = createMemoryRouter([{ path: "*", element: <NavigationSound /> }], { initialEntries: [path] });
    act(() => root.render(<RouterProvider router={router} />));
    return (to: string) => act(() => router.navigate(to));
  };

  it("stays silent on the first render", () => {
    renderAt("/");
    expect(cuelume.play).not.toHaveBeenCalled();
  });

  it("rises going deeper, falls going up, and stays subtle within a page", async () => {
    const go = renderAt("/blogs");
    await go("/blog/some-post");
    expect(cuelume.play).toHaveBeenLastCalledWith("navigate", { direction: "forward", emphasis: "normal" });
    await go("/");
    expect(cuelume.play).toHaveBeenLastCalledWith("navigate", { direction: "back", emphasis: "normal" });
    await go("/#contact");
    expect(cuelume.play).toHaveBeenLastCalledWith("navigate", { direction: "forward", emphasis: "subtle" });
  });

  it("falls when the browser goes back in history", async () => {
    act(() =>
      root.render(
        <BrowserRouter>
          <Link to="/blogs">Writing</Link>
          <NavigationSound />
        </BrowserRouter>,
      ),
    );
    act(() => container.querySelector("a")?.click());
    await act(async () => {
      window.history.back();
      await new Promise((resolve) => window.addEventListener("popstate", resolve, { once: true }));
    });
    expect(cuelume.play).toHaveBeenLastCalledWith("navigate", { direction: "back", emphasis: "normal" });
  });
});

describe("SoundProvider", () => {
  const pressM = (init: KeyboardEventInit = {}) =>
    act(() => {
      window.dispatchEvent(new KeyboardEvent("keydown", { key: "m", bubbles: true, ...init }));
    });

  it("binds cuelume and toggles sound with M, remembering the choice", async () => {
    act(() => root.render(<SoundProvider>{null}</SoundProvider>));
    expect(cuelume.bind).toHaveBeenCalledOnce();
    expect(cuelume.setEnabled).toHaveBeenLastCalledWith(true);

    pressM();
    expect(cuelume.setEnabled).toHaveBeenLastCalledWith(false);
    expect(localStorage.getItem("ui-sound")).toBe("off");

    pressM({ metaKey: true });
    expect(cuelume.setEnabled).toHaveBeenLastCalledWith(false);

    await act(async () => pressM());
    expect(cuelume.setEnabled).toHaveBeenLastCalledWith(true);
    expect(cuelume.unlock).toHaveBeenCalledOnce();
    expect(cuelume.play).toHaveBeenCalledWith("toggle");
    expect(localStorage.getItem("ui-sound")).toBe("on");
  });

  it("starts muted when the visitor turned sound off before", () => {
    localStorage.setItem("ui-sound", "off");
    act(() => root.render(<SoundProvider>{null}</SoundProvider>));
    expect(cuelume.setEnabled).toHaveBeenLastCalledWith(false);
  });
});
