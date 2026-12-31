import type { Rocket } from "../types/Rocket";

const STORAGE_KEY = "misha-rockets";
export const MAX_ROCKETS = 20;

function isRocket(value: unknown): value is Rocket {
  if (!value || typeof value !== "object") return false;
  const rocket = value as Partial<Rocket>;
  if (typeof rocket.id !== "string" || typeof rocket.image !== "string" || !rocket.image.startsWith("data:image/png;base64,")) return false;
  return typeof rocket.width === "number" && rocket.width > 0 && rocket.width <= 192 && typeof rocket.height === "number" && rocket.height > 0 && rocket.height <= 192 && typeof rocket.seed === "number" && rocket.seed >= 0 && rocket.seed <= 1;
}

export function loadRockets(): Rocket[] {
  try {
    const rockets: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
    return Array.isArray(rockets) ? rockets.filter(isRocket).slice(-MAX_ROCKETS) : [];
  } catch { return []; }
}

export function saveRockets(rockets: Rocket[]): boolean {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(rockets)); return true; } catch { return false; }
}
