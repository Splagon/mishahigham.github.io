import type { SkyPoint } from "../types/SkyPoint";
import { GALAXY_PROFILES } from "../data/galaxyProfiles";
import { getHorizonPosition, MANCHESTER, projectSkyPosition } from "./skyCoordinates";

type ApiGalaxy = { slug: string; name: string; constellation: string | null; category: string; object_type?: string; epoch_ra_deg: number; epoch_dec_deg: number; mag: number; source: { id: string } };

export async function getManchesterGalaxies(date: Date, signal: AbortSignal): Promise<SkyPoint[]> {
  const query = new URLSearchParams({ category: "galaxy", mag_max: "9", limit: "50", epoch: date.toISOString(), frame: "date" });
  const response = await fetch(`https://spacecatalog.org/api/v1/objects?${query}`, { signal: AbortSignal.any([signal, AbortSignal.timeout(8_000)]) });
  if (!response.ok) throw new Error(`Galaxy request failed: ${response.status}`);
  const data = await response.json();
  if (data.epoch?.frame !== "date" || Date.parse(data.epoch?.time) !== date.getTime() || !Array.isArray(data.objects)) throw new Error("Invalid galaxy response");
  return data.objects.filter(isGalaxy).flatMap((galaxy: ApiGalaxy) => projectGalaxy(galaxy, date));
}

function isGalaxy(value: unknown): value is ApiGalaxy {
  if (!value || typeof value !== "object") return false;
  const galaxy = value as Partial<ApiGalaxy>;
  if (galaxy.category !== "galaxy" || galaxy.source?.id !== "openngc") return false;
  if (typeof galaxy.slug !== "string" || typeof galaxy.name !== "string") return false;
  if (galaxy.object_type !== undefined && typeof galaxy.object_type !== "string") return false;
  return typeof galaxy.epoch_ra_deg === "number" && galaxy.epoch_ra_deg >= 0 && galaxy.epoch_ra_deg <= 360 && typeof galaxy.epoch_dec_deg === "number" && galaxy.epoch_dec_deg >= -90 && galaxy.epoch_dec_deg <= 90 && typeof galaxy.mag === "number" && Number.isFinite(galaxy.mag);
}

function projectGalaxy(galaxy: ApiGalaxy, date: Date): SkyPoint[] {
  const { altitude, azimuth } = getHorizonPosition(galaxy.epoch_ra_deg, galaxy.epoch_dec_deg, date, MANCHESTER.latitude, MANCHESTER.longitude);
  if (altitude < 0) return [];
  const constellation = typeof galaxy.constellation === "string" && galaxy.constellation.trim() ? galaxy.constellation : null;
  const profile = GALAXY_PROFILES[galaxy.slug];
  const radius = profile ? Math.max(1.2, Math.min(36, profile.majorAxisArcmin * 500 / 10_800)) : Math.max(3.5, 10 - galaxy.mag * .65);
  const axisRatio = profile ? profile.minorAxisArcmin / profile.majorAxisArcmin : .45;
  return [{ id: galaxy.slug, name: galaxy.name, kind: "galaxy", constellation, ...projectSkyPosition(altitude, azimuth), radius, opacity: Math.max(.35, .85 - galaxy.mag * .045), objectType: galaxy.object_type ?? profile?.objectType, axisRatio, positionAngleDeg: profile?.positionAngleDeg }];
}
