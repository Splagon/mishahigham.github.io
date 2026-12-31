import { describe, expect, it } from "vitest";
import { createPlanetSystem, MOTION_STEP, predictPlanetPaths, resizePlanetSystem, stepPlanetSystem, type PlanetSystem } from "./planetMotion";

function randomSequence(seed: number) {
  return () => { seed = seed * 16807 % 2147483647; return seed / 2147483647; };
}

function advance(system: PlanetSystem, seconds: number) {
  for (let step = 0; step < Math.round(seconds / MOTION_STEP); step += 1) system = stepPlanetSystem(system, MOTION_STEP);
  return system;
}

function expectInsideBounds(system: PlanetSystem) {
  for (const body of system.bodies) {
    expect(Number.isFinite(body.x) && Number.isFinite(body.y)).toBe(true);
    expect(body.x - body.radius).toBeGreaterThanOrEqual(system.bounds.left - .01);
    expect(body.x + body.radius).toBeLessThanOrEqual(system.bounds.right + .01);
    expect(body.y - body.radius).toBeGreaterThanOrEqual(system.bounds.top - .01);
    expect(body.y + body.radius).toBeLessThanOrEqual(system.bounds.bottom + .01);
    expect(Math.hypot(body.vx, body.vy)).toBeLessThanOrEqual(system.maxSpeed + .001);
  }
}

describe("moving planets", () => {
  it.each([[320, 480], [320, 568], [360, 400], [390, 844], [568, 320], [844, 390], [1440, 900], [3440, 1440], [3840, 2160]])("keeps all five planets on a %i × %i screen during ten minutes of motion", (width, height) => {
    let system = createPlanetSystem(width, height, randomSequence(17));
    expect(system.bodies).toHaveLength(5);
    expect(system.bodies.every(body => body.radius * 2 >= 44)).toBe(true);
    expectInsideBounds(system);
    for (let minute = 0; minute < 10; minute += 1) {
      system = advance(system, 60);
      expectInsideBounds(system);
      for (let first = 0; first < system.bodies.length; first += 1) {
        for (let second = first + 1; second < system.bodies.length; second += 1) {
          const a = system.bodies[first];
          const b = system.bodies[second];
          expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThanOrEqual(a.radius + b.radius - .5);
        }
      }
    }
  });

  it("bounces off a wall and keeps a slow moving planet inside the screen", () => {
    const system = createPlanetSystem(1440, 900, randomSequence(5));
    const body = { ...system.bodies[0], vx: -1, vy: 0 };
    body.x = system.bounds.left + body.radius + .01;
    const next = stepPlanetSystem({ ...system, bodies: [body] }, MOTION_STEP);
    expect(next.bodies[0].vx).toBeGreaterThan(0);
    expectInsideBounds(next);
    expect(Math.abs(next.bodies[0].x - body.x)).toBeLessThan(1);
  });

  it("curves trajectories through mutual gravity and separates a pair at contact", () => {
    const system = createPlanetSystem(1440, 900, randomSequence(9));
    const first = { ...system.bodies[0], x: 850, y: 400, vx: 0, vy: -.5, radius: 40 };
    const second = { ...system.bodies[1], x: 1050, y: 400, vx: 0, vy: .5, radius: 40 };
    const curved = advance({ ...system, bodies: [first, second] }, 10);
    expect(curved.bodies[0].x).toBeGreaterThan(first.x);
    expect(curved.bodies[1].x).toBeLessThan(second.x);
    const touching = stepPlanetSystem({ ...system, bodies: [{ ...first, vx: 1 }, { ...second, x: 930, vx: -1 }] }, MOTION_STEP);
    expect(touching.bodies[0].vx).toBeLessThan(0);
    expect(touching.bodies[1].vx).toBeGreaterThan(0);
    expect(touching.bodies[1].x - touching.bodies[0].x).toBeGreaterThanOrEqual(80);
  });

  it("predicts the same path that the live simulation takes, without changing the starting state", () => {
    const system = createPlanetSystem(1440, 900, randomSequence(23));
    const original = structuredClone(system);
    const paths = predictPlanetPaths(system, 60);
    const actual = advance(system, 60);
    expect(system).toEqual(original);
    for (const body of actual.bodies) {
      const last = paths.find(path => path.id === body.id)!.points.at(-1)!;
      expect(last.x).toBeCloseTo(body.x, 8);
      expect(last.y).toBeCloseTo(body.y, 8);
    }
  });

  it("resizes from a large monitor to a phone and back while preserving the planets", () => {
    let system = advance(createPlanetSystem(3840, 2160, randomSequence(8)), 180);
    const largeArt = system.bodies.find(body => body.id === "art")!.radius;
    system = resizePlanetSystem(system, 390, 844);
    expectInsideBounds(system);
    expect(system.bodies.find(body => body.id === "art")!.radius).toBeLessThan(largeArt);
    system = advance(system, 60);
    system = resizePlanetSystem(system, 3440, 1440);
    expectInsideBounds(system);
    expect(system.bodies.map(body => body.id)).toEqual(["about", "art", "projects", "path", "notes"]);
  });

  it("starts Art above Projects with similarly sized planets and varies their positions between visits", () => {
    const firstVisit = createPlanetSystem(1440, 900, () => .2);
    const secondVisit = createPlanetSystem(1440, 900, () => .8);
    for (const system of [firstVisit, secondVisit]) {
      expectInsideBounds(system);
      const art = system.bodies.find(body => body.id === "art")!;
      const projects = system.bodies.find(body => body.id === "projects")!;
      expect(art.y).toBeLessThan(projects.y);
      const sizes = system.bodies.map(body => body.radius);
      expect(Math.max(...sizes) / Math.min(...sizes)).toBeLessThan(1.15);
    }
    const shifted = firstVisit.bodies.filter((body, index) => Math.hypot(body.x - secondVisit.bodies[index].x, body.y - secondVisit.bodies[index].y) > 70);
    expect(shifted.length).toBeGreaterThanOrEqual(3);
  });
});
