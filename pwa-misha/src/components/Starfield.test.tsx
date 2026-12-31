// @vitest-environment happy-dom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Starfield from "./Starfield";
import skyResponse from "../test/fixtures/manchester-sky.json";
import galaxyResponse from "../test/fixtures/galaxies.json";
import galaxyPositions from "../test/fixtures/galaxy-positions.json";

let container: HTMLDivElement;
let root: Root;
const requestSky = vi.fn();
const requestGalaxies = vi.fn();

beforeEach(() => {
  Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
  vi.useFakeTimers({ toFake: ["Date", "setInterval", "clearInterval"] });
  vi.setSystemTime(new Date("2026-12-30T10:57:00Z"));
  requestSky.mockReset().mockImplementation(async () => new Response(JSON.stringify(skyResponse)));
  requestGalaxies.mockReset().mockImplementation(async (url: string) => new Response(JSON.stringify({ ...galaxyResponse, epoch: { ...galaxyResponse.epoch, time: new URL(url).searchParams.get("epoch") } })));
  vi.stubGlobal("fetch", (url: string, options: RequestInit) => new URL(url).pathname === "/api/v1/objects" ? requestGalaxies(url, options) : requestSky(url, options));
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
});

afterEach(async () => {
  await act(async () => root.unmount());
  container.remove();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

async function renderSky() {
  await act(async () => root.render(<Starfield />));
}

describe("Manchester sky", () => {
  it("requests Manchester's current sky and draws only the returned stars, with data credits", async () => {
    await renderSky();
    const request = new URL(requestSky.mock.calls[0][0]);
    expect(request.origin).toBe("https://spacecatalog.org");
    expect(request.searchParams.get("lat")).toBe("53.4808");
    expect(request.searchParams.get("lon")).toBe("-2.2426");
    expect(request.searchParams.get("time")).toBe("2026-12-30T10:55:00.000Z");
    expect(container.querySelectorAll("[data-star]")).toHaveLength(95);
    expect(container.querySelector('[data-star="vega"]')).not.toBeNull();
    expect(container.querySelector('[data-star="sun"]')).toBeNull();
    expect(container.querySelector('[data-star="moon"]')).toBeNull();
    expect(container.querySelector('[data-star="venus"]')).toBeNull();
    const vega = container.querySelector('[data-star="vega"]')!;
    expect(Number(vega.getAttribute("cx"))).toBeLessThan(500);
    expect(Number(vega.getAttribute("cy"))).toBeGreaterThan(500);
    expect(container.querySelector(".sky-credit summary")?.textContent).toBe("Manchester sky · 10:55");
    expect(container.querySelector('a[href="https://codeberg.org/astronexus/hyg"]')).not.toBeNull();
    expect(container.querySelector('a[rel="license noreferrer"]')).not.toBeNull();
  });

  it("refreshes the sky, keeps the last snapshot if the API fails, and stops after unmount", async () => {
    await renderSky();
    const changedSky = structuredClone(skyResponse);
    changedSky.time = "2026-12-30T11:00:00.000Z";
    changedSky.objects.find((star) => star.slug === "vega")!.azimuth_deg += 1;
    changedSky.objects.find((star) => star.slug === "deneb")!.azimuth_deg += 1;
    changedSky.objects = changedSky.objects.filter((star) => star.slug !== "sulafat");
    const previousX = container.querySelector('[data-star="vega"]')!.getAttribute("cx");
    const previousLineX = container.querySelector('[data-to="deneb"]')!.getAttribute("x2");
    const previousGalaxyX = container.querySelector('[data-galaxy="m31"]')!.getAttribute("cx");
    requestSky.mockResolvedValueOnce(new Response(JSON.stringify(changedSky)));
    await act(async () => vi.advanceTimersByTimeAsync(300_000));
    expect(requestSky).toHaveBeenCalledTimes(2);
    expect(container.querySelector('[data-star="vega"]')!.getAttribute("cx")).not.toBe(previousX);
    expect(container.querySelector('[data-to="deneb"]')!.getAttribute("x2")).not.toBe(previousLineX);
    expect(container.querySelector('[data-to="deneb"]')!.getAttribute("x2")).toBe(container.querySelector('[data-star="deneb"]')!.getAttribute("cx"));
    expect(container.querySelector('[data-constellation="Lyra"]')).toBeNull();
    expect(container.querySelector('[data-galaxy="m31"]')!.getAttribute("cx")).not.toBe(previousGalaxyX);
    expect(container.querySelector(".sky-credit summary")?.textContent).toBe("Manchester sky · 11:00");
    requestSky.mockRejectedValueOnce(new Error("Offline"));
    await act(async () => vi.advanceTimersByTimeAsync(300_000));
    expect(container.querySelectorAll("[data-star]")).toHaveLength(94);
    expect(container.querySelector('[data-to="deneb"]')!.getAttribute("x2")).toBe(container.querySelector('[data-star="deneb"]')!.getAttribute("cx"));
    expect(container.querySelector(".sky-credit summary")?.textContent).toBe("Manchester sky · Saved 11:00");
    await act(async () => root.unmount());
    await act(async () => vi.advanceTimersByTimeAsync(300_000));
    expect(requestSky).toHaveBeenCalledTimes(3);
    expect(requestGalaxies).toHaveBeenCalledTimes(2);
  });

  it("places galaxies above Manchester's horizon and shows names on selection", async () => {
    await renderSky();
    const request = new URL(requestGalaxies.mock.calls[0][0]);
    expect(request.searchParams.get("category")).toBe("galaxy");
    expect(request.searchParams.get("frame")).toBe("date");
    expect(request.searchParams.get("epoch")).toBe(galaxyPositions.time);
    expect(container.querySelector('[data-galaxy="eso056-115"]')).toBeNull();
    expect(container.querySelector('[data-galaxy="ngc-292"]')).toBeNull();
    expect(container.querySelector('[data-galaxy="m81"]')).not.toBeNull();
    for (const reference of galaxyPositions.objects) {
      const galaxy = container.querySelector(`[data-galaxy="${reference.slug}"]`)!;
      const x = Number(galaxy.getAttribute("cx"));
      const y = Number(galaxy.getAttribute("cy"));
      const radius = (90 - reference.altitude_deg) / 90 * 500;
      const bearing = reference.azimuth_deg * Math.PI / 180;
      expect(Math.hypot(x - (500 - radius * Math.sin(bearing)), y - (500 - radius * Math.cos(bearing)))).toBeLessThan(.2);
    }
    const target = container.querySelector('[data-galaxy-target="m31"]')!;
    expect(target.getAttribute("aria-label")).toBe("Andromeda Galaxy, galaxy, constellation Andromeda");
    await act(async () => target.dispatchEvent(new PointerEvent("pointerover", { pointerType: "mouse", bubbles: true })));
    expect(container.querySelector(".star-label")).toBeNull();
    await act(async () => target.dispatchEvent(new PointerEvent("pointerout", { pointerType: "mouse", relatedTarget: document.body, bubbles: true })));
    await act(async () => target.dispatchEvent(new MouseEvent("click", { bubbles: true })));
    expect(target.getAttribute("aria-pressed")).toBe("true");
    expect(container.querySelector(".star-label .star-name")?.textContent).toBe("Andromeda Galaxy");
    await act(async () => window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" })));
    expect(container.querySelector(".star-label")).toBeNull();
    await act(async () => target.dispatchEvent(new FocusEvent("focusin", { bubbles: true })));
    await act(async () => target.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true })));
    expect(target.getAttribute("aria-pressed")).toBe("true");
    expect(container.querySelector('a[href="https://github.com/mattiaverga/OpenNGC"]')).not.toBeNull();
  });

  it.each(["offline", "invalid coordinates", "wrong epoch"])("keeps the stars when the galaxy catalogue has %s", async (failure) => {
    const changedGalaxies = structuredClone(galaxyResponse);
    if (failure === "offline") requestGalaxies.mockRejectedValueOnce(new Error("Offline"));
    else {
      if (failure === "wrong epoch") changedGalaxies.epoch.time = "2026-12-29T10:55:00.000Z";
      else for (const galaxy of changedGalaxies.objects) galaxy.epoch_dec_deg = 100;
      requestGalaxies.mockResolvedValueOnce(new Response(JSON.stringify(changedGalaxies)));
    }
    await renderSky();
    expect(container.querySelectorAll("[data-star]")).toHaveLength(95);
    expect(container.querySelectorAll("[data-galaxy]")).toHaveLength(0);
    expect(container.querySelector(".sky-credit summary")?.textContent).toBe("Manchester sky · 10:55");
  });

  it("labels an old cached API response as saved rather than current", async () => {
    vi.setSystemTime(new Date("2026-12-30T12:00:00Z"));
    await renderSky();
    expect(container.querySelectorAll("[data-star]")).toHaveLength(95);
    expect(container.querySelector(".sky-credit summary")?.textContent).toBe("Manchester sky · Saved 10:55");
  });

  it("highlights a hovered constellation without displaying a label", async () => {
    await renderSky();
    const target = container.querySelector('[data-star-target="vega"]')!;
    await act(async () => target.dispatchEvent(new PointerEvent("pointerover", { pointerType: "mouse", bubbles: true })));
    expect(container.querySelector(".star-label")).toBeNull();
    expect(container.querySelectorAll(".constellation-highlight")).toHaveLength(3);
    expect(container.querySelectorAll(".constellation-line-active")).toHaveLength(1);
    expect(container.querySelector('.constellation-line-active')?.getAttribute("data-constellation")).toBe("Lyra");
    expect(container.querySelector('[data-star="sheliak"]')?.parentElement?.classList.contains("constellation-highlight")).toBe(true);
    expect(container.querySelector('[data-star="arcturus"]')?.parentElement?.classList.contains("constellation-highlight")).toBe(false);
    await act(async () => target.dispatchEvent(new PointerEvent("pointerout", { pointerType: "mouse", relatedTarget: document.body, bubbles: true })));
    expect(container.querySelector(".star-label")).toBeNull();
    expect(container.querySelector(".constellation-line-active")).toBeNull();
  });

  it("connects the visible stars using recognised constellation figures", async () => {
    await renderSky();
    const plough = Array.from(container.querySelectorAll('[data-constellation="Ursa Major"]')).map((line) => [line.getAttribute("data-from"), line.getAttribute("data-to")]);
    expect(plough).toEqual([["alkaid", "mizar"], ["mizar", "alioth"], ["alioth", "megrez"], ["megrez", "dubhe"], ["dubhe", "merak"], ["merak", "phecda"], ["phecda", "megrez"]]);
    expect(container.querySelectorAll('[data-constellation="Cassiopeia"]')).toHaveLength(4);
    expect(container.querySelector('.constellation-lines')?.getAttribute("aria-hidden")).toBe("true");
    expect(container.querySelector('a[href="https://github.com/Stellarium/stellarium-skycultures/tree/master/western"]')).not.toBeNull();
    for (const line of container.querySelectorAll(".constellation-line")) {
      const from = container.querySelector(`[data-star="${line.getAttribute("data-from")}"]`)!;
      const to = container.querySelector(`[data-star="${line.getAttribute("data-to")}"]`)!;
      expect(line.getAttribute("x1")).toBe(from.getAttribute("cx"));
      expect(line.getAttribute("y1")).toBe(from.getAttribute("cy"));
      expect(line.getAttribute("x2")).toBe(to.getAttribute("cx"));
      expect(line.getAttribute("y2")).toBe(to.getAttribute("cy"));
    }
  });

  it("pins a star on tap and dismisses it on a second tap or an outside press", async () => {
    await renderSky();
    const target = container.querySelector('[data-star-target="deneb"]')!;
    await act(async () => target.dispatchEvent(new PointerEvent("pointerover", { pointerType: "touch", bubbles: true })));
    expect(container.querySelector(".star-label")).toBeNull();
    await act(async () => target.dispatchEvent(new MouseEvent("click", { bubbles: true })));
    expect(container.querySelector(".star-label .star-constellation")?.textContent).toBe("Cygnus");
    expect(target.getAttribute("aria-pressed")).toBe("true");
    await act(async () => container.querySelector('[data-star-target="vega"]')!.dispatchEvent(new PointerEvent("pointerover", { pointerType: "mouse", bubbles: true })));
    expect(container.querySelector(".star-label .star-name")?.textContent).toBe("Deneb");
    await act(async () => target.dispatchEvent(new MouseEvent("click", { bubbles: true })));
    expect(container.querySelector(".star-label")).toBeNull();
    await act(async () => target.dispatchEvent(new MouseEvent("click", { bubbles: true })));
    await act(async () => document.body.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true })));
    expect(container.querySelector(".star-label")).toBeNull();
  });

  it("keeps accessible names and supports keyboard selection and Escape", async () => {
    await renderSky();
    const target = container.querySelector('[data-star-target="arcturus"]')!;
    expect(target.getAttribute("aria-label")).toBe("Arcturus, constellation Boötes");
    await act(async () => target.dispatchEvent(new FocusEvent("focusin", { bubbles: true })));
    expect(container.querySelector(".star-label")).toBeNull();
    await act(async () => target.dispatchEvent(new KeyboardEvent("keydown", { key: " ", bubbles: true, cancelable: true })));
    await act(async () => target.dispatchEvent(new FocusEvent("focusout", { bubbles: true })));
    expect(container.querySelector(".star-label .star-name")?.textContent).toBe("Arcturus");
    await act(async () => window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" })));
    expect(container.querySelector(".star-label")).toBeNull();
  });

  it.each(["offline", "server error", "invalid payload"])("shows no invented stars on first-load %s", async (failure) => {
    if (failure === "offline") requestSky.mockRejectedValueOnce(new Error("Offline"));
    else if (failure === "server error") requestSky.mockResolvedValueOnce(new Response("Unavailable", { status: 503 }));
    else requestSky.mockResolvedValueOnce(new Response(JSON.stringify({ time: "invalid", objects: null })));
    await renderSky();
    expect(container.querySelectorAll("[data-star]")).toHaveLength(0);
    expect(container.querySelectorAll(".constellation-line")).toHaveLength(0);
    expect(container.querySelectorAll("[data-galaxy]")).toHaveLength(0);
    expect(container.querySelector(".sky-credit summary")?.textContent).toBe("Manchester sky · Unavailable");
  });
});
