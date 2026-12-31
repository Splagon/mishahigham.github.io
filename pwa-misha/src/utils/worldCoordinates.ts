import type { Area, Place } from "../types/Planet";

export const AREA_SIZE = { width: .28, height: .21 };

export function getPlacePosition(area: Area, place: Place) {
  return { x: area.x + (place.x - 50) * AREA_SIZE.width, y: area.y + (place.y - 50) * AREA_SIZE.height };
}
