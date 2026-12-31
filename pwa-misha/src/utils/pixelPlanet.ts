import type { Area, LandmarkKind, PlanetId } from "../types/Planet";
import { drawPixelLandmarks } from "./pixelLandmark";

const PALETTES: Record<PlanetId, string[][]> = {
  about: [
    ["#07151d", "#173b47", "#34827d", "#70cbbb", "#e4d39b", "#f2a985", "#aaa3dd"],
    ["#171426", "#3c294e", "#76415e", "#b45d59", "#e3944e", "#f0c953", "#f5e8bf"],
    ["#0c1825", "#214668", "#3e7e9a", "#74b6be", "#d7d77a", "#e9b65a", "#f2e6cc"],
    ["#07141d", "#153c60", "#137ba5", "#18b9b1", "#f1dc45", "#f0754d", "#e8edab"],
    ["#131024", "#42245e", "#8340a5", "#d348a1", "#f07c57", "#f2cb3b", "#f1e9ce"],
    ["#0d1823", "#25436c", "#4356ba", "#2bb6c4", "#84d84b", "#e9c63e", "#f4d8ed"],
  ],
  art: [
    ["#101421", "#29365a", "#477f9a", "#87d6d1", "#ed9db9", "#f2c98d", "#f9edcb"],
    ["#1b172a", "#42305d", "#745487", "#b17a9a", "#db9a69", "#f0c963", "#f4e8d3"],
    ["#20251e", "#405b40", "#82a467", "#d2c75c", "#efbe57", "#c88263", "#eee1ca"],
    ["#11142b", "#38266f", "#7541bc", "#dc3bba", "#f15c78", "#ffce39", "#4ad2d0"],
    ["#101b31", "#174c81", "#147eb0", "#26c6c2", "#a1dc52", "#f4bc38", "#f3e9c9"],
    ["#21162b", "#602b68", "#a23678", "#e34b67", "#f29048", "#f5d23e", "#f2e7d1"],
  ],
  projects: [
    ["#0b1719", "#164646", "#298b7b", "#8fcba1", "#d8dda0", "#eebc7b", "#d7aaef"],
    ["#1a1821", "#493746", "#8b5d55", "#d88a54", "#f0c653", "#eadb9a", "#91b7aa"],
    ["#101c2a", "#234a65", "#438c9a", "#8fc6bd", "#e5d565", "#e9a75d", "#e8dfc7"],
    ["#0b191d", "#155448", "#138c61", "#38c878", "#c6db38", "#f2b52e", "#ed6a49"],
    ["#151523", "#3a3058", "#713b91", "#bb3eaa", "#e65a6f", "#f3c43c", "#4fc4cf"],
    ["#09192b", "#164875", "#176fb5", "#13aac0", "#70d45b", "#e8d238", "#f1d8b6"],
  ],
  path: [
    ["#171419", "#52332c", "#a64e39", "#e99351", "#f2cf73", "#9dd2b2", "#5cacc0"],
    ["#21191c", "#55403a", "#9a6550", "#df9958", "#f3d365", "#8db2a0", "#6b8cab"],
    ["#171c21", "#374a50", "#697b76", "#c5b76b", "#e3d474", "#e6a478", "#d6d6c5"],
    ["#171229", "#4a2d70", "#ad365f", "#ec5b3d", "#ffc928", "#42b8a7", "#b9e7d2"],
    ["#201323", "#6b283e", "#bb4543", "#ec8b36", "#f3d13d", "#2da9be", "#d5e4d7"],
    ["#121a2a", "#263c72", "#355bb0", "#2bb5b5", "#9dd443", "#f1be34", "#e66a6f"],
  ],
  notes: [
    ["#10131f", "#312d55", "#62578e", "#a49cda", "#9bd6d3", "#edb0c0", "#f2dba0"],
    ["#171326", "#3f325e", "#6e5795", "#a893c6", "#e0c562", "#f3d778", "#f0e9d6"],
    ["#111927", "#2e5163", "#4e8790", "#94bba0", "#d6d265", "#eaad69", "#eddcc0"],
    ["#10122c", "#33266f", "#5648c3", "#20a9d2", "#26c59c", "#e8dc3e", "#f3d8ed"],
    ["#1b1429", "#54275f", "#a52d8d", "#e8427c", "#f78345", "#f5d138", "#b9e760"],
    ["#0f1b2a", "#1a4a71", "#228bac", "#41c8bb", "#d3df4b", "#f19b42", "#edc8ef"],
  ],
};

