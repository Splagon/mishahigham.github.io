import type { ManchesterSky, SkyPoint } from "../types/SkyPoint";
import { getManchesterGalaxies } from "./getManchesterGalaxies";
import { MANCHESTER, projectSkyPosition } from "./skyCoordinates";

type ApiStar = { slug: string; name: string; constellation: string | null; category: string; altitude_deg: number; azimuth_deg: number; mag_at_altitude: number; source: { id: string } };

export const SKY_REFRESH_MS = 5 * 60_000;

export async function getManchesterSky(date: Date, signal: AbortSignal): Promise<ManchesterSky> {
  const time = new Date(Math.floor(date.getTime() / SKY_REFRESH_MS) * SKY_REFRESH_MS).toISOString();
  const query = new URLSearchParams({ lat: String(MANCHESTER.latitude), lon: String(MANCHESTER.longitude), min_alt: "0", limit: "100", time });
  const response = await fetch(`https://spacecatalog.org/api/v1/visible?${query}`, { signal: AbortSignal.any([signal, AbortSignal.timeout(8_000)]) });
  if (!response.ok) throw new Error(`Sky request failed: ${response.status}`);
  const data = await response.json();
  if (typeof data.time !== "string" || !Number.isFinite(Date.parse(data.time)) || !Array.isArray(data.objects)) throw new Error("Invalid sky response");
  const galaxies = await getManchesterGalaxies(new Date(data.time), signal).catch(() => []);
  return { observedAt: data.time, stars: data.objects.filter(isVisibleStar).map(projectStar), galaxies };
}

function isVisibleStar(value: unknown): value is ApiStar {
  if (!value || typeof value !== "object") return false;
  const star = value as Partial<ApiStar>;
  if (star.category !== "star" || star.slug === "sun" || star.source?.id !== "hyg") return false;
  if (typeof star.slug !== "string" || typeof star.name !== "string") return false;
  if (typeof star.altitude_deg !== "number" || typeof star.azimuth_deg !== "number" || typeof star.mag_at_altitude !== "number") return false;
  return star.altitude_deg >= 0 && star.altitude_deg <= 90 && star.azimuth_deg >= 0 && star.azimuth_deg <= 360 && Number.isFinite(star.mag_at_altitude);
}

function projectStar(star: ApiStar): SkyPoint {
  const constellation = typeof star.constellation === "string" && star.constellation.trim() ? star.constellation : null;
  const apparentFlux = 10 ** (-.4 * star.mag_at_altitude);
  const visibleBrightness = Math.max(0, Math.min(1, Math.sqrt(apparentFlux) / 1.7));
  return { id: star.slug, name: star.name, kind: "star", constellation, ...projectSkyPosition(star.altitude_deg, star.azimuth_deg), radius: .45 + visibleBrightness * 1.35, opacity: .48 + visibleBrightness * .52 };
}
