import type { ManchesterSky, SkyPoint } from "../types/SkyPoint";

const CACHE_KEY = "misha-manchester-sky-v1";
const MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

function isSkyPoint(value: unknown): value is SkyPoint {
  if (!value || typeof value !== "object") return false;
  const point = value as Partial<SkyPoint>;
  return typeof point.id === "string" && typeof point.name === "string" && (point.kind === "star" || point.kind === "galaxy") && (point.constellation === null || typeof point.constellation === "string") && Number.isFinite(point.x) && Number.isFinite(point.y) && Number.isFinite(point.radius) && Number.isFinite(point.opacity);
}

export function loadManchesterSkyCache(): ManchesterSky | null {
  try {
    const saved = localStorage.getItem(CACHE_KEY);
    if (!saved) return null;
    const value = JSON.parse(saved) as Partial<ManchesterSky>;
    const observedAt = typeof value.observedAt === "string" ? Date.parse(value.observedAt) : NaN;
    if (!Number.isFinite(observedAt) || Date.now() - observedAt > MAX_AGE_MS || !Array.isArray(value.stars) || !Array.isArray(value.galaxies) || !value.stars.every(isSkyPoint) || !value.galaxies.every(isSkyPoint)) {
      localStorage.removeItem(CACHE_KEY);
      return null;
    }
    return value as ManchesterSky;
  } catch {
    return null;
  }
}

export function saveManchesterSkyCache(sky: ManchesterSky): void {
  try { localStorage.setItem(CACHE_KEY, JSON.stringify(sky)); } catch { /* The live sky still works when browser storage is full or disabled. */ }
}
