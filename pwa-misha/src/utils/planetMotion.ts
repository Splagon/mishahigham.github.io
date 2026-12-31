import { PLANETS } from "../data/planets";
import type { PlanetId } from "../types/Planet";

export type MotionBody = { id: PlanetId; x: number; y: number; vx: number; vy: number; radius: number; radiusScale?: number; angle: number; spin: number };
export type MotionBounds = { left: number; top: number; right: number; bottom: number };
export type PlanetSystem = { bodies: MotionBody[]; bounds: MotionBounds; maxSpeed: number; gravity: number };
export type OrbitPath = { id: PlanetId; points: { x: number; y: number }[] };

export const MOTION_STEP = 1 / 20;
const LAYOUT = { about: { x: .21, y: .24 }, art: { x: .84, y: .14 }, projects: { x: .65, y: .52 }, path: { x: .21, y: .79 }, notes: { x: .86, y: .86 } };

export function createPlanetSystem(width: number, height: number, random: () => number = Math.random): PlanetSystem {
  const portrait = width < 700 && height > width;
  const margin = width < 700 ? 18 : 32;
  const bounds = { left: portrait ? margin : width * .36, top: portrait ? Math.max(150, Math.min(240, height * .29)) : 28, right: width - margin, bottom: height - (height < 450 ? 54 : 86) };
  const span = Math.min(bounds.right - bounds.left, bounds.bottom - bounds.top);
  const diameter = Math.min(span * .32, 650);
  const bodies: MotionBody[] = PLANETS.map(({ id }) => {
    const layout = LAYOUT[id];
    const x = bounds.left + (bounds.right - bounds.left) * (layout.x + (random() - .5) * .24);
    const y = bounds.top + (bounds.bottom - bounds.top) * (layout.y + (random() - .5) * .24);
    const direction = Math.atan2(y - (bounds.top + bounds.bottom) / 2, x - (bounds.left + bounds.right) / 2) + Math.PI / 2 + (random() - .5) * .7;
    const speed = Math.min(5, span * (.0016 + random() * .001));
    return { id, x, y, vx: Math.cos(direction) * speed, vy: Math.sin(direction) * speed, radius: Math.max(44, diameter) / 2, angle: (random() - .5) * 8, spin: (random() - .5) * .07 };
  });
  for (const body of bodies) {
    body.radiusScale = .84 + random() * .32;
    body.radius = Math.max(44, diameter * body.radiusScale) / 2;
  }
  const maxSpeed = Math.min(5, span * .005);
  settleContacts(bodies, bounds, maxSpeed, 12);
  return { bodies, bounds, maxSpeed, gravity: diameter * .0015 };
}

export function resizePlanetSystem(system: PlanetSystem, width: number, height: number): PlanetSystem {
  const resized = createPlanetSystem(width, height, () => .5);
  const speedRatio = resized.maxSpeed / system.maxSpeed;
  const bodies = resized.bodies.map((body) => {
    const previous = system.bodies.find((item) => item.id === body.id)!;
    const x = (previous.x - system.bounds.left) / (system.bounds.right - system.bounds.left);
    const y = (previous.y - system.bounds.top) / (system.bounds.bottom - system.bounds.top);
    const radiusScale = previous.radiusScale ?? 1;
    return { ...body, x: resized.bounds.left + x * (resized.bounds.right - resized.bounds.left), y: resized.bounds.top + y * (resized.bounds.bottom - resized.bounds.top), vx: previous.vx * speedRatio, vy: previous.vy * speedRatio, radius: Math.max(44, body.radius * 2 * radiusScale) / 2, radiusScale, angle: previous.angle, spin: previous.spin };
  });
  settleContacts(bodies, resized.bounds, resized.maxSpeed, 12);
  return { ...resized, bodies };
}

