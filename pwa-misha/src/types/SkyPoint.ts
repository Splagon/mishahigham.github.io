export type SkyPoint = { id: string; name: string; kind: "star" | "galaxy"; constellation: string | null; x: number; y: number; radius: number; opacity: number; objectType?: string; axisRatio?: number; positionAngleDeg?: number };
export type ManchesterSky = { observedAt: string; stars: SkyPoint[]; galaxies: SkyPoint[] };
