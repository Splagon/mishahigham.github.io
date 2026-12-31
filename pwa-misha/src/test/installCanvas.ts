import { createCanvas, Image, type Canvas } from "@napi-rs/canvas";
import { vi } from "vitest";

export function installCanvas() {
  const surfaces = new WeakMap<HTMLCanvasElement, Canvas>();

  function surfaceFor(element: HTMLCanvasElement) {
    let surface = surfaces.get(element);
    if (!surface) { surface = createCanvas(element.width, element.height); surfaces.set(element, surface); }
    if (surface.width !== element.width) surface.width = element.width;
    if (surface.height !== element.height) surface.height = element.height;
    return surface;
  }

  vi.stubGlobal("Image", Image);
  vi.spyOn(HTMLCanvasElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLCanvasElement) { return new DOMRect(0, 0, this.width, this.height); });
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockImplementation(function (this: HTMLCanvasElement, type: string) {
    if (type !== "2d") return null;
    const context = surfaceFor(this).getContext("2d");
    return new Proxy(context, {
      get(target, property) {
        if (property === "drawImage") return (source: unknown, ...coordinates: number[]) => Reflect.apply(target.drawImage, target, [source instanceof HTMLCanvasElement ? surfaceFor(source) : source, ...coordinates]);
        const value = Reflect.get(target, property, target);
        return typeof value === "function" ? value.bind(target) : value;
      },
      set(target, property, value) { return Reflect.set(target, property, value, target); },
    }) as unknown as CanvasRenderingContext2D;
  });
  vi.spyOn(HTMLCanvasElement.prototype, "toDataURL").mockImplementation(function (this: HTMLCanvasElement) { return surfaceFor(this).toDataURL("image/png"); });
}
