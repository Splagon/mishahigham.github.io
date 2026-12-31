// @vitest-environment happy-dom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { expect, it, vi } from "vitest";
import Home from "../pages/Home";
import skyResponse from "../test/fixtures/manchester-sky.json";

it("moves planets, pauses for exploration and keeps rooms and objects framed after viewport changes", async () => {
  Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
  const frames = new Map<number, FrameRequestCallback>();
  let frameId = 0;
  let now = 0;
  let width = 3440;
  let height = 1440;
  const preference = { matches: false };
  vi.spyOn(window, "requestAnimationFrame").mockImplementation((callback) => { frames.set(++frameId, callback); return frameId; });
  vi.spyOn(window, "cancelAnimationFrame").mockImplementation((id) => { frames.delete(id); });
  vi.spyOn(window, "matchMedia").mockReturnValue(preference as MediaQueryList);
  vi.spyOn(performance, "now").mockImplementation(() => now);
  vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify(skyResponse))));
  const container = document.createElement("div");
  document.body.append(container);
  const root = createRoot(container);

  async function advance(seconds: number) {
    await act(async () => {
      for (let step = 0; step < seconds * 20; step += 1) {
        now += 50;
        const callbacks = [...frames.values()];
        frames.clear();
        for (const callback of callbacks) callback(now);
      }
    });
  }

  try {
    await act(async () => root.render(<Home />));
    const map = container.querySelector<HTMLElement>(".planet-map")!;
    Object.defineProperties(map, { clientWidth: { get: () => width }, clientHeight: { get: () => height } });
    await act(async () => window.dispatchEvent(new Event("resize")));
    const world = container.querySelector<HTMLElement>('[data-world="art"]')!;
    const initial = world.style.left;
    const largeSize = Number.parseFloat(world.style.width);
    expect(largeSize).toBeGreaterThan(400);
    const sizes = Array.from(container.querySelectorAll<HTMLElement>("[data-world]")).map(planet => Number.parseFloat(planet.style.width));
    expect(Math.max(...sizes) / Math.min(...sizes)).toBeLessThan(1.15);
    expect(container.querySelector(".orbit-paths")).toBeNull();
    await advance(10);
    expect(world.style.left).not.toBe(initial);
    await act(async () => world.dispatchEvent(new PointerEvent("pointerover", { bubbles: true, relatedTarget: document.body })));
    const held = world.style.left;
    await advance(10);
    expect(world.style.left).toBe(held);
    await act(async () => world.dispatchEvent(new PointerEvent("pointerout", { bubbles: true, relatedTarget: document.body })));
    await advance(2);
    expect(world.style.left).not.toBe(held);
    await act(async () => world.querySelector<HTMLButtonElement>(".planet-entry")!.click());
    const selectedPosition = world.style.left;
    await advance(10);
    expect(world.style.left).toBe(selectedPosition);
    expect(container.querySelector<HTMLElement>(".map-camera")?.style.transform).not.toContain("NaN");
    width = 390;
    height = 844;
    await act(async () => window.dispatchEvent(new Event("resize")));
    expect(container.querySelector<HTMLElement>(".map-camera")?.style.transform).not.toContain("NaN");
    await act(async () => world.querySelector<HTMLButtonElement>('[data-area="studio"]')!.click());
    for (const viewport of [[390, 844], [844, 390], [3440, 1440]]) {
      [width, height] = viewport;
      await act(async () => window.dispatchEvent(new Event("resize")));
      const camera = container.querySelector<HTMLElement>(".map-camera")!;
      const [translateX, translateY, scale] = camera.style.transform.match(/-?[\d.]+/g)!.map(Number);
      const scene = world.querySelector<HTMLElement>('[data-scene="studio"]')!;
      const worldSize = Number.parseFloat(world.style.width);
      const centreX = translateX + (Number.parseFloat(world.style.left) + (Number.parseFloat(scene.style.left) / 100 - .5) * worldSize) * scale;
      const centreY = translateY + (Number.parseFloat(world.style.top) + (Number.parseFloat(scene.style.top) / 100 - .5) * worldSize) * scale;
      const sceneWidth = Number.parseFloat(scene.style.width) / 100 * worldSize * scale;
      const sceneHeight = Number.parseFloat(scene.style.height) / 100 * worldSize * scale;
      expect(centreX - sceneWidth / 2).toBeGreaterThan(0);
      expect(centreX + sceneWidth / 2).toBeLessThan(width);
      expect(centreY - sceneHeight / 2).toBeGreaterThan(0);
      expect(centreY + sceneHeight / 2).toBeLessThan(height);
      await act(async () => scene.querySelector<HTMLButtonElement>('[data-place="gallery"]')!.click());
      const [objectX, objectY, objectScale] = camera.style.transform.match(/-?[\d.]+/g)!.map(Number);
      const target = scene.querySelector<HTMLElement>('[data-place="gallery"]')!;
      const localX = (Number.parseFloat(scene.style.left) - 50 + (Number.parseFloat(target.style.left) - 50) * Number.parseFloat(scene.style.width) / 100) / 100 * worldSize;
      const localY = (Number.parseFloat(scene.style.top) - 50 + (Number.parseFloat(target.style.top) - 50) * Number.parseFloat(scene.style.height) / 100) / 100 * worldSize;
      expect(objectX + (Number.parseFloat(world.style.left) + localX) * objectScale).toBeCloseTo(width * (width < 700 ? .5 : .32));
      expect(objectY + (Number.parseFloat(world.style.top) + localY) * objectScale).toBeCloseTo(height * (width < 700 ? .28 : .52));
      expect(container.querySelector('[role="dialog"]')?.textContent).toContain("No artwork added yet.");
      await act(async () => container.querySelector<HTMLButtonElement>(".close-note")!.click());
    }
    await act(async () => container.querySelector<HTMLButtonElement>(".zoom-out")!.click());
    width = 390;
    height = 844;
    await act(async () => window.dispatchEvent(new Event("resize")));
    await act(async () => container.querySelector<HTMLButtonElement>(".zoom-out")!.click());
    await act(async () => container.querySelector<HTMLElement>(".universe")!.focus());
    expect(Number.parseFloat(world.style.width)).toBeLessThan(200);
    for (const planet of container.querySelectorAll<HTMLElement>("[data-world]")) {
      const radius = Number.parseFloat(planet.style.width) / 2;
      expect(Number.parseFloat(planet.style.left) - radius).toBeGreaterThanOrEqual(18);
      expect(Number.parseFloat(planet.style.left) + radius).toBeLessThanOrEqual(width - 18);
    }
    preference.matches = true;
    const stillPosition = world.style.left;
    await advance(10);
    expect(world.style.left).toBe(stillPosition);
  } finally {
    await act(async () => root.unmount());
    container.remove();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  }
});
