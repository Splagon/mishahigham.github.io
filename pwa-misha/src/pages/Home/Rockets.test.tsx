// @vitest-environment happy-dom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { createCanvas, loadImage } from "@napi-rs/canvas";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import Home from "./index";
import { installCanvas } from "../../test/installCanvas";
import type { Rocket } from "../../types/Rocket";
import skyResponse from "../../test/fixtures/manchester-sky.json";
import galaxyResponse from "../../test/fixtures/galaxies.json";

let root: Root;
let container: HTMLDivElement;
let tabHidden: boolean;

beforeEach(async () => {
  Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
  localStorage.clear();
  installCanvas();
  vi.stubGlobal("innerWidth", 1440);
  vi.stubGlobal("innerHeight", 900);
  vi.stubGlobal("fetch", vi.fn(async (url: string) => new Response(JSON.stringify(new URL(url).pathname === "/api/v1/objects" ? galaxyResponse : skyResponse))));
  const matchMedia = window.matchMedia.bind(window);
  vi.spyOn(window, "matchMedia").mockImplementation((query) => {
    const preference = matchMedia(query);
    Object.defineProperty(preference, "matches", { value: query.includes("pointer: coarse") || query.includes("hover: none"), configurable: true });
    return preference;
  });
  tabHidden = false;
  vi.spyOn(document, "hidden", "get").mockImplementation(() => tabHidden);
  vi.spyOn(document, "visibilityState", "get").mockImplementation(() => tabHidden ? "hidden" : "visible");
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  await act(async () => root.render(<Home />));
});

