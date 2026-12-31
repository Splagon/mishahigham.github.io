import type { Area, PlanetId } from "../types/Planet";

const TERRAIN: Record<PlanetId, string> = { about: "#8daba0", art: "#b7a8b9", projects: "#8db4aa", path: "#c5b17f", notes: "#a8afc3" };

export default function WorldSurface({ planetId, areas }: { planetId: PlanetId; areas: Area[] }) {
  const [first, second] = areas;
  const path = `M${first.x * 2.08} ${first.y * 2.08 + 5}Q104 116 ${second.x * 2.08} ${second.y * 2.08 + 5}`;
  return <g className="world-settlement" data-settlement={planetId} fill="none">
    <path d={path} stroke="#152c30" strokeWidth="22" opacity=".8" />
    <path d={path} stroke={TERRAIN[planetId]} strokeWidth="17" opacity=".9" />
    <path d={path} stroke="#e7d9b6" strokeWidth="10" opacity=".45" />
    <path d={path} stroke="#394f4a" strokeWidth=".7" strokeDasharray="1 4" opacity=".4" />
  </g>;
}
