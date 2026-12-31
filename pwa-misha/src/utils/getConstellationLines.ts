import { CONSTELLATIONS } from "../data/constellations";
import type { SkyPoint } from "../types/SkyPoint";

type ConstellationLine = { constellation: string; from: SkyPoint; to: SkyPoint };

export function getConstellationLines(stars: SkyPoint[]): ConstellationLine[] {
  const starsByName = new Map(stars.map((star) => [star.name, star]));
  return CONSTELLATIONS.flatMap(({ name, lines }) => lines.flatMap(([fromName, toName]) => {
    const from = starsByName.get(fromName);
    const to = starsByName.get(toName);
    return from && to ? [{ constellation: name, from, to }] : [];
  }));
}
