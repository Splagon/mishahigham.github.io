import type { Area, LandmarkKind } from "../types/Planet";

export type PlanetFeature = { id: string; title: string; placeTitle?: string; placeSubtitle?: string; landmark?: LandmarkKind; icon?: LandmarkKind };

function seededJitter(id: string, salt: number): number {
  let value = 2166136261 ^ salt;
  for (const character of id) value = Math.imul(value ^ character.charCodeAt(0), 16777619);
  return (value >>> 0) / 0xffffffff * 2 - 1;
}

export function layoutPlanetAreas(features: PlanetFeature[]): Area[] {
  if (!features.length) return [];
  const columns = Math.ceil(Math.sqrt(features.length));
  const rows = Math.ceil(features.length / columns);
  const stepX = columns > 1 ? 52 / (columns - 1) : 32;
  const stepY = rows > 1 ? 52 / (rows - 1) : 28;
  const width = Math.max(0.08, Math.min(0.28, stepX * 0.0072));
  const height = Math.max(0.08, Math.min(0.21, stepY * 0.0075));
  return features.map((feature, index) => {
    const row = Math.floor(index / columns);
    const positionInRow = index % columns;
    const column = row % 2 ? columns - positionInRow - 1 : positionInRow;
    const x = Math.max(24, Math.min(76, (columns > 1 ? 24 + column * stepX : 50) + seededJitter(feature.id, index + 17) * stepX * 0.06));
    const y = Math.max(24, Math.min(76, (rows > 1 ? 24 + row * stepY : 50) + seededJitter(feature.id, index + 53) * stepY * 0.06));
    return { id: feature.id, title: feature.title, landmark: feature.landmark, icon: feature.icon, x, y, hitbox: { width, height }, places: [{ id: feature.id, title: feature.placeTitle ?? feature.title, subtitle: feature.placeSubtitle, x: 50, y: 50 }] };
  });
}
