import { useLayoutEffect, type RefObject } from "react";

export type PixelCanvasRenderer = (canvas: HTMLCanvasElement, pixelWidth: number) => void;

const SCREEN_PIXEL_SIZE = 5;
const MIN_PIXEL_WIDTH = 8;
const MAX_PIXEL_WIDTH = 800;

function readCameraScale(camera: HTMLElement, fallback: number): number {
  const transform = getComputedStyle(camera).transform;
  if (transform === "none") return fallback;
  const matrix = new DOMMatrixReadOnly(transform);
  return Math.hypot(matrix.a, matrix.b) || fallback;
}

function sizeCanvasForZoom(canvas: HTMLCanvasElement, cameraScale: number): void {
  const renderScale = Math.max(1, cameraScale);
  canvas.style.width = `${renderScale * 100}%`;
  canvas.style.height = `${renderScale * 100}%`;
  canvas.style.left = "50%";
  canvas.style.top = "50%";
  canvas.style.transform = `translate(-50%, -50%) scale(${1 / renderScale})`;
}

function observePixelCanvas(canvas: HTMLCanvasElement, surface: HTMLElement, camera: HTMLElement, targetScale: number, renderPixels: PixelCanvasRenderer): () => void {
  let lastPixelWidth = 0;
  let settledFrames = 0;
  let frame = 0;
  function render() {
    const diameter = surface.offsetWidth || 208;
    const cameraScale = readCameraScale(camera, targetScale);
    const pixelWidth = Math.max(MIN_PIXEL_WIDTH, Math.min(MAX_PIXEL_WIDTH, Math.round(diameter * cameraScale / SCREEN_PIXEL_SIZE)));
    sizeCanvasForZoom(canvas, cameraScale);
    if (pixelWidth !== lastPixelWidth) {
      renderPixels(canvas, pixelWidth);
      canvas.dataset.pixelGrid = String(pixelWidth);
      lastPixelWidth = pixelWidth;
    }
    settledFrames = Math.abs(cameraScale - targetScale) < 0.01 ? settledFrames + 1 : 0;
    if (settledFrames < 3) frame = window.requestAnimationFrame(render);
  }
  const observer = new ResizeObserver(() => { lastPixelWidth = 0; settledFrames = 0; window.cancelAnimationFrame(frame); render(); });
  observer.observe(surface);
  render();
  return () => { observer.disconnect(); window.cancelAnimationFrame(frame); };
}

export default function usePixelCanvas(canvasRef: RefObject<HTMLCanvasElement | null>, targetScale: number, renderPixels: PixelCanvasRenderer): void {
  useLayoutEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const surface = canvas.parentElement;
    if (!surface) return;
    const camera = canvas.closest<HTMLElement>(".map-camera");
    if (!camera) return;
    return observePixelCanvas(canvas, surface, camera, targetScale, renderPixels);
  }, [canvasRef, renderPixels, targetScale]);
}
