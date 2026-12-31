// @vitest-environment happy-dom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Home from "./index";
import skyResponse from "../../test/fixtures/manchester-sky.json";
import galaxyResponse from "../../test/fixtures/galaxies.json";

let container: HTMLDivElement;
let root: Root;
let time: number;

beforeEach(async () => {
  Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
  time = 0;
  vi.spyOn(performance, "now").mockImplementation(() => time);
  vi.stubGlobal("fetch", vi.fn(async (url: string) => new Response(JSON.stringify(new URL(url).pathname === "/api/v1/objects" ? galaxyResponse : skyResponse))));
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  await act(async () => root.render(<Home />));
});

afterEach(async () => {
  await act(async () => root.unmount());
  container.remove();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

function button(selector: string): HTMLButtonElement {
  const element = container.querySelector<HTMLButtonElement>(selector);
  expect(element, selector).not.toBeNull();
  return element!;
}

async function click(selector: string) {
  await act(async () => button(selector).click());
}

async function escape() {
  await act(async () => window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" })));
}

async function wheel(selector: string, deltaY: number, at: number) {
  time = at;
  await act(async () => container.querySelector(selector)!.dispatchEvent(new WheelEvent("wheel", { deltaY, bubbles: true, cancelable: true })));
}

describe("exploring the website", () => {
  it("keeps touch swipes calm, responds to background taps and avoids WebGL on phones", async () => {
    await act(async () => root.unmount());
    const getContext = vi.spyOn(HTMLCanvasElement.prototype, "getContext");
    const matchMedia = window.matchMedia.bind(window);
    vi.spyOn(window, "matchMedia").mockImplementation((query) => {
      const preference = matchMedia(query);
      Object.defineProperty(preference, "matches", { value: query === "(pointer: coarse)" || query === "(hover: none)", configurable: true });
      return preference;
    });
    vi.stubGlobal("innerWidth", 390);
    vi.stubGlobal("innerHeight", 844);
    root = createRoot(container);
    await act(async () => root.render(<Home />));
    const universe = container.querySelector<HTMLElement>(".universe")!;
    const initialX = universe.style.getPropertyValue("--refraction-x");
    const initialY = universe.style.getPropertyValue("--refraction-y");
    for (const [type, clientX, clientY] of [["pointerdown", 25, 35], ["pointermove", 360, 780], ["pointerup", 360, 780]] as const) {
      const drag = new PointerEvent(type, { pointerType: "touch", pointerId: 7, button: 0, clientX, clientY, bubbles: true, cancelable: true });
      await act(async () => universe.dispatchEvent(drag));
      expect(drag.defaultPrevented).toBe(false);
    }
    expect(universe.style.getPropertyValue("--refraction-x")).toBe(initialX);
    expect(universe.style.getPropertyValue("--refraction-y")).toBe(initialY);
    expect(universe.style.getPropertyValue("--foil-angle")).toBe("");
    expect(container.querySelector("[data-light-glass]")).toBeNull();
    expect(container.querySelectorAll(".world-film")).toHaveLength(5);
    expect(container.querySelector(".prism-canvas")).toBeNull();
    for (const type of ["pointerdown", "pointerup"]) await act(async () => universe.dispatchEvent(new PointerEvent(type, { pointerType: "touch", pointerId: 8, button: 0, clientX: 100, clientY: 500, bubbles: true })));
    expect(universe.style.getPropertyValue("--refraction-x")).not.toBe(initialX);
    expect(container.querySelector<HTMLElement>(".prism-field")?.dataset.warmth).toBe("1");
    await click('[data-world="projects"] .planet-entry');
    await click('.is-active [data-area="workshop"]');
    await click('.is-active [data-place="computer"]');
    expect(container.querySelector('[role="dialog"]')?.textContent).toContain("Footy Rush");
    vi.stubGlobal("innerWidth", 844);
    vi.stubGlobal("innerHeight", 390);
    await act(async () => window.dispatchEvent(new Event("resize")));
    await click(".close-note");
    await click(".zoom-out");
    await click(".zoom-out");
    expect(container.querySelector(".depth-0")).not.toBeNull();
    expect(container.querySelector<HTMLElement>(".prism-field")?.dataset.warmth).toBe("1");
    expect(getContext).not.toHaveBeenCalled();
  });

  it("moves the scene light with keys and keeps controls independent of background interaction", async () => {
    const universe = container.querySelector<HTMLElement>(".universe")!;
    const initialX = universe.style.getPropertyValue("--refraction-x");
    await act(async () => universe.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true, cancelable: true })));
    expect(Number.parseFloat(universe.style.getPropertyValue("--refraction-x"))).toBeGreaterThan(Number.parseFloat(initialX));
    await act(async () => universe.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true })));
    expect(container.querySelector<HTMLElement>(".prism-field")?.dataset.warmth).toBe("1");
    await act(async () => universe.dispatchEvent(new KeyboardEvent("keydown", { key: "Home", bubbles: true, cancelable: true })));
    expect(universe.style.getPropertyValue("--refraction-x")).toBe(initialX);
    const target = button('[data-world="art"] .planet-entry');
    for (const type of ["pointerdown", "pointerup"]) await act(async () => target.dispatchEvent(new PointerEvent(type, { pointerType: "touch", pointerId: 9, button: 0, clientX: 300, clientY: 300, bubbles: true })));
    expect(universe.style.getPropertyValue("--refraction-x")).toBe(initialX);
    expect(container.querySelector<HTMLElement>(".prism-field")?.dataset.warmth).toBe("0");
    expect(container.querySelector(".depth-0")).not.toBeNull();
  });

  it("keeps each world and its buildings in place throughout exploration and return navigation", async () => {
    const visits = [
      { world: "about", areas: [{ id: "home", place: "house", text: "Computer Science" }, { id: "garden", place: "garden", text: "Hypnospace Outlaw" }] },
      { world: "art", areas: [{ id: "studio", place: "gallery", text: "No artwork added yet." }, { id: "launch-yard", place: "sketchbook", text: "saved on this device" }] },
      { world: "projects", areas: [{ id: "workshop", place: "computer", text: "Footy Rush" }, { id: "radio", place: "antenna", text: "English–Russian language translation." }] },
      { world: "path", areas: [{ id: "station", place: "work", text: "Football Solutions" }, { id: "library", place: "study", text: "BSc Computer Science" }] },
      { world: "notes", areas: [{ id: "post-office", place: "post", text: "No notes added yet." }, { id: "observatory", place: "moon", text: "☾" }] },
    ];
    expect(container.textContent).not.toContain("friends found");
    expect(container.querySelector('[class*="creature"]')).toBeNull();
    const materials = Array.from(container.querySelectorAll(".world-artwork")).map((artwork) => artwork.getAttribute("data-material"));
    expect(new Set(materials).size).toBe(5);
    expect(container.querySelectorAll("[data-scene]")).toHaveLength(10);
    expect(container.querySelectorAll("[data-settlement]")).toHaveLength(5);
    for (const visit of visits) {
      const entry = `[data-world="${visit.world}"] .planet-entry`;
      const artwork = container.querySelector(`[data-world="${visit.world}"] .world-artwork`)!;
      const material = artwork.getAttribute("data-material");
      expect(artwork.getAttribute("data-depth")).toBe("0");
      const surface = artwork.querySelector("[data-settlement]");
      const spectrum = artwork.querySelector(".optical-spectrum")!.innerHTML;
      const ribs = artwork.querySelector('pattern[id^="world-flutes-"]')!.getAttribute("width");
      const buildings = visit.areas.map((area) => container.querySelector<HTMLElement>(`[data-scene="${area.id}"]`)!);
      const objects = buildings.map((building) => building.querySelector("[data-surface-object]"));
      expect(buildings.every((building) => !building.classList.contains("is-open"))).toBe(true);
      expect(buildings.every((building) => building.closest(".world-cutout"))).toBe(true);
      await click(entry);
      expect(button(entry).getAttribute("aria-expanded")).toBe("true");
      expect(artwork.getAttribute("data-depth")).toBe("1");
      expect(artwork.getAttribute("data-material")).toBe(material);
      expect(artwork.parentElement!.querySelectorAll("[data-building]")).toHaveLength(2);
      expect(artwork.querySelector("[data-settlement]")).toBe(surface);
      expect(artwork.querySelector(".optical-spectrum")!.innerHTML).toBe(spectrum);
      expect(artwork.querySelector('pattern[id^="world-flutes-"]')!.getAttribute("width")).toBe(ribs);
      for (const area of visit.areas) {
        const areaEntry = `.is-active [data-area="${area.id}"]`;
        const object = `.is-active [data-place="${area.place}"]`;
        const originalBuilding = buildings[visit.areas.indexOf(area)];
        const position = originalBuilding.style.cssText;
        const floor = originalBuilding.querySelector(".area-floor");
        await click(areaEntry);
        expect(artwork.getAttribute("data-depth")).toBe("2");
        const scene = container.querySelector(`[data-scene="${area.id}"]`)!;
        expect(scene).toBe(originalBuilding);
        expect(originalBuilding.style.cssText).toBe(position);
        expect(scene.querySelector(".area-floor")).toBe(floor);
        expect(scene.querySelector("[data-surface-object]")).toBe(objects[visit.areas.indexOf(area)]);
        expect(scene.classList.contains("is-open")).toBe(true);
        expect(button(areaEntry).getAttribute("aria-expanded")).toBe("true");
        expect(container.querySelector('[role="dialog"]')).toBeNull();
        expect(button(areaEntry).disabled).toBe(true);
        expect(button('.is-active .is-open [data-prop="mechanism"]').getAttribute("aria-pressed")).toBe("false");
        await click('.is-active .is-open [data-prop="mechanism"]');
        expect(scene.classList.contains("area-working")).toBe(true);
        expect(button('.is-active .is-open [data-prop="mechanism"]').getAttribute("aria-pressed")).toBe("true");
        expect(button('.is-active .is-open [data-prop="lamp"]').getAttribute("aria-pressed")).toBe("true");
        await click('.is-active .is-open [data-prop="lamp"]');
        expect(scene.classList.contains("area-lit")).toBe(false);
        expect(container.querySelector('[role="dialog"]')).toBeNull();
        await click(object);
        expect(artwork.getAttribute("data-depth")).toBe("3");
        expect(container.querySelector('[role="dialog"]')?.textContent).toContain(area.text);
        expect(scene.hasAttribute("inert")).toBe(true);
        expect(button('.is-active .is-open [data-prop="mechanism"]').disabled).toBe(true);
        if (area.place === "sketchbook") expect(container.querySelector("canvas")).not.toBeNull();
        if (area.place === "antenna") expect(container.querySelector("a.paper-link")?.getAttribute("href")).toBe("/assets/files/PETRAI_Report.pdf");
        await escape();
        expect(artwork.getAttribute("data-depth")).toBe("2");
        expect(document.activeElement).toBe(button(object));
        expect(scene.hasAttribute("inert")).toBe(false);
        expect(scene.classList.contains("area-working")).toBe(true);
        expect(scene.classList.contains("area-lit")).toBe(false);
        await click(".zoom-out");
        expect(scene.classList.contains("is-open")).toBe(false);
        expect(container.querySelector(`[data-scene="${area.id}"]`)).toBe(originalBuilding);
        await click(areaEntry);
        expect(scene.classList.contains("is-open")).toBe(true);
        expect(scene.classList.contains("area-working")).toBe(true);
        expect(scene.classList.contains("area-lit")).toBe(false);
        expect(document.activeElement).toBe(button(object));
        await click('.is-active .is-open [data-prop="mechanism"]');
        await click('.is-active .is-open [data-prop="lamp"]');
        expect(scene.classList.contains("area-working")).toBe(false);
        expect(scene.classList.contains("area-lit")).toBe(true);
        await click(".zoom-out");
        expect(artwork.getAttribute("data-depth")).toBe("1");
        expect(container.querySelector(`[data-scene="${area.id}"]`)).toBe(originalBuilding);
        expect(originalBuilding.style.cssText).toBe(position);
        expect(scene.classList.contains("is-open")).toBe(false);
        expect(document.activeElement).toBe(button(areaEntry));
      }
      await escape();
      expect(container.querySelector('[role="dialog"]')).toBeNull();
      expect(document.activeElement).toBe(button(entry));
      expect(button(entry).disabled).toBe(false);
      expect(artwork.getAttribute("data-depth")).toBe("0");
      expect(artwork.querySelector("[data-settlement]")).toBe(surface);
      expect(artwork.querySelector(".optical-spectrum")!.innerHTML).toBe(spectrum);
      expect(container.querySelectorAll("[data-scene]")).toHaveLength(10);
    }
  });

  it("reads down long notes and scrolls back out through each place without skipping a level", async () => {
    await wheel('[data-world="projects"]', 10, 10);
    expect(container.querySelector(".depth-0")).not.toBeNull();
    await wheel('[data-world="projects"]', 70, 20);
    expect(container.querySelector(".depth-1")).not.toBeNull();
    for (let at = 100; at <= 1800; at += 100) await wheel('.is-active [data-area="workshop"]', 90, at);
    expect(container.querySelector(".area-scene.is-open")).toBeNull();
    await wheel('.is-active [data-area="workshop"]', 90, 2200);
    expect(container.querySelector(".depth-2")).not.toBeNull();
    expect(container.querySelector('[role="dialog"]')).toBeNull();
    await wheel('.is-active [data-place="computer"]', 90, 2400);
    expect(container.querySelector('[role="dialog"]')).toBeNull();
    await wheel('.is-active [data-place="computer"]', 90, 3300);
    expect(container.querySelector('[role="dialog"]')?.textContent).toContain("Footy Rush");
    await wheel(".note-reading", 100, 4400);
    expect(container.querySelector(".depth-3")).not.toBeNull();
    container.querySelector<HTMLElement>(".note-reading")!.scrollTop = 40;
    await wheel(".note-reading", -100, 4500);
    expect(container.querySelector('[role="dialog"]')).toBeNull();
    expect(document.activeElement).toBe(button('.is-active [data-place="computer"]'));
    await wheel(".planet-map", -100, 4800);
    expect(container.querySelector(".depth-2")).not.toBeNull();
    await wheel(".planet-map", -100, 5600);
    expect(container.querySelector(".depth-1")).not.toBeNull();
    expect(document.activeElement).toBe(button('.is-active [data-area="workshop"]'));
    await wheel(".planet-map", -100, 6700);
    expect(container.querySelector(".depth-0")).not.toBeNull();
  });

  it("keeps keyboard focus inside an open note and restores the clicked object on close", async () => {
    await click('[data-world="art"] .planet-entry');
    await click('.is-active [data-area="launch-yard"]');
    await click('.is-active [data-place="sketchbook"]');
    const dialog = container.querySelector<HTMLElement>('[role="dialog"]')!;
    expect(document.activeElement).toBe(dialog);
    await act(async () => dialog.dispatchEvent(new KeyboardEvent("keydown", { key: "Tab", shiftKey: true, bubbles: true, cancelable: true })));
    expect(document.activeElement?.textContent).toBe("Close");
    await act(async () => document.activeElement!.dispatchEvent(new KeyboardEvent("keydown", { key: "Tab", bubbles: true, cancelable: true })));
    expect(document.activeElement).toBe(button(".close-note"));
    await click(".close-note");
    expect(document.activeElement).toBe(button('.is-active [data-place="sketchbook"]'));
  });

  it("identifies stars without opening a planet and hides the star controls while exploring a world", async () => {
    const target = container.querySelector('[data-star-target="vega"]')!;
    await act(async () => target.dispatchEvent(new MouseEvent("click", { bubbles: true })));
    expect(container.querySelector(".star-label .star-constellation")?.textContent).toBe("Lyra");
    expect(container.querySelector(".depth-0")).not.toBeNull();
    const galaxy = container.querySelector('[data-galaxy-target="m31"]')!;
    await act(async () => galaxy.dispatchEvent(new MouseEvent("click", { bubbles: true })));
    expect(container.querySelector(".star-label .star-name")?.textContent).toBe("Andromeda Galaxy");
    await click('[data-world="about"] .planet-entry');
    expect(container.querySelector(".star-label")).toBeNull();
    expect(target.getAttribute("tabindex")).toBe("-1");
    expect(galaxy.getAttribute("tabindex")).toBe("-1");
    expect(container.querySelector(".starfield-interactive")).toBeNull();
    expect(container.querySelector(".starfield")?.getAttribute("aria-hidden")).toBe("true");
  });
});
