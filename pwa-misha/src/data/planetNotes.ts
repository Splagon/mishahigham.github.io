import type { Place } from "../types/Planet";

export const PLANET_NOTES = [
  {
    id: "seeded-surfaces",
    title: "Seeded planet surfaces",
    x: 18,
    y: 36,
    paragraphs: ["A random seed chooses each planet’s surface pattern and colour palette. Add ?seed=123 to the address to reproduce the same set of surfaces."],
  },
  {
    id: "pixel-lens",
    title: "Pixel size and curved shadow",
    x: 50,
    y: 36,
    paragraphs: ["Zooming in increases the canvas grid while counter-scaling keeps each pixel close to five screen pixels. A 4×4 Bayer pattern varies the shadow pixels so the dark edge follows the sphere’s curve."],
  },
  {
    id: "pixel-landmarks",
    title: "Pixel landmark artwork",
    x: 82,
    y: 36,
    paragraphs: ["Each landmark starts as a small character grid. The renderer maps its characters to colours from the planet seed, then paints the sprite, paper rim and contact shadow into the planet’s pixel buffer. Panel and launch controls use Lucide SVG icons."],
  },
  {
    id: "planet-motion",
    title: "Planet motion and rocket paths",
    x: 30,
    y: 76,
    paragraphs: ["Planet motion advances in fixed 50 ms steps, then requestAnimationFrame draws the latest positions. Fixed steps keep the simulation consistent across display refresh rates. Motion pauses when the page is hidden, reduced motion is enabled or a planet is open.", "A rocket’s seed determines its elliptical Bezier path around the moving planets. Front and rear layers create orbit occlusion. Drawings are saved in localStorage, with a twenty-rocket first-in, first-out limit."],
  },
  {
    id: "sky-offline",
    title: "Sky data and offline support",
    x: 70,
    y: 76,
    paragraphs: ["Time-based star and galaxy positions are projected for Manchester and drawn as SVG. A validated sky snapshot is stored locally for up to seven days. The service worker precaches app files and caches sky requests network-first, so it can show saved data offline but needs a connection to refresh it."],
  },
] as const;

export const PLANET_NOTE_PLACES: Place[] = PLANET_NOTES.map(({ id, title, x, y }) => ({ id, title, x, y }));