afterEach(async () => {
  await act(async () => root.unmount());
  container.remove();
  localStorage.clear();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

function launchButton() { return container.querySelector<HTMLButtonElement>(".launch-rocket")!; }

async function click(selector: string) {
  await act(async () => container.querySelector<HTMLButtonElement>(selector)!.click());
}

async function openSketchbook() {
  await click('[data-world="art"] .planet-entry');
  await click('.is-active [data-area="launch-yard"]');
  await click('.is-active [data-place="sketchbook"]');
}

async function drawRocket(pointerType = "pen", ending = "pointerup") {
  const canvas = container.querySelector<HTMLCanvasElement>(".sketchbook canvas")!;
  const points = [[400, 90], [340, 300], [460, 300], [400, 90]];
  for (let index = 0; index < points.length; index += 1) {
    const [clientX, clientY] = points[index];
    await act(async () => canvas.dispatchEvent(new PointerEvent(index ? "pointermove" : "pointerdown", { pointerId: 4, pointerType, button: 0, isPrimary: true, clientX, clientY, bubbles: true })));
  }
  await act(async () => canvas.dispatchEvent(new PointerEvent(ending, { pointerId: 4, pointerType, isPrimary: true, bubbles: true })));
}

async function reloadPage() {
  await act(async () => root.unmount());
  root = createRoot(container);
  await act(async () => root.render(<Home />));
}

function expectRouteWithin(width: number, height: number) {
  const route = container.querySelector<HTMLElement>("[data-rocket]")!.style.offsetPath;
  const coordinates = route.match(/-?\d+(?:\.\d+)?/g)!.map(Number);
  for (let index = 0; index < coordinates.length; index += 2) {
    expect(coordinates[index]).toBeGreaterThanOrEqual(48);
    expect(coordinates[index]).toBeLessThanOrEqual(width - 48);
    expect(coordinates[index + 1]).toBeGreaterThanOrEqual(48);
    expect(coordinates[index + 1]).toBeLessThanOrEqual(height - 48);
  }
}

it("turns a real drawing into a transparent rocket, flies it and restores it on this device", async () => {
  vi.stubGlobal("crypto", { getRandomValues: crypto.getRandomValues.bind(crypto) });
  await openSketchbook();
  expect(launchButton().disabled).toBe(true);
  await click('[aria-label="Rose"]');
  await drawRocket("touch");
  expect(launchButton().disabled).toBe(false);
  await click(".launch-rocket");
  expect(container.querySelector(".depth-0")).not.toBeNull();
  expect(container.querySelector('[role="dialog"]')).toBeNull();
  const rocket = (JSON.parse(localStorage.getItem("misha-rockets")!) as Rocket[])[0];
  const sprite = container.querySelector<HTMLImageElement>(".rocket-flight img")!;
  expect(sprite.getAttribute("src")).toBe(rocket.image);
  const image = await loadImage(rocket.image);
  expect(image.height).toBeGreaterThan(image.width);
  expect(Math.max(image.width, image.height)).toBeLessThanOrEqual(192);
  const rendered = createCanvas(image.width, image.height);
  const context = rendered.getContext("2d");
  context.drawImage(image, 0, 0);
  const pixels = context.getImageData(0, 0, image.width, image.height).data;
  expect(pixels[3]).toBe(0);
  expect(pixels.some((alpha, index) => index % 4 === 3 && alpha === 255)).toBe(true);
  expect(pixels.some((red, index) => index % 4 === 0 && red === 176 && pixels[index + 1] === 111 && pixels[index + 2] === 131)).toBe(true);
  expectRouteWithin(1440, 900);
  vi.stubGlobal("innerWidth", 390);
  vi.stubGlobal("innerHeight", 844);
  await act(async () => window.dispatchEvent(new Event("resize")));
  expectRouteWithin(390, 844);
  tabHidden = true;
  await act(async () => document.dispatchEvent(new Event("visibilitychange")));
  expect(container.querySelector<HTMLElement>(".rocket-fleet")!.dataset.paused).toBe("true");
  tabHidden = false;
  await act(async () => document.dispatchEvent(new Event("visibilitychange")));
  await reloadPage();
  expect(container.querySelector<HTMLImageElement>(".rocket-flight img")!.getAttribute("src")).toBe(rocket.image);
  await openSketchbook();
  expect(container.querySelector<HTMLElement>(".rocket-fleet")!.dataset.paused).toBe("true");
  await vi.waitFor(() => expect(launchButton().disabled).toBe(false));
  expect(container.querySelector<HTMLCanvasElement>(".sketchbook canvas")!.getContext("2d")!.getImageData(399, 90, 2, 2).data.some((channel) => channel > 0)).toBe(true);
});

it("clears an unfinished drawing, rejects a blank submission and still launches when device storage is full", async () => {
  localStorage.setItem("misha-universe-doodle", createCanvas(800, 540).toDataURL("image/png"));
  await openSketchbook();
  await vi.waitFor(() => expect(launchButton().disabled).toBe(false));
  await click(".launch-rocket");
  expect(container.querySelector(".sketchbook-message")!.textContent).toBe("Draw a rocket first.");
  expect(container.querySelector("[data-rocket]")).toBeNull();
  await drawRocket("touch", "pointercancel");
  await click(".rubber");
  expect(launchButton().disabled).toBe(true);
  expect(localStorage.getItem("misha-universe-doodle")).toBeNull();
  await click(".launch-rocket");
  expect(container.querySelector("[data-rocket]")).toBeNull();
  const canvas = container.querySelector<HTMLCanvasElement>(".sketchbook canvas")!;
  expect(canvas.getContext("2d")!.getImageData(0, 0, 800, 540).data.every((channel) => channel === 0)).toBe(true);
  await drawRocket();
  vi.stubGlobal("localStorage", new Proxy(localStorage, {
    get(target, property) {
      if (property === "setItem") return () => { throw new DOMException("Full", "QuotaExceededError"); };
      const value = Reflect.get(target, property, target);
      return typeof value === "function" ? value.bind(target) : value;
    },
  }));
  await click(".launch-rocket");
  expect(container.querySelectorAll("[data-rocket]")).toHaveLength(1);
  expect(container.querySelector(".launch-status")!.textContent).toBe("Rocket launched for this visit.");
  expect(localStorage.getItem("misha-rockets")).toBeNull();
});

it("keeps the latest twelve local rockets and recovers from damaged saved data", async () => {
  localStorage.setItem("misha-rockets", "broken json");
  await reloadPage();
  expect(container.querySelectorAll("[data-rocket]")).toHaveLength(0);
  await openSketchbook();
  await drawRocket();
  await click(".launch-rocket");
  const artwork = (JSON.parse(localStorage.getItem("misha-rockets")!) as Rocket[])[0];
  const rockets = Array.from({ length: 13 }, (_, index) => ({ ...artwork, id: crypto.randomUUID(), seed: index / 13 }));
  localStorage.setItem("misha-rockets", JSON.stringify(rockets));
  await reloadPage();
  expect(container.querySelectorAll("[data-rocket]")).toHaveLength(12);
  expect(container.querySelector(`[data-rocket="${rockets[0].id}"]`)).toBeNull();
  await openSketchbook();
  await vi.waitFor(() => expect(launchButton().disabled).toBe(false));
  await click(".launch-rocket");
  expect(container.querySelectorAll("[data-rocket]")).toHaveLength(12);
  expect((JSON.parse(localStorage.getItem("misha-rockets")!) as Rocket[])).toHaveLength(12);
  expect(container.querySelector(`[data-rocket="${rockets[1].id}"]`)).toBeNull();
});
