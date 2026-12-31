import { useCallback, useRef } from "react";
import usePixelCanvas, { type PixelCanvasRenderer } from "../hooks/usePixelCanvas";
import { drawPixelPlanet, type PlanetGeneration } from "../utils/pixelPlanet";
import type { Area, LandmarkKind, PlanetId } from "../types/Planet";

export default function WorldArtwork({ planetId, areas, defaultIcon, depth, scale, generation }: { planetId: PlanetId; areas: Area[]; defaultIcon: LandmarkKind; depth: 0 | 1 | 2 | 3; scale: number; generation: PlanetGeneration }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const renderPixels = useCallback<PixelCanvasRenderer>((canvas, pixelWidth) => drawPixelPlanet(canvas, planetId, areas, generation.seed, generation.material, pixelWidth, defaultIcon), [areas, defaultIcon, generation, planetId]);
  usePixelCanvas(canvasRef, scale, renderPixels);

  return <div className={`world-artwork artwork-${planetId}`} data-material={generation.material.kind} data-depth={depth} aria-hidden="true">
    <canvas className="planet-pixels" ref={canvasRef} />
    <span className="world-glass" />
  </div>;
}