const MATERIALS = [
  { kind: "braid", frequency: 10 },
  { kind: "fold", frequency: 13 },
  { kind: "aperture", frequency: 11 },
  { kind: "strata", frequency: 8 },
  { kind: "eclipse", frequency: 9 },
  { kind: "quilt", frequency: 10 },
  { kind: "drift", frequency: 8 },
  { kind: "ripple", frequency: 9 },
  { kind: "fracture", frequency: 12 },
  { kind: "whorl", frequency: 10 },
];
const MATERIAL_FREQUENCY: Record<PlanetId, number> = { about: 10, art: 13, projects: 11, path: 8, notes: 9 };
const BAYER_4 = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

type RGB = [number, number, number];
type RoadPoint = { x: number; y: number };
type RoadSegment = { from: RoadPoint; to: RoadPoint };
export type PlanetMaterial = { kind: string; frequency: number };
export type PlanetGeneration = { seed: number; material: PlanetMaterial };
const PLANET_ORDER: PlanetId[] = ["about", "art", "projects", "path", "notes"];

function colourChannels(colour: string): RGB {
  return [1, 3, 5].map((index) => Number.parseInt(colour.slice(index, index + 2), 16)) as RGB;
}

function boostChroma(colour: RGB): RGB {
  const average = (colour[0] + colour[1] + colour[2]) / 3;
  return colour.map((channel) => Math.max(0, Math.min(255, Math.round(average + (channel - average) * 1.24)))) as RGB;
}

function hash(seed: number, x: number, y: number): number {
  const value = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453;
  return value - Math.floor(value);
}

function smoothNoise(seed: number, x: number, y: number): number {
  const left = Math.floor(x);
  const top = Math.floor(y);
  const across = x - left;
  const down = y - top;
  const easeX = across * across * (3 - 2 * across);
  const easeY = down * down * (3 - 2 * down);
  const first = hash(seed, left, top) * (1 - easeX) + hash(seed, left + 1, top) * easeX;
  const second = hash(seed, left, top + 1) * (1 - easeX) + hash(seed, left + 1, top + 1) * easeX;
  return first * (1 - easeY) + second * easeY;
}

function surfaceWave(kind: string, x: number, y: number, frequency: number, noise: number): number {
  const bend = Math.sin((x * 2.7 + y * 1.9) * Math.PI + noise * 7) * 0.18;
  const centredX = x - 0.5;
  const centredY = y - 0.5;
  if (kind === "braid") return Math.sin((x + y * 0.34 + bend) * frequency * Math.PI);
  if (kind === "fold") return Math.sin((x * 1.35 + bend) * frequency * Math.PI + Math.sin(y * 5) * 1.4);
  if (kind === "aperture") return Math.sin((Math.hypot(x - 0.52, y - 0.46) + bend * 0.16) * frequency * Math.PI * 1.4);
  if (kind === "strata") return Math.sin((y + bend + Math.sin(x * 8) * 0.07) * frequency * Math.PI);
  if (kind === "quilt") return Math.sin((x + bend) * frequency * Math.PI) * Math.cos((y - bend) * frequency * Math.PI);
  if (kind === "drift") return Math.sin((x + Math.sin(y * 5 + noise * 8) * 0.12 + bend) * frequency * Math.PI);
  if (kind === "ripple") return Math.sin((Math.hypot(centredX * 1.12, centredY * 0.8) + bend * 0.12) * frequency * Math.PI * 1.7);
  if (kind === "fracture") return Math.sin((x * 1.1 + y * 0.8 + Math.sin(y * 8 + x * 4) * 0.11 + bend) * frequency * Math.PI);
  const radius = Math.hypot(centredX, centredY);
  return Math.sin((Math.atan2(centredY, centredX) * 1.9 + radius * 3.2 + bend) * frequency);
}

