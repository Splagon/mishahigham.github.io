import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPlanetMaterial, drawPixelPlanet } from "../utils/pixelPlanet";

function createNextSeed(previousSeed: number): number {
  const nextSeed = Math.floor(Math.random() * 1_000_000_000);
  return nextSeed === previousSeed ? (nextSeed + 1) % 1_000_000_000 : nextSeed;
}

export default function PixelStudy() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [seed, setSeed] = useState(() => Math.floor(Math.random() * 1_000_000_000));
  const [sample, setSample] = useState(1);
  const material = useMemo(() => createPlanetMaterial("art", seed), [seed]);

  useLayoutEffect(() => {
    const canvas = canvasRef.current;
    if (canvas) drawPixelPlanet(canvas, "art", [], seed, material, 42);
  }, [seed, material]);

  function regeneratePlanet() {
    setSeed((currentSeed) => createNextSeed(currentSeed));
    setSample((currentSample) => currentSample + 1);
  }

  return <figure className="pixel-study">
    <button className="pixel-study-regenerate" type="button" onClick={regeneratePlanet} aria-label={`Regenerate planet sample ${String(sample + 1).padStart(2, "0")}`}>
      <canvas ref={canvasRef} aria-hidden="true" />
    </button>
    <figcaption aria-live="polite">Planet sample {String(sample).padStart(2, "0")} · click to regenerate</figcaption>
  </figure>;
}