export function stepPlanetSystem(system: PlanetSystem, seconds: number): PlanetSystem {
  const bodies = system.bodies.map((body) => advanceBody(body, system, seconds));
  settleContacts(bodies, system.bounds, system.maxSpeed, 2);
  return { ...system, bodies };
}

function advanceBody(body: MotionBody, system: PlanetSystem, seconds: number): MotionBody {
  let vx = body.vx;
  let vy = body.vy;
  for (const other of system.bodies) {
    if (other.id === body.id) continue;
    const dx = other.x - body.x;
    const dy = other.y - body.y;
    const softening = (body.radius + other.radius) ** 2;
    const pull = system.gravity * other.radius ** 2 / (dx * dx + dy * dy + softening) ** 1.5;
    vx += dx * pull * seconds;
    vy += dy * pull * seconds;
  }
  const moved = { ...body, vx, vy, angle: (body.angle + body.spin * seconds) % 360 };
  limitSpeed(moved, system.maxSpeed);
  moved.x += moved.vx * seconds;
  moved.y += moved.vy * seconds;
  return moved;
}

function limitSpeed(body: MotionBody, maximum: number) {
  const ratio = Math.min(1, maximum / (Math.hypot(body.vx, body.vy) || 1));
  body.vx *= ratio;
  body.vy *= ratio;
}

function settleContacts(bodies: MotionBody[], bounds: MotionBounds, maximumSpeed: number, passes: number) {
  for (let pass = 0; pass < passes; pass += 1) {
    for (let first = 0; first < bodies.length; first += 1) {
      for (let second = first + 1; second < bodies.length; second += 1) bouncePlanets(bodies[first], bodies[second]);
    }
    for (const body of bodies) { bounceWalls(body, bounds); limitSpeed(body, maximumSpeed); }
  }
}

function bouncePlanets(first: MotionBody, second: MotionBody) {
  const dx = second.x - first.x;
  const dy = second.y - first.y;
  const distance = Math.hypot(dx, dy);
  const overlap = first.radius + second.radius + 6 - distance;
  if (overlap <= 0) return;
  const nx = distance ? dx / distance : 1;
  const ny = distance ? dy / distance : 0;
  const firstShare = second.radius ** 2 / (first.radius ** 2 + second.radius ** 2);
  first.x -= nx * overlap * firstShare;
  first.y -= ny * overlap * firstShare;
  second.x += nx * overlap * (1 - firstShare);
  second.y += ny * overlap * (1 - firstShare);
  const approach = (second.vx - first.vx) * nx + (second.vy - first.vy) * ny;
  if (approach >= 0) return;
  first.vx += 2 * approach * firstShare * nx;
  first.vy += 2 * approach * firstShare * ny;
  second.vx -= 2 * approach * (1 - firstShare) * nx;
  second.vy -= 2 * approach * (1 - firstShare) * ny;
}

function bounceWalls(body: MotionBody, bounds: MotionBounds) {
  if (body.x - body.radius < bounds.left) { body.x = bounds.left + body.radius; body.vx = Math.abs(body.vx); }
  if (body.x + body.radius > bounds.right) { body.x = bounds.right - body.radius; body.vx = -Math.abs(body.vx); }
  if (body.y - body.radius < bounds.top) { body.y = bounds.top + body.radius; body.vy = Math.abs(body.vy); }
  if (body.y + body.radius > bounds.bottom) { body.y = bounds.bottom - body.radius; body.vy = -Math.abs(body.vy); }
}

export function predictPlanetPaths(system: PlanetSystem, seconds = 180): OrbitPath[] {
  const paths = system.bodies.map(({ id, x, y }) => ({ id, points: [{ x, y }] }));
  let future = system;
  for (let step = 1; step <= Math.round(seconds / MOTION_STEP); step += 1) {
    future = stepPlanetSystem(future, MOTION_STEP);
    if (step % 20 !== 0) continue;
    future.bodies.forEach(({ x, y }, index) => paths[index].points.push({ x, y }));
  }
  return paths;
}