function segmentDistance(x: number, y: number, start: RoadPoint, end: RoadPoint): number {
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const length = dx * dx + dy * dy;
  if (length < 0.01) return Math.hypot(x - start.x, y - start.y);
  const progress = Math.max(0, Math.min(1, ((x - start.x) * dx + (y - start.y) * dy) / length));
  return Math.hypot(x - start.x - progress * dx, y - start.y - progress * dy);
}

function createPlanetRoads(areas: Area[], seed: number): RoadSegment[] {
  const roads: RoadSegment[] = [];
  for (let route = 1; route < areas.length; route += 1) {
    const from = areas[route - 1];
    const to = areas[route];
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const length = Math.hypot(dx, dy);
    if (length < 1) continue;
    const normalX = -dy / length;
    const normalY = dx / length;
    const bendSize = Math.min(12, length * .24);
    const firstBend = (hash(seed, route + 31, 73) * 2 - 1) * bendSize;
    const secondBend = (hash(seed, route + 47, 91) * 2 - 1) * bendSize;
    const firstControl = { x: from.x + dx * .32 + normalX * firstBend, y: from.y + dy * .32 + normalY * firstBend };
    const secondControl = { x: from.x + dx * .68 + normalX * secondBend, y: from.y + dy * .68 + normalY * secondBend };
    let previous = { x: from.x, y: from.y };
    for (let step = 1; step <= 6; step += 1) {
      const progress = step / 6;
      const inverse = 1 - progress;
      const point = {
        x: inverse ** 3 * from.x + 3 * inverse ** 2 * progress * firstControl.x + 3 * inverse * progress ** 2 * secondControl.x + progress ** 3 * to.x,
        y: inverse ** 3 * from.y + 3 * inverse ** 2 * progress * firstControl.y + 3 * inverse * progress ** 2 * secondControl.y + progress ** 3 * to.y,
      };
      roads.push({ from: previous, to: point });
      previous = point;
    }
  }
  return roads;
}

function getRoadDistance(x: number, y: number, roads: RoadSegment[]): number {
  let closest = Infinity;
  for (const road of roads) closest = Math.min(closest, segmentDistance(x, y, road.from, road.to));
  return closest;
}

function variedPalette(planetId: PlanetId, seed: number): RGB[] {
  const options = PALETTES[planetId];
  const source = options[Math.floor(hash(seed, 2, 7) * options.length)].map(colourChannels).map(boostChroma);
  const shift = Math.floor(hash(seed, 4, 11) * (source.length - 2));
  return [...source.slice(0, 2), ...source.slice(2 + shift), ...source.slice(2, 2 + shift)];
}

function makePlanetMaterial(planetId: PlanetId, seed: number, variation: PlanetMaterial): PlanetMaterial {
  const drift = hash(seed, 19, 23) * 4 - 2;
  return { kind: variation.kind, frequency: Math.max(6, MATERIAL_FREQUENCY[planetId] * 0.55 + variation.frequency * 0.45 + drift) };
}

export function createPlanetMaterial(planetId: PlanetId, seed: number): PlanetMaterial {
  const variation = MATERIALS[Math.floor(hash(seed, 13, 17) * MATERIALS.length)];
  return makePlanetMaterial(planetId, seed, variation);
}

export function createPlanetGenerations(pageSeed: number): Record<PlanetId, PlanetGeneration> {
  const materials = [...MATERIALS];
  for (let index = materials.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(hash(pageSeed, index, 41) * (index + 1));
    [materials[index], materials[swap]] = [materials[swap], materials[index]];
  }
  return Object.fromEntries(PLANET_ORDER.map((planetId, index) => {
    const seed = Math.floor(hash(pageSeed, index + 3, 71) * 1_000_000_000);
    return [planetId, { seed, material: makePlanetMaterial(planetId, seed, materials[index]) }];
  })) as Record<PlanetId, PlanetGeneration>;
}

