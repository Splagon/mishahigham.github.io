import type { RocketArtwork } from "../types/Rocket";

function findInkBounds(canvas: HTMLCanvasElement) {
  const pixels = canvas.getContext("2d")!.getImageData(0, 0, canvas.width, canvas.height).data;
  let left = canvas.width;
  let top = canvas.height;
  let right = -1;
  let bottom = -1;
  for (let index = 3; index < pixels.length; index += 4) {
    if (!pixels[index]) continue;
    const pixel = (index - 3) / 4;
    const x = pixel % canvas.width;
    const y = Math.floor(pixel / canvas.width);
    left = Math.min(left, x);
    right = Math.max(right, x);
    top = Math.min(top, y);
    bottom = Math.max(bottom, y);
  }
  if (right < left) return null;
  const x = Math.max(0, left - 8);
  const y = Math.max(0, top - 8);
  return { x, y, width: Math.min(canvas.width, right + 9) - x, height: Math.min(canvas.height, bottom + 9) - y };
}

export function captureRocket(canvas: HTMLCanvasElement, pixelArt = false): RocketArtwork | null {
  const bounds = findInkBounds(canvas);
  if (!bounds) return null;
  const image = document.createElement("canvas");
  const scale = Math.min(1, 192 / Math.max(bounds.width, bounds.height));
  image.width = Math.max(1, Math.round(bounds.width * scale));
  image.height = Math.max(1, Math.round(bounds.height * scale));
  const context = image.getContext("2d")!;
  context.imageSmoothingEnabled = !pixelArt;
  if (!pixelArt) context.imageSmoothingQuality = "high";
  context.drawImage(canvas, bounds.x, bounds.y, bounds.width, bounds.height, 0, 0, image.width, image.height);
  return { image: image.toDataURL("image/png"), width: image.width, height: image.height };
}
