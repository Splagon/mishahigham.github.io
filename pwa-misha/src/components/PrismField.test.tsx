// @vitest-environment happy-dom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import PrismField from "./PrismField";

type Uniforms = Record<string, { value: number | Float32Array }>;
const graphics = vi.hoisted(() => ({ render: vi.fn(), loseContext: vi.fn(), sizes: [] as [number, number][], uniforms: {} as Uniforms }));

// The DOM test environment has no WebGL. Keep real component input and frame handling.
vi.mock("ogl", () => ({
  Renderer: class {
    dpr = 1;
    gl = { canvas: document.createElement("canvas"), clearColor: vi.fn(), getExtension: () => ({ loseContext: graphics.loseContext }) };
    setSize(width: number, height: number) { this.gl.canvas.width = width * this.dpr; this.gl.canvas.height = height * this.dpr; graphics.sizes.push([this.gl.canvas.width, this.gl.canvas.height]); }
    render() { graphics.render(); }
  },
  Program: class { uniforms: Uniforms; constructor(_gl: unknown, options: { uniforms: Uniforms }) { this.uniforms = options.uniforms; graphics.uniforms = options.uniforms; } },
  Geometry: class {},
  Mesh: class {},
}));

let root: Root;
let container: HTMLDivElement;
let reducedMotion: boolean;
let visibility: DocumentVisibilityState;
let frameId: number;
let width: number;
let height: number;
const frames = new Map<number, FrameRequestCallback>();

beforeEach(() => {
  Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
  graphics.render.mockClear();
  graphics.loseContext.mockClear();
  graphics.sizes.length = 0;
  reducedMotion = false;
  visibility = "visible";
  frameId = 0;
  width = 3840;
  height = 2160;
  frames.clear();
  vi.spyOn(window, "requestAnimationFrame").mockImplementation((callback) => { frames.set(++frameId, callback); return frameId; });
  vi.spyOn(window, "cancelAnimationFrame").mockImplementation((id) => { frames.delete(id); });
  vi.spyOn(document, "visibilityState", "get").mockImplementation(() => visibility);
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(() => new DOMRect(0, 0, width, height));
  const matchMedia = window.matchMedia.bind(window);
  vi.spyOn(window, "matchMedia").mockImplementation((query) => {
    const preference = matchMedia(query);
    Object.defineProperty(preference, "matches", { value: query.includes("pointer: fine") || query.includes("reduced-motion") && reducedMotion });
    return preference;
  });
  vi.stubGlobal("devicePixelRatio", 3);
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
});

afterEach(async () => {
  await act(async () => root.unmount());
  container.remove();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

async function frame(time: number) {
  const callbacks = [...frames.values()];
  frames.clear();
  await act(async () => callbacks.forEach((callback) => callback(time)));
}

it("bounds the shader size and draw frequency, pauses when hidden and releases its context", async () => {
  await act(async () => root.render(<PrismField />));
  expect(container.querySelector(".prism-canvas")).not.toBeNull();
  for (let time = 0; time <= 1000; time += 1000 / 120) await frame(time);
  expect(graphics.render.mock.calls.length).toBeGreaterThan(20);
  expect(graphics.render.mock.calls.length).toBeLessThanOrEqual(30);
  for (const [bufferWidth, bufferHeight] of graphics.sizes) expect(bufferWidth * bufferHeight).toBeLessThanOrEqual(1_000_000);
  width = 5120;
  height = 1440;
  await act(async () => window.dispatchEvent(new Event("resize")));
  const [bufferWidth, bufferHeight] = graphics.sizes.at(-1)!;
  expect(bufferWidth * bufferHeight).toBeLessThanOrEqual(1_000_000);
  visibility = "hidden";
  await act(async () => document.dispatchEvent(new Event("visibilitychange")));
  expect(frames.size).toBe(0);
  const renders = graphics.render.mock.calls.length;
  await frame(2000);
  expect(graphics.render).toHaveBeenCalledTimes(renders);
  visibility = "visible";
  await act(async () => document.dispatchEvent(new Event("visibilitychange")));
  await frame(2100);
  expect(graphics.render).toHaveBeenCalledTimes(renders + 1);
  await act(async () => root.unmount());
  expect(frames.size).toBe(0);
  expect(graphics.loseContext).toHaveBeenCalledOnce();
});

it("keeps reduced motion still while allowing deliberate scene and depth changes", async () => {
  reducedMotion = true;
  await act(async () => root.render(<PrismField />));
  expect(frames.size).toBe(0);
  expect(graphics.uniforms.uTime.value).toBe(0);
  const surface = container;
  const initialX = (graphics.uniforms.uLens.value as Float32Array)[0];
  await act(async () => surface.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true, cancelable: true })));
  expect((graphics.uniforms.uLens.value as Float32Array)[0]).toBeGreaterThan(initialX);
  await act(async () => surface.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true })));
  expect(graphics.uniforms.uWarmth.value).toBe(1);
  await act(async () => root.render(<PrismField depth={2} />));
  expect(graphics.uniforms.uZoom.value).toBe(2);
  expect(graphics.uniforms.uTime.value).toBe(0);
  expect(container.querySelector("[data-light-glass]")).toBeNull();
  expect(frames.size).toBe(0);
});