function samplePlanetColour(x: number, y: number, gridSize: number, seed: number, material: PlanetMaterial, palette: RGB[], roads: RoadSegment[], tilt: number): RGB | null {
  const radius = Math.hypot(x, y);
  if (radius > 0.93) return null;
  const u = (x + 1) / 2;
  const v = (y + 1) / 2;
  const broadNoise = smoothNoise(seed, u * 5, v * 5);
  const fineNoise = smoothNoise(seed + 11, u * 41, v * 41);
  const tiltedX = x * Math.cos(tilt) - y * Math.sin(tilt);
  const tiltedY = x * Math.sin(tilt) + y * Math.cos(tilt);
  const wave = surfaceWave(material.kind, tiltedX, tiltedY, material.frequency, broadNoise);
  const band = Math.max(0, Math.min(palette.length - 1, Math.floor((wave * 0.5 + 0.5 + (broadNoise - 0.5) * 0.46) * palette.length)));
  const sphereDepth = Math.sqrt(Math.max(0, 1 - radius * radius));
  const lightDirection = Math.max(0, Math.min(1, (-x * 0.48 - y * 0.4 + sphereDepth * 0.62) * 1.1));
  const pixelShade = Math.round((0.45 + lightDirection * 0.65 + (fineNoise - 0.5) * 0.08) * 5) / 5;
  const glint = lightDirection > 0.55 && Math.pow(Math.max(0, Math.sin((x + y * 0.6 + broadNoise * 0.06) * 39)), 18) > 0.62;
  const pixel = palette[glint ? palette.length - 1 : band];
  const pixelX = Math.floor((x + 1) * 0.5 * gridSize);
  const pixelY = Math.floor((y + 1) * 0.5 * gridSize);
  const dither = BAYER_4[(pixelY + seed % 4) & 3][(pixelX + Math.floor(seed / 4) % 4) & 3] / 16;
  const shadow = Math.max(0, Math.min(1, (0.44 - lightDirection) / 0.44));
  const shadowShade = 1 - Math.min(1, Math.floor(shadow * 5 + dither) / 5) * 0.68;
  const routeDistance = getRoadDistance(u * 100, v * 100, roads);
  const routeColour = routeDistance < 1.3 ? palette[4] : routeDistance < 3.6 ? palette[1] : null;
  const finalColour = routeColour ?? pixel;
  return [Math.min(255, finalColour[0] * pixelShade * shadowShade), Math.min(255, finalColour[1] * pixelShade * shadowShade), Math.min(255, finalColour[2] * pixelShade * shadowShade)];
}

export function drawPixelPlanet(canvas: HTMLCanvasElement, planetId: PlanetId, areas: Area[], seed: number, material: PlanetMaterial, gridSize: number, defaultIcon: LandmarkKind = "cog"): void {
  const context = canvas.getContext("2d", { alpha: true });
  if (!context) return;
  canvas.width = gridSize;
  canvas.height = gridSize;
  context.imageSmoothingEnabled = false;
  const image = context.createImageData(gridSize, gridSize);
  const palette = variedPalette(planetId, seed);
  const roads = createPlanetRoads(areas, seed);
  const tilt = hash(seed, 3, 11) * Math.PI * 2;
  const samplesPerAxis = gridSize < 96 ? 2 : 1;

  for (let py = 0; py < gridSize; py += 1) {
    for (let px = 0; px < gridSize; px += 1) {
      const offset = (py * gridSize + px) * 4;
      const total: RGB = [0, 0, 0];
      let coveredSamples = 0;
      for (let sampleY = 0; sampleY < samplesPerAxis; sampleY += 1) {
        for (let sampleX = 0; sampleX < samplesPerAxis; sampleX += 1) {
          const x = (px + (sampleX + 0.5) / samplesPerAxis) / gridSize * 2 - 1;
          const y = (py + (sampleY + 0.5) / samplesPerAxis) / gridSize * 2 - 1;
          const colour = samplePlanetColour(x, y, gridSize, seed, material, palette, roads, tilt);
          if (!colour) continue;
          total[0] += colour[0];
          total[1] += colour[1];
          total[2] += colour[2];
          coveredSamples += 1;
        }
      }
      if (coveredSamples) {
        image.data[offset] = total[0] / coveredSamples;
        image.data[offset + 1] = total[1] / coveredSamples;
        image.data[offset + 2] = total[2] / coveredSamples;
        image.data[offset + 3] = 255;
      }
    }
  }

  drawPixelLandmarks(image.data, gridSize, areas, seed, defaultIcon);
  context.putImageData(image, 0, 0);
}
